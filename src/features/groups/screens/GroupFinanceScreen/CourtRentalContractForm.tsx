import React, { useState } from 'react';
import { ActivityIndicator, Modal, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena, Radius, Spacing } from '@ui/tokens/theme';
import { maskCurrency, parseCurrency } from '@ui/utils/masks';
import { CourtSearchModal } from '@features/matchmaking/screens/CreateMatchScreen/CourtField';
import { CourtOption } from '@features/matchmaking/types';
import { CourtRentalContractPayload } from '@features/groups/groupTypes';

type Mode = 'PARTNER' | 'MANUAL';

type Props = {
  visible: boolean;
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: CourtRentalContractPayload) => void;
};

const DAYS = Array.from({ length: 28 }, (_, index) => index + 1);

/**
 * Aluguel mensal cadastrado pelo admin. Quadra parceira: a quadra precisa aceitar no portal.
 * Quadra não cadastrada: o admin digita nome, endereço e Pix; vale na hora.
 */
export function CourtRentalContractForm({ visible, saving, onClose, onSubmit }: Props) {
  const [mode, setMode] = useState<Mode>('PARTNER');
  const [court, setCourt] = useState<CourtOption | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [pixKey, setPixKey] = useState('');
  const [amount, setAmount] = useState('');
  const [closingDay, setClosingDay] = useState(5);
  const [error, setError] = useState('');

  const submit = () => {
    const monthlyAmount = parseCurrency(amount) ?? 0;
    if (mode === 'PARTNER' && !court) return setError('Escolha a quadra parceira.');
    if (mode === 'MANUAL' && name.trim().length < 2) return setError('Informe o nome da quadra.');
    if (mode === 'MANUAL' && pixKey.trim().length < 3) return setError('Informe a chave Pix da quadra.');
    if (monthlyAmount <= 0) return setError('Informe o valor mensal.');
    setError('');
    onSubmit({
      monthlyAmount,
      closingDay,
      ...(mode === 'PARTNER'
        ? { courtId: court!.courtId }
        : { external: { name: name.trim(), pixKey: pixKey.trim(), ...(address.trim() && { address: address.trim() }) } }),
    });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modal}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Aluguel mensal da quadra</Text>
          <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={10}>
            <Ionicons name="close" size={24} color={Arena.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.tabs}>
            {(['PARTNER', 'MANUAL'] as const).map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.tab, mode === option && styles.tabActive]}
                onPress={() => { setMode(option); setError(''); }}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === option }}
              >
                <Text style={[styles.tabText, mode === option && styles.tabTextActive]}>
                  {option === 'PARTNER' ? 'Quadra parceira' : 'Quadra nao cadastrada'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {mode === 'PARTNER' ? (
            <>
              <Text style={styles.hint}>
                A quadra recebe o pedido no portal dela e precisa aceitar. Depois, todo mes o app gera a cobranca, voce paga por Pix e a quadra confirma.
              </Text>
              <TouchableOpacity style={styles.pick} onPress={() => setSearchOpen(true)} accessibilityRole="button">
                <Ionicons name="business-outline" size={16} color={Arena.neon} />
                <Text style={styles.pickText} numberOfLines={2}>
                  {court ? `${court.courtName} · ${court.venueName}` : 'Escolher quadra parceira'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.hint}>
                Vale na hora. Todo mes o app lembra os admins de pagar, com a chave Pix abaixo, e quem pagar marca como pago.
              </Text>
              <Text style={styles.label}>Nome da quadra</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} maxLength={80} placeholder="Ex.: Quadra do Ze" placeholderTextColor={Arena.textSubtle} />
              <Text style={styles.label}>Endereco (opcional)</Text>
              <TextInput style={styles.input} value={address} onChangeText={setAddress} maxLength={200} placeholder="Rua, numero, bairro" placeholderTextColor={Arena.textSubtle} />
              <Text style={styles.label}>Chave Pix da quadra</Text>
              <TextInput
                style={styles.input}
                value={pixKey}
                onChangeText={setPixKey}
                maxLength={140}
                autoCapitalize="none"
                placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatoria"
                placeholderTextColor={Arena.textSubtle}
              />
            </>
          )}

          <Text style={styles.label}>Valor mensal</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={(value) => setAmount(maskCurrency(value))}
            keyboardType="decimal-pad"
            placeholder="R$ 0,00"
            placeholderTextColor={Arena.textSubtle}
          />

          <Text style={styles.label}>Dia de fechamento (cobranca do mes)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days}>
            {DAYS.map((day) => (
              <TouchableOpacity
                key={day}
                style={[styles.day, closingDay === day && styles.dayActive]}
                onPress={() => setClosingDay(day)}
                accessibilityRole="button"
                accessibilityLabel={`Todo dia ${day}`}
                accessibilityState={{ selected: closingDay === day }}
              >
                <Text style={[styles.dayText, closingDay === day && styles.dayTextActive]}>{day}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity style={[styles.saveBtn, saving && styles.disabled]} disabled={saving} onPress={submit} accessibilityRole="button">
            {saving
              ? <ActivityIndicator color={Arena.buttonLabelPrimary} />
              : <Text style={styles.saveText}>{mode === 'PARTNER' ? 'Enviar pedido para a quadra' : 'Cadastrar aluguel mensal'}</Text>}
          </TouchableOpacity>
        </ScrollView>

        <CourtSearchModal
          visible={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelect={(selected) => {
            setCourt(selected);
            setSearchOpen(false);
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, backgroundColor: Arena.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.lg },
  headerTitle: { fontSize: 18, fontWeight: '900', color: Arena.text },
  body: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, borderWidth: 1, borderColor: Arena.line, borderRadius: Radius.r12, paddingVertical: 10, alignItems: 'center' },
  tabActive: { borderColor: Arena.neonBorder, backgroundColor: Arena.neonSoft },
  tabText: { fontSize: 12, fontWeight: '800', color: Arena.textMuted },
  tabTextActive: { color: Arena.text },
  hint: { fontSize: 12, color: Arena.textMuted, marginTop: 12 },
  pick: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 12, marginTop: 12,
    borderRadius: Radius.r16, borderWidth: 1, borderColor: Arena.line, borderStyle: 'dashed', backgroundColor: Arena.graphiteElevated,
  },
  pickText: { flex: 1, fontSize: 14, fontWeight: '700', color: Arena.text },
  label: { fontSize: 12, fontWeight: '800', color: Arena.text, marginBottom: 6, marginTop: 14 },
  input: {
    borderWidth: 1, borderColor: Arena.line, borderRadius: Radius.r12, backgroundColor: Arena.graphiteElevated,
    color: Arena.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14,
  },
  days: { gap: 6 },
  day: { width: 40, height: 40, borderRadius: Radius.r8, borderWidth: 1, borderColor: Arena.line, alignItems: 'center', justifyContent: 'center' },
  dayActive: { borderColor: Arena.neon, backgroundColor: Arena.neonSoft },
  dayText: { fontSize: 13, fontWeight: '800', color: Arena.textMuted },
  dayTextActive: { color: Arena.text },
  error: { color: Arena.error, fontSize: 12, fontWeight: '700', marginTop: 12 },
  saveBtn: { backgroundColor: Arena.neon, borderRadius: Radius.r12, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
  saveText: { color: Arena.buttonLabelPrimary, fontSize: 14, fontWeight: '900' },
  disabled: { opacity: 0.6 },
});
