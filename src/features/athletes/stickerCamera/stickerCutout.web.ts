/**
 * Recorte da figurinha no navegador (PWA), com o MediaPipe Image Segmenter.
 * Tudo roda no aparelho: a foto não sai do celular antes de virar um PNG sem fundo.
 *
 * - Modelo "detalhado" (selfie_multiclass_256x256, 16 MB) e, se ele falhar, o "rápido" (selfie_segmenter, 250 KB).
 * - O motor (WebAssembly, ~15 MB) e o modelo são baixados na primeira vez e ficam no cache do navegador.
 * - A biblioteca vem da CDN por import dinâmico em tempo de execução, fora do bundle do app.
 */

const MP_VERSION = '1.4.0';
const MP_BUNDLE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/vision_bundle.mjs`;
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;

type ModelKey = 'detail' | 'fast';
const MODELS: Record<ModelKey, { file: string; backgroundMask: boolean }> = {
  // 6 classes (fundo, cabelo, pele, rosto, roupa, outros): pessoa = 1 - fundo. Borda e cabelo limpos.
  detail: {
    file: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite',
    backgroundMask: true,
  },
  // Máscara única de "é pessoa". Leve, mas pode deixar pedaços do fundo junto ao cabelo.
  fast: {
    file: 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite',
    backgroundMask: false,
  },
};

const OUTPUT = 720; // recorte quadrado de 720 px
const TOP_MARGIN = 0.18; // folga acima da cabeça: cabe inteira mesmo na figurinha brilhante (mais larga que alta)
const MAX_SOURCE = 1280; // lado maior da foto que vai para o modelo

type Segmenter = { segment(image: HTMLCanvasElement): { confidenceMasks?: Array<{ width: number; height: number; getAsFloat32Array(): Float32Array }>; close?(): void } };
type LoadedModel = { segmenter: Segmenter; key: ModelKey };

let loading: Promise<LoadedModel> | null = null;

// Import em tempo de execução: o Metro não tenta empacotar uma URL externa.
const importFromUrl = new Function('url', 'return import(url)') as (url: string) => Promise<any>;

async function createSegmenter(key: ModelKey): Promise<Segmenter> {
  const { FilesetResolver, ImageSegmenter } = await importFromUrl(MP_BUNDLE);
  const fileset = await FilesetResolver.forVisionTasks(MP_WASM);
  const make = (delegate: 'GPU' | 'CPU') => ImageSegmenter.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODELS[key].file, delegate },
    runningMode: 'IMAGE',
    outputConfidenceMasks: true,
    outputCategoryMask: false,
  });
  try {
    return await make('GPU');
  } catch {
    return make('CPU');
  }
}

/** Começa a baixar o recorte em segundo plano (chame ao abrir a câmera). */
export function preloadStickerCutout(): Promise<LoadedModel> {
  if (!loading) {
    loading = createSegmenter('detail')
      .then((segmenter) => ({ segmenter, key: 'detail' as const }))
      .catch(() => createSegmenter('fast').then((segmenter) => ({ segmenter, key: 'fast' as const })))
      .catch((error) => {
        loading = null;
        throw error;
      });
  }
  return loading;
}

export function isStickerCameraSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

/** Desenha um quadro (vídeo ou imagem) num canvas, com o lado maior até 1280 px. Espelha a câmera frontal. */
export function grabFrame(source: CanvasImageSource, width: number, height: number, mirror: boolean): HTMLCanvasElement {
  const fit = Math.min(1, MAX_SOURCE / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * fit);
  canvas.height = Math.round(height * fit);
  const ctx = canvas.getContext('2d')!;
  if (mirror) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export class NoPersonFoundError extends Error {
  constructor() {
    super('Não encontramos uma pessoa na foto.');
  }
}

/**
 * Tira o fundo e enquadra: acha o topo da cabeça e o centro do rosto pela máscara e monta um quadrado
 * com folga acima da cabeça, descendo até a base e usando toda a largura possível. Assim ombros e braços
 * que encostam na borda da foto encostam também na borda da figurinha.
 */
export async function cutOutSticker(frame: HTMLCanvasElement): Promise<{ blob: Blob; ms: number; model: ModelKey }> {
  const { segmenter, key } = await preloadStickerCutout();
  const startedAt = performance.now();
  const result = segmenter.segment(frame);
  const mask = result.confidenceMasks?.[0];
  if (!mask) throw new Error('O recorte não devolveu máscara.');
  const raw = mask.getAsFloat32Array();
  const conf = MODELS[key].backgroundMask ? raw.map((value) => 1 - value) : raw;
  const mw = mask.width;
  const mh = mask.height;
  result.close?.();

  // Transparência: corte suave entre 40% e 75% de confiança (borda sem serrilhado e com pouca franja do fundo).
  const alpha = document.createElement('canvas');
  alpha.width = mw;
  alpha.height = mh;
  const actx = alpha.getContext('2d')!;
  const pixels = actx.createImageData(mw, mh);
  for (let i = 0; i < conf.length; i += 1) {
    pixels.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, (conf[i]! - 0.4) / 0.35)) * 255);
  }
  actx.putImageData(pixels, 0, 0);

  const cut = document.createElement('canvas');
  cut.width = frame.width;
  cut.height = frame.height;
  const cctx = cut.getContext('2d')!;
  cctx.drawImage(frame, 0, 0);
  cctx.globalCompositeOperation = 'destination-in';
  cctx.imageSmoothingQuality = 'high';
  cctx.drawImage(alpha, 0, 0, frame.width, frame.height);

  // Enquadramento pela máscara.
  const minRow = Math.max(2, Math.round(mw * 0.01));
  let top = -1;
  for (let y = 0; y < mh && top < 0; y += 1) {
    let count = 0;
    for (let x = 0; x < mw; x += 1) if (conf[y * mw + x]! > 0.5) count += 1;
    if (count >= minRow) top = y;
  }
  if (top < 0) throw new NoPersonFoundError();
  let sum = 0;
  let count = 0;
  const faceEnd = Math.min(mh, top + Math.round(mh * 0.15));
  for (let y = top; y < faceEnd; y += 1) {
    for (let x = 0; x < mw; x += 1) {
      if (conf[y * mw + x]! > 0.5) { sum += x; count += 1; }
    }
  }
  const headTop = top * (cut.height / mh);
  const faceX = (sum / count) * (cut.width / mw);
  const side = Math.min((cut.height - headTop) / (1 - TOP_MARGIN), cut.width, cut.height);
  const sy = Math.max(0, headTop - side * TOP_MARGIN);
  const sx = Math.min(Math.max(0, faceX - side / 2), cut.width - side);

  const out = document.createElement('canvas');
  out.width = OUTPUT;
  out.height = OUTPUT;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(cut, sx, sy, side, side, 0, 0, OUTPUT, OUTPUT);

  const blob = await new Promise<Blob>((resolve, reject) => {
    out.toBlob((value) => (value ? resolve(value) : reject(new Error('Não foi possível gerar o PNG.'))), 'image/png');
  });
  return { blob, ms: Math.round(performance.now() - startedAt), model: key };
}
