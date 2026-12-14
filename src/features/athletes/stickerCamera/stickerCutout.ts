/**
 * No app nativo o recorte da figurinha ainda não existe: ele chega depois do piloto
 * (módulo nativo de segmentação). A versão do navegador está em stickerCutout.web.ts.
 */
export function isStickerCameraSupported(): boolean {
  return false;
}

export function preloadStickerCutout(): Promise<never> {
  return Promise.reject(new Error('Recorte da figurinha disponível só no app pelo navegador.'));
}
