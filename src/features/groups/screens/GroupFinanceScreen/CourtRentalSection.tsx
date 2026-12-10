import React, { memo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Arena, Radius, Spacing } from '@ui/tokens/theme';
import { groupApi } from '@features/groups/services/groupApi';
import { CourtRentalContractPayload, GroupCourtRental } from '@features/groups/groupTypes';
import { queryKeys } from '@lib/queryKeys';
import { CourtRentalContractForm } from './CourtRentalContractForm';

type Contract = GroupCourtRental['contracts'][number];
type Payment = GroupCourtRental['payments'][number];

function money(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

function errorMessage(error: any, fallback: string): string {
  return error?.response?.data?.error ?? fallback;
}

/**
 * Aluguel da quadra (piloto, Pix manual).
 * - Quadra parceira: o aluguel mensal é cadastrado pela quadra (o admin aceita aqui) ou pedido pelo admin
 *   (a quadra aceita no portal). O admin paga por Pix, informa aqui e a quadra confirma.
 * - Quadra não cadastrada: o admin digita os dados, o app lembra de pagar e o próprio admin marca como pago.
 */
function CourtRentalSectionComponent({ groupId }: { groupId: string }) {
  const queryClient = useQueryClient();
  const queryKey = ['group-court-rental', groupId] as const;
  const { data } = useQuery({ queryKey, queryFn: () => groupApi.courtRental(groupId) });
  const [formOpen, setFormOpen] = useState(false);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey });
    queryClient.invalidateQueries({ queryKey: queryKeys.groupFinanceReports(groupId) });
  };

  const createMutation = useMutation({
    mutationFn: (payload: CourtRentalContractPayload) => groupApi.createCourtContract(groupId, payload),
    onSuccess: (result: { status?: string }) => {
      setFormOpen(false);
      refresh();
      Alert.alert(
        'Aluguel mensal',
        result?.status === 'PENDING'
          ? 'Pedido enviado. A quadra precisa aceitar no portal dela; voce sera avisado.'
          : 'Aluguel mensal cadastrado. No dia de fechamento o app gera a cobranca do mes.',
      );
    },
    onError: (error: any) => Alert.alert('Erro', errorMessage(error, 'Nao foi possivel cadastrar o aluguel mensal.')),
  });

  const respondMutation = useMutation({
    mutationFn: ({ contractId, accept }: { contractId: string; accept: boolean }) => groupApi.respondCourtContract(contractId, accept),
    onSuccess: refresh,
    onError: (error: any) => Alert.alert('Erro', errorMessage(error, 'Nao foi possivel responder o aluguel mensal.')),
  });

  const endMutation = useMutation({
    mutationFn: (contractId: string) => groupApi.endCourtContract(contractId),
    onSuccess: refresh,
    onError: (error: any) => Alert.alert('Erro', errorMessage(error, 'Nao foi possivel encerrar o aluguel mensal.')),
  });

  const reportMutation = useMutation({
    mutationFn: (transactionId: string) => groupApi.reportCourtRentalPayment(transactionId),
    onSuccess: refresh,
    onError: (error: any) => Alert.alert('Erro', errorMessage(error, 'Nao foi possivel informar o pagamento.')),
  });

  const markPaidMutation = useMutation({
    mutationFn: (transactionId: string) => groupApi.markCourtRentalPaid(transactionId),
    onSuccess: refresh,
    onError: (error: any) => Alert.alert('Erro', errorMessage(error, 'Nao foi possivel marcar como pago.')),
  });

  const contracts = data?.contracts ?? [];
  const payments = data?.payments ?? [];
  const busy = respondMutation.isPending || endMutation.isPending;

  const answer = (contract: Contract, accept: boolean) => {
    if (accept) {
      respondMutation.mutate({ contractId: contract.id, accept });
      return;
    }
    Alert.alert('Recusar aluguel mensal?', `${contract.venueName} sera avisada no portal. Os jogos nessa quadra continuam cobrados por jogo.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Recusar', style: 'destructive', onPress: () => respondMutation.mutate({ contractId: contract.id, accept }) },
    ]);
  };

  const end = (contract: Contract) => {
    const pending = contract.status === 'PENDING';
    Alert.alert(
      pending ? 'Cancelar pedido?' : 'Encerrar aluguel mensal?',
      pending
        ? `O pedido para ${contract.venueName} sera cancelado.`
        : `As proximas cobrancas mensais de ${contract.venueName} deixam de ser geradas. Cobrancas ja geradas continuam no Financeiro.`,
      [
        { text: 'Voltar', style: 'cancel' },
        { text: pending ? 'Cancelar pedido' : 'Encerrar', style: 'destructive', onPress: () => endMutation.mutate(contract.id) },
      ],
    );
  };

  const markPaid = (payment: Payment) => {
    Alert.alert('Marcar como pago?', `Confirme que o Pix de ${money(payment.amount)} ja foi enviado para a quadra.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Marquei como pago', onPress: () => markPaidMutation.mutate(payment.id) },
    ]);
  };

  const pixLine = (pixKey: string | null) => (pixKey ? (
    <TouchableOpacity onPress={() => Clipboard.setStringAsync(pixKey)} accessibilityRole="button" accessibilityLabel="Copiar chave Pix da quadra">
      <Text style={styles.text} selectable>Chave Pix da quadra: {pixKey} (toque para copiar)</Text>
    </TouchableOpacity>
  ) : (
    <Text style={styles.text}>A quadra ainda nao cadastrou a chave Pix: combine com ela.</Text>
  ));

  const renderContract = (contract: Contract) => {
    const isVenueProposal = contract.status === 'PENDING' && contract.createdByType === 'VENUE_OWNER';
    const isOurRequest = contract.status === 'PENDING' && contract.createdByType === 'GROUP_ADMIN';
    const terms = `${money(contract.monthlyAmount)} ao mes, fechando todo dia ${contract.closingDay}`;

    return (
      <View key={contract.id} style={styles.card}>
        <Text style={styles.title}>
          {isVenueProposal ? 'Aluguel mensal proposto: ' : isOurRequest ? 'Pedido de aluguel mensal: ' : 'Aluguel mensal ativo: '}
          {contract.venueName}
        </Text>
        <Text style={styles.text}>
          {contract.kind === 'PARTNER' ? `${contract.courtName} por ` : ''}{terms}.
          {isVenueProposal ? ' Com o aluguel mensal, os jogos nessa quadra nao sao cobrados um a um.' : ''}
        </Text>
        {contract.kind === 'MANUAL' && contract.address ? <Text style={styles.text}>{contract.address}</Text> : null}
        {contract.kind === 'MANUAL' ? pixLine(contract.pixKey) : null}
        {isOurRequest ? <Text style={styles.reported}>Aguardando a quadra aceitar no portal.</Text> : null}

        <View style={styles.actions}>
          {isVenueProposal ? (
            <>
              <TouchableOpacity style={[styles.primaryBtn, busy && styles.disabled]} disabled={busy} onPress={() => answer(contract, true)} accessibilityRole="button">
                <Text style={styles.primaryText}>Aceitar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.ghostBtn, busy && styles.disabled]} disabled={busy} onPress={() => answer(contract, false)} accessibilityRole="button">
                <Text style={styles.ghostText}>Recusar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={[styles.ghostBtn, busy && styles.disabled]} disabled={busy} onPress={() => end(contract)} accessibilityRole="button">
              <Text style={styles.ghostText}>{isOurRequest ? 'Cancelar pedido' : 'Encerrar'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderPayment = (payment: Payment) => {
    const manual = payment.kind === 'MANUAL';
    const mutation = manual ? markPaidMutation : reportMutation;
    const isSaving = mutation.isPending && mutation.variables === payment.id;
    return (
      <View key={payment.id} style={styles.card}>
        <View style={styles.row}>
          <Text style={[styles.title, styles.flex]}>{payment.description ?? 'Aluguel da quadra'}</Text>
          <Text style={styles.amount}>{money(payment.amount)}</Text>
        </View>
        {payment.paymentReportedAt && !manual ? (
          <Text style={styles.reported}>Pagamento informado. Aguardando a quadra confirmar.</Text>
        ) : (
          <>
            {pixLine(payment.pixKey)}
            <TouchableOpacity
              style={[styles.primaryBtn, styles.selfStart, isSaving && styles.disabled]}
              disabled={mutation.isPending}
              onPress={() => (manual ? markPaid(payment) : reportMutation.mutate(payment.id))}
              accessibilityRole="button"
            >
              {isSaving
                ? <ActivityIndicator color={Arena.buttonLabelPrimary} size="small" />
                : <Text style={styles.primaryText}>{manual ? 'Marquei como pago' : 'Informar pagamento'}</Text>}
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quadra</Text>

      {contracts.map(renderContract)}
      {payments.map(renderPayment)}

      <TouchableOpacity style={styles.addBtn} onPress={() => setFormOpen(true)} accessibilityRole="button">
        <Text style={styles.addText}>+ Cadastrar aluguel mensal da quadra</Text>
      </TouchableOpacity>

      {formOpen && (
        <CourtRentalContractForm
          visible
          saving={createMutation.isPending}
          onClose={() => setFormOpen(false)}
          onSubmit={(payload) => createMutation.mutate(payload)}
        />
      )}
    </View>
  );
}

export const CourtRentalSection = memo(CourtRentalSectionComponent);

const styles = StyleSheet.create({
  section: { marginTop: Spacing.md, gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '900', color: Arena.text },
  card: { backgroundColor: Arena.card, borderRadius: Radius.r12, borderWidth: 1, borderColor: Arena.line, padding: 14, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  title: { fontSize: 14, fontWeight: '800', color: Arena.text },
  text: { fontSize: 12, color: Arena.textMuted },
  amount: { fontSize: 14, fontWeight: '900', color: Arena.text },
  reported: { fontSize: 12, fontWeight: '700', color: Arena.warning },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  primaryBtn: { backgroundColor: Arena.neon, borderRadius: Radius.r8, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', marginTop: 4 },
  primaryText: { color: Arena.buttonLabelPrimary, fontSize: 12, fontWeight: '900' },
  ghostBtn: { borderWidth: 1, borderColor: Arena.line, borderRadius: Radius.r8, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', marginTop: 4 },
  ghostText: { color: Arena.text, fontSize: 12, fontWeight: '800' },
  addBtn: {
    borderWidth: 1, borderColor: Arena.line, borderStyle: 'dashed', borderRadius: Radius.r12,
    paddingVertical: 12, alignItems: 'center', backgroundColor: Arena.graphiteElevated,
  },
  addText: { color: Arena.neon, fontSize: 13, fontWeight: '800' },
  selfStart: { alignSelf: 'flex-start' },
  disabled: { opacity: 0.6 },
});
