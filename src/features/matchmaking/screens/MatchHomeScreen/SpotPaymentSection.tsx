import React, { memo } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Arena } from '@ui/tokens/theme';
import { s } from '../MatchHomeScreen.styles';
import { MatchHomeController } from './types';

type SpotPaymentSectionProps = {
  controller: MatchHomeController;
};

function SpotPaymentSectionComponent({ controller }: SpotPaymentSectionProps) {
  const { data, isAdmin, reportSpotPaymentMutation } = controller;
  // A cobrança do avulso aparece quando o jogo é confirmado e deve ser paga antes do jogo.
  if (isAdmin || !data?.mySpotPayment || data.status === 'CANCELLED' || data.mySpotPayment.status === 'CANCELLED') return null;
  const isPaid = data.mySpotPayment.status === 'PAID';
  const isReported = data.mySpotPayment.status === 'PENDING' && !!data.mySpotPayment.paymentReportedAt;
  const pixKey = data.mySpotPayment.pixKey;
  const isOverdue = !isPaid && data.status === 'FINISHED';

  return (
    <View style={s.section}>
      <View style={s.paymentCard}>
        <View style={s.rowContent}>
          <Text style={s.paymentTitle}>{isOverdue ? 'Vaga avulsa pendente' : 'Pagamento do avulso'}</Text>
          <Text style={s.paymentText}>
            {`Valor: R$ ${data.mySpotPayment.amount.toFixed(2).replace('.', ',')}`}
          </Text>
          {!isPaid && !isReported && (
            pixKey ? (
              <TouchableOpacity
                onPress={() => Clipboard.setStringAsync(pixKey)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Copiar chave Pix do grupo"
              >
                <Text style={s.paymentText} selectable>{`Chave Pix: ${pixKey} (toque para copiar)`}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={s.paymentText}>Peca a chave Pix ao administrador.</Text>
            )
          )}
          {!isPaid && !isReported && (
            <Text style={s.paymentText}>
              {isOverdue
                ? 'O jogo terminou sem o pagamento: voce fica impedido de jogar ate pagar.'
                : 'Pague antes do jogo e toque em "Informar pagamento".'}
            </Text>
          )}
        </View>
        {isPaid || isReported ? (
          <View style={[s.paymentBadge, isReported && s.paymentReportedBadge]}>
            <Text style={[s.paymentBadgeText, isReported && s.paymentReportedBadgeText]}>
              {isPaid ? 'Pago' : 'Informado'}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[s.paymentBtn, reportSpotPaymentMutation.isPending && s.inviteBtnDisabled]}
            onPress={() => reportSpotPaymentMutation.mutate()}
            disabled={reportSpotPaymentMutation.isPending}
            activeOpacity={0.7}
          >
            {reportSpotPaymentMutation.isPending ? (
              <ActivityIndicator color={Arena.buttonLabelPrimary} size="small" />
            ) : (
              <Text style={s.paymentBtnText}>Informar pagamento</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export const SpotPaymentSection = memo(SpotPaymentSectionComponent);
