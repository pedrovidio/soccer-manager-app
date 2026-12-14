import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Arena } from '@ui/tokens/theme';
import { s } from './styles';

/**
 * No app nativo a câmera da figurinha chega depois do piloto (recorte com módulo nativo).
 * Hoje ela funciona no app pelo navegador: veja index.web.tsx.
 */
export default function StickerCameraScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable style={s.iconBtn} onPress={() => router.back()} accessibilityLabel="Voltar"><Ionicons name="arrow-back" size={22} color={Arena.text} /></Pressable>
        <View style={s.headerBody}><Text style={s.title}>Foto da figurinha</Text></View>
      </View>
      <View style={s.reviewBody}>
        <Text style={s.note}>A foto da figurinha ainda não está disponível neste app. Use o app pelo navegador em app.naoficosemjogar.com.br.</Text>
      </View>
    </SafeAreaView>
  );
}
