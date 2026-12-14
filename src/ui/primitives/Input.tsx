import React, { memo, useState } from 'react';
import { TextInput, TouchableOpacity, View, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '../tokens/theme';
import { styles } from './styles';

/**
 * Campo de texto do app. Campos de senha (secureTextEntry) ganham o "olho":
 * olho aberto = senha à mostra; olho riscado = senha escondida. Tocar alterna.
 */
function InputComponent({ style, placeholderTextColor = Arena.textSubtle, secureTextEntry, ...props }: TextInputProps) {
  const [visible, setVisible] = useState(false);
  if (!secureTextEntry) {
    return <TextInput style={[styles.input, style]} placeholderTextColor={placeholderTextColor} {...props} />;
  }
  return (
    <View style={styles.passwordWrap}>
      <TextInput
        style={[styles.input, styles.passwordInput, style]}
        placeholderTextColor={placeholderTextColor}
        secureTextEntry={!visible}
        {...props}
      />
      <TouchableOpacity
        onPress={() => setVisible((v) => !v)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Ocultar senha' : 'Mostrar senha'}
        style={styles.eyeButton}
      >
        <Ionicons name={visible ? 'eye-outline' : 'eye-off-outline'} size={20} color={Arena.textSubtle} />
      </TouchableOpacity>
    </View>
  );
}

export const Input = memo(InputComponent);
