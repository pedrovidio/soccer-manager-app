import React, { memo } from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@ui/tokens/theme';
import { CreateGroupFormData } from '@features/groups/groupTypes';
import { GroupForm } from '@features/groups/components/GroupForm/GroupForm';
import { styles } from './styles';
import { CoachTarget } from '@features/onboarding/CoachTarget';

type Props = {
  form: CreateGroupFormData;
  onChange: (field: keyof CreateGroupFormData, value: string | string[]) => void;
  onNext: () => void;
};

function GroupConfigStepComponent({ form, onChange, onNext }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <CoachTarget id="cg-form">
        <Text style={styles.stepTitle}>Configuracoes do grupo</Text>
        <Text style={styles.stepSub}>Deixe cobrancas e PIX claros para evitar ajuste depois</Text>
      </CoachTarget>
      <GroupForm form={form} showInitialCashBalance onChange={onChange} />
      <CoachTarget id="cg-next">
        <TouchableOpacity style={styles.btn} onPress={onNext}>
          <Text style={styles.btnText}>Continuar</Text>
          <Ionicons name="arrow-forward" size={18} color={Colors.white} />
        </TouchableOpacity>
      </CoachTarget>
    </ScrollView>
  );
}

export const GroupConfigStep = memo(GroupConfigStepComponent);
