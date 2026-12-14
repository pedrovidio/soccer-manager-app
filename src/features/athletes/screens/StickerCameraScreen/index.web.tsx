import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@features/auth/useAuthStore';
import { useHomeDashboard } from '@features/home/hooks/useHomeDashboard';
import { rankingApi } from '@features/ranking/services/rankingApi';
import { queryKeys } from '@lib/queryKeys';
import { Arena } from '@ui/tokens/theme';
import { athleteApi } from '../../services/athleteApi';
import { cutOutSticker, grabFrame, isStickerCameraSupported, NoPersonFoundError, preloadStickerCutout } from '../../stickerCamera/stickerCutout.web';
import { ProfileSticker } from '../ProfileScreen/sticker/ProfileSticker';
import { stickerVariant } from '../ProfileScreen/sticker/stickerVariant';
import { s } from './styles';

type Step = 'aim' | 'processing' | 'review';
type ModelState = 'loading' | 'ready' | 'error';

/** Molde de cabeça e ombros no visor 3:4 (360 x 480). */
const MOLD = 'M180 70 C228 70 262 112 262 168 C262 214 240 248 212 262 L212 292 C268 300 318 330 336 380 L350 480 L10 480 L24 380 C42 330 92 300 148 292 L148 262 C120 248 98 214 98 168 C98 112 132 70 180 70 Z';

/**
 * Câmera da figurinha (PWA): molde na tela, recorte sem fundo no próprio aparelho e revisão já na figurinha.
 * A foto só sai do celular depois de recortada, como PNG, para o Supabase Storage.
 */
export default function StickerCameraScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const athleteId = useAuthStore((state) => state.athleteId) ?? '';
  const { dashboard } = useHomeDashboard(athleteId);
  const { data: career } = useQuery({ queryKey: queryKeys.careerStats(athleteId), queryFn: rankingApi.careerStats, enabled: !!athleteId });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState(!isStickerCameraSupported());
  const [model, setModel] = useState<ModelState>('loading');
  const [step, setStep] = useState<Step>('aim');
  const [shot, setShot] = useState<string | null>(null);
  const [cutUrl, setCutUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  // O recorte começa a baixar assim que a tela abre (só na primeira vez; depois vem do cache).
  useEffect(() => {
    let alive = true;
    preloadStickerCutout().then(() => alive && setModel('ready')).catch(() => alive && setModel('error'));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (step !== 'aim' || cameraError) return undefined;
    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
      .then((stream) => {
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => !cancelled && setCameraError(true));
    return () => { cancelled = true; stopCamera(); };
  }, [cameraError, facing, step, stopCamera]);

  useEffect(() => () => { if (cutUrl) URL.revokeObjectURL(cutUrl); }, [cutUrl]);

  const process = useCallback(async (frame: HTMLCanvasElement) => {
    stopCamera();
    setError('');
    setShot(frame.toDataURL('image/jpeg', 0.85));
    setStep('processing');
    try {
      const { blob } = await cutOutSticker(frame);
      setCutUrl(URL.createObjectURL(blob));
      setStep('review');
    } catch (err) {
      setError(err instanceof NoPersonFoundError
        ? 'Não encontramos você na foto. Fique de frente, com o rosto e os ombros dentro do contorno.'
        : 'Não foi possível tirar o fundo agora. Confira a internet e tente de novo.');
      setStep('aim');
    }
  }, [stopCamera]);

  const shoot = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    process(grabFrame(video, video.videoWidth, video.videoHeight, facing === 'user'));
  }, [facing, process]);

  const onPickFile = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); process(grabFrame(image, image.naturalWidth, image.naturalHeight, false)); };
    image.onerror = () => { URL.revokeObjectURL(url); setError('Não foi possível abrir essa imagem.'); };
    image.src = url;
  }, [process]);

  const retake = useCallback(() => {
    setCutUrl(null);
    setShot(null);
    setStep('aim');
  }, []);

  const save = useMutation({
    mutationFn: () => athleteApi.uploadStickerPhoto(athleteId, cutUrl!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard(athleteId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.home(athleteId) });
      router.back();
      Alert.alert('Figurinha atualizada', 'Sua foto já aparece na figurinha.');
    },
    onError: () => Alert.alert('Erro', 'Não foi possível salvar a figurinha. Tente de novo.'),
  });

  const fileInput = React.createElement('input', {
    ref: fileRef, type: 'file', accept: 'image/*', style: { display: 'none' }, onChange: onPickFile,
  });

  if (step === 'review' && cutUrl) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <Pressable style={s.iconBtn} onPress={retake} accessibilityLabel="Tirar de novo"><Ionicons name="arrow-back" size={22} color={Arena.text} /></Pressable>
          <View style={s.headerBody}><Text style={s.title}>Sua figurinha</Text><Text style={s.subtitle}>Confira antes de usar</Text></View>
        </View>
        <ScrollView contentContainerStyle={s.reviewBody}>
          <ProfileSticker
            variant={stickerVariant(dashboard?.plan, dashboard?.planExpiresAt)}
            name={dashboard?.name ?? ''}
            overall={dashboard?.overall ?? 0}
            stickerPhotoUrl={cutUrl}
            position={dashboard?.position ?? ''}
            status={dashboard?.status ?? 'Ativo'}
            points={career?.points ?? 0}
            goals={career?.goals ?? 0}
            onEdit={retake}
          />
          <Text style={s.note}>O recorte aparece em todas as figurinhas: perfil, ranking, lista do grupo e jogo ao vivo.</Text>
          <Pressable style={[s.primaryBtn, save.isPending && s.disabled]} onPress={() => save.mutate()} disabled={save.isPending}>
            {save.isPending ? <ActivityIndicator color={Arena.buttonLabelPrimary} /> : <Ionicons name="checkmark-circle-outline" size={18} color={Arena.buttonLabelPrimary} />}
            <Text style={s.primaryText}>{save.isPending ? 'Salvando…' : 'Usar na figurinha'}</Text>
          </Pressable>
          <Pressable style={s.secondaryBtn} onPress={retake} disabled={save.isPending}>
            <Ionicons name="camera-outline" size={18} color={Arena.text} />
            <Text style={s.secondaryText}>Tirar de novo</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <View style={s.cam}>
      <View style={s.camTop}>
        <Pressable style={s.camIcon} onPress={() => { stopCamera(); router.back(); }} accessibilityLabel="Fechar"><Ionicons name="close" size={22} color="#fff" /></Pressable>
        <Text style={s.camTitle}>{step === 'processing' ? 'Removendo o fundo' : 'Foto da figurinha'}</Text>
        <View style={s.camIconGhost} />
      </View>

      <View style={s.view}>
        {step === 'processing' && shot ? (
          <>
            {React.createElement('img', { src: shot, alt: '', style: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' } })}
            <View style={s.processing}>
              <ActivityIndicator color={Arena.neon} size="large" />
              <Text style={s.processingText}>{model === 'loading' ? 'Baixando o recorte (só na primeira vez)…' : 'Separando você do fundo…'}</Text>
            </View>
          </>
        ) : cameraError ? (
          <View style={s.noCamera}>
            <Ionicons name="videocam-off-outline" size={34} color="rgba(255,255,255,0.7)" />
            <Text style={s.noCameraText}>Não conseguimos abrir a câmera. Libere o acesso nas configurações do navegador ou use uma foto do aparelho.</Text>
          </View>
        ) : (
          <>
            {React.createElement('video', {
              ref: videoRef, autoPlay: true, playsInline: true, muted: true,
              style: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: facing === 'user' ? 'scaleX(-1)' : undefined },
            })}
            {React.createElement('svg', { viewBox: '0 0 360 480', preserveAspectRatio: 'none', style: { position: 'absolute', inset: 0, width: '100%', height: '100%' }, 'aria-hidden': true },
              React.createElement('defs', null,
                React.createElement('mask', { id: 'stkMold' },
                  React.createElement('rect', { width: 360, height: 480, fill: '#fff' }),
                  React.createElement('path', { d: MOLD, fill: '#000' }))),
              React.createElement('rect', { width: 360, height: 480, fill: 'rgba(3,8,7,0.6)', mask: 'url(#stkMold)' }),
              React.createElement('path', { d: MOLD, fill: 'none', stroke: Arena.neon, strokeWidth: 3, strokeDasharray: '10 8' }))}
            <View style={s.hint}><Text style={s.hintText}>Encaixe o rosto e os ombros no contorno</Text></View>
          </>
        )}
      </View>

      {error ? <Text style={s.error}>{error}</Text> : (
        <View style={s.tips}>
          <Text style={s.tip}><Ionicons name="sunny-outline" size={13} color={Arena.neon} /> Luz de frente</Text>
          <Text style={s.tip}><Ionicons name="happy-outline" size={13} color={Arena.neon} /> Rosto reto</Text>
          <Text style={s.tip}><Ionicons name="image-outline" size={13} color={Arena.neon} /> O fundo sai sozinho</Text>
        </View>
      )}
      {model === 'loading' && step === 'aim' ? <Text style={s.modelNote}>Preparando o recorte (só na primeira vez)…</Text> : null}
      {model === 'error' ? <Text style={s.modelNote}>O recorte não carregou. Confira a internet.</Text> : null}

      {step === 'aim' ? (
        <View style={s.bar}>
          <Pressable style={s.side} onPress={() => fileRef.current?.click()}>
            <Ionicons name="images-outline" size={22} color="#fff" />
            <Text style={s.sideText}>Foto do aparelho</Text>
          </Pressable>
          <Pressable style={[s.shutter, cameraError && s.disabled]} onPress={shoot} disabled={cameraError} accessibilityLabel="Tirar foto">
            <View style={s.shutterInner} />
          </Pressable>
          <Pressable style={[s.side, cameraError && s.disabled]} onPress={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))} disabled={cameraError}>
            <Ionicons name="camera-reverse-outline" size={22} color="#fff" />
            <Text style={s.sideText}>Virar</Text>
          </Pressable>
        </View>
      ) : <View style={s.bar} />}
      {fileInput}
    </View>
  );
}
