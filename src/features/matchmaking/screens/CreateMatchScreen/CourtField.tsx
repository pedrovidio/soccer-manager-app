import React, { memo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Arena, Radius, Spacing } from '@ui/tokens/theme';
import { maskCurrency, parseCurrency } from '@ui/utils/masks';
import { matchApi } from '@features/matchmaking/services/matchApi';
import { CourtOption } from '@features/matchmaking/types';
import { MatchType } from './types';
import { styles as formStyles } from './styles';

/** Quadra não parceira: o admin digita os dados e marca o aluguel como pago ele mesmo. */
export type ManualCourt = { name: string; pixKey: string; rentalPrice: number };

export type SelectedCourt =
  | ({ kind: 'PARTNER' } & Pick<CourtOption, 'courtId' | 'courtName' | 'venueName' | 'rentalPrice'>)
  | ({ kind: 'MANUAL' } & ManualCourt);

type CourtFieldProps = {
  matchType: MatchType;
  value: SelectedCourt | null;
  onSelect: (court: CourtOption) => void;
  onManual: (court: ManualCourt) => void;
  onClear: () => void;
};

function money(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

type CourtSearchModalProps = {
  visible: boolean;
  /** Sem tipo: mostra quadras de todos os tipos (aluguel mensal). */
  matchType?: MatchType;
  onClose: () => void;
  onSelect: (court: CourtOption) => void;
};

/** Busca das quadras parceiras (cadastradas no portal das quadras). */
function CourtSearchModalComponent({ visible, matchType, onClose, onSelect }: CourtSearchModalProps) {
  const [query, setQuery] = useState('');
  const text = query.trim();

  const courtsQuery = useQuery({
    queryKey: ['courts-search', matchType ?? 'ALL', text],
    queryFn: () => matchApi.searchCourts({ ...(matchType && { type: matchType }), ...(text && { query: text }) }),
    enabled: visible,
    staleTime: 60_000,
  });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Escolher quadra parceira</Text>
          <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={10}>
            <Ionicons name="close" size={24} color={Arena.text} />
          </TouchableOpacity>
        </View>
        <TextInput
          style={[formStyles.input, styles.search]}
          placeholder="Nome da quadra, bairro ou cidade"
          placeholderTextColor={Arena.textSubtle}
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
        {courtsQuery.isLoading ? (
          <ActivityIndicator color={Arena.neon} style={styles.loading} />
        ) : (
          <FlatList
            data={courtsQuery.data ?? []}
            keyExtractor={(court) => court.courtId}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.list}
            ListEmptyComponent={(
              <Text style={styles.empty}>
                {courtsQuery.isError
                  ? 'Nao foi possivel buscar as quadras.'
                  : 'Nenhuma quadra parceira encontrada. Se a sua quadra nao esta no app, preencha os dados dela.'}
              </Text>
            )}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.item} onPress={() => onSelect(item)} activeOpacity={0.75} accessibilityRole="button">
                <View style={styles.flex}>
                  <Text style={styles.title}>{item.courtName} · {item.venueName}</Text>
                  <Text style={styles.sub} numberOfLines={1}>{item.address}</Text>
                </View>
                <Text style={styles.price}>{money(item.rentalPrice)}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

export const CourtSearchModal = memo(CourtSearchModalComponent);

type ManualCourtModalProps = {
  visible: boolean;
  initial: ManualCourt | null;
  onClose: () => void;
  onSave: (court: ManualCourt) => void;
};

function ManualCourtModal({ visible, initial, onClose, onSave }: ManualCourtModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [price, setPrice] = useState(initial ? maskCurrency(initial.rentalPrice.toFixed(2)) : '');
  const [pixKey, setPixKey] = useState(initial?.pixKey ?? '');
  const [error, setError] = useState('');

  const save = () => {
    const rentalPrice = parseCurrency(price) ?? 0;
    if (name.trim().length < 2) return setError('Informe o nome da quadra.');
    if (rentalPrice <= 0) return setError('Informe o valor do aluguel por jogo.');
    if (pixKey.trim().length < 3) return setError('Informe a chave Pix da quadra.');
    setError('');
    onSave({ name: name.trim(), pixKey: pixKey.trim(), rentalPrice });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.modal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Quadra nao cadastrada</Text>
          <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={10}>
            <Ionicons name="close" size={24} color={Arena.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.form}>
          <Text style={styles.sub}>
            Depois do jogo o app lembra os admins de pagar a quadra por Pix. Quem pagar marca como pago no Financeiro do grupo.
          </Text>
          <Text style={formStyles.label}>Nome da quadra</Text>
          <TextInput style={formStyles.input} placeholder="Ex.: Quadra do Ze" placeholderTextColor={Arena.textSubtle} value={name} onChangeText={setName} maxLength={80} />
          <Text style={formStyles.label}>Aluguel por jogo</Text>
          <TextInput
            style={formStyles.input}
            placeholder="R$ 0,00"
            placeholderTextColor={Arena.textSubtle}
            keyboardType="decimal-pad"
            value={price}
            onChangeText={(value) => setPrice(maskCurrency(value))}
          />
          <Text style={formStyles.label}>Chave Pix da quadra</Text>
          <TextInput
            style={formStyles.input}
            placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatoria"
            placeholderTextColor={Arena.textSubtle}
            autoCapitalize="none"
            value={pixKey}
            onChangeText={setPixKey}
            maxLength={140}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TouchableOpacity style={styles.saveBtn} onPress={save} accessibilityRole="button">
            <Text style={styles.saveText}>Usar esta quadra</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

/**
 * Quadra do jogo (opcional). Parceira: o aluguel é cobrado depois do jogo e a quadra confirma o Pix.
 * Não cadastrada: o admin digita nome, valor e Pix; depois do jogo vem o lembrete e ele marca como pago.
 */
function CourtFieldComponent({ matchType, value, onSelect, onManual, onClear }: CourtFieldProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  return (
    <>
      <Text style={formStyles.label}>Quadra (opcional)</Text>
      {value ? (
        <View style={styles.selected}>
          <TouchableOpacity
            style={styles.flex}
            disabled={value.kind !== 'MANUAL'}
            onPress={() => setManualOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Editar dados da quadra"
          >
            {value.kind === 'PARTNER' ? (
              <>
                <Text style={styles.title}>{value.courtName} · {value.venueName}</Text>
                <Text style={styles.sub}>Aluguel {money(value.rentalPrice)}, cobrado do grupo depois do jogo (Pix para a quadra).</Text>
              </>
            ) : (
              <>
                <Text style={styles.title}>{value.name}</Text>
                <Text style={styles.sub}>Aluguel {money(value.rentalPrice)} · Pix {value.pixKey}. Lembrete de pagar depois do jogo. Toque para editar.</Text>
              </>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={onClear} accessibilityRole="button" accessibilityLabel="Remover quadra do jogo" hitSlop={10}>
            <Ionicons name="close-circle" size={22} color={Arena.textSubtle} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.choices}>
          <TouchableOpacity style={styles.pick} onPress={() => setSearchOpen(true)} activeOpacity={0.75} accessibilityRole="button">
            <Ionicons name="business-outline" size={16} color={Arena.neon} />
            <Text style={styles.pickText}>Escolher quadra parceira</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pick} onPress={() => setManualOpen(true)} activeOpacity={0.75} accessibilityRole="button">
            <Ionicons name="create-outline" size={16} color={Arena.neon} />
            <Text style={styles.pickText}>Quadra nao cadastrada: preencher dados</Text>
          </TouchableOpacity>
        </View>
      )}

      <CourtSearchModal
        visible={searchOpen}
        matchType={matchType}
        onClose={() => setSearchOpen(false)}
        onSelect={(court) => {
          onSelect(court);
          setSearchOpen(false);
        }}
      />
      {manualOpen && (
        <ManualCourtModal
          visible
          initial={value?.kind === 'MANUAL' ? value : null}
          onClose={() => setManualOpen(false)}
          onSave={(court) => {
            onManual(court);
            setManualOpen(false);
          }}
        />
      )}
    </>
  );
}

export const CourtField = memo(CourtFieldComponent);

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  choices: { gap: 8 },
  pick: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: Radius.r16, borderWidth: 1, borderColor: Arena.line, borderStyle: 'dashed', backgroundColor: Arena.graphiteElevated,
  },
  pickText: { fontSize: 14, fontWeight: '700', color: Arena.text },
  selected: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14,
    borderRadius: Radius.r16, borderWidth: 1, borderColor: Arena.neonBorder, backgroundColor: Arena.graphiteElevated,
  },
  title: { fontSize: 14, fontWeight: '800', color: Arena.text },
  sub: { fontSize: 12, color: Arena.textMuted, marginTop: 2 },
  modal: { flex: 1, backgroundColor: Arena.bg },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.lg },
  modalTitle: { fontSize: 18, fontWeight: '900', color: Arena.text },
  search: { marginHorizontal: Spacing.lg },
  loading: { marginTop: 24 },
  list: { padding: Spacing.lg, gap: 8 },
  empty: { textAlign: 'center', color: Arena.textMuted, marginTop: 24, paddingHorizontal: Spacing.lg },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14,
    borderRadius: Radius.r12, borderWidth: 1, borderColor: Arena.line, backgroundColor: Arena.card,
  },
  price: { fontSize: 14, fontWeight: '900', color: Arena.text },
  form: { paddingHorizontal: Spacing.lg },
  error: { color: Arena.error, fontSize: 12, fontWeight: '700', marginTop: 10 },
  saveBtn: { backgroundColor: Arena.neon, borderRadius: Radius.r12, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
  saveText: { color: Arena.buttonLabelPrimary, fontSize: 14, fontWeight: '900' },
});
