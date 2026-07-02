import React, { useMemo } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { BackButton } from '@ui/composites/BackButton';
import { SegmentedControl } from '@ui/primitives';
import { EditProfileStep } from './EditProfileStep';
import { styles } from './styles';
import { SubmitButton } from './SubmitButton';
import { useEditProfileScreen } from './useEditProfileScreen';

export function EditProfileScreen() {
  const controller = useEditProfileScreen();
  const { form } = controller;

  const tabOptions = useMemo(() => [
    { value: 0, label: 'Pessoais' },
    { value: 1, label: 'Perfil / Nível' },
    { value: 2, label: 'Disponibilidade' },
  ], []);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <BackButton onPress={controller.handleBack} />
          <Text style={styles.headerTitle}>Editar Perfil</Text>
          <View style={{ width: 44 }} />
        </View>

        <SegmentedControl
          options={tabOptions}
          value={form.step}
          onChange={(val) => form.setStep(val as 0 | 1 | 2)}
          style={styles.segmentedControl}
        />

        <ScrollView
          ref={controller.scrollRef}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <EditProfileStep form={form} />
          <SubmitButton
            isPending={form.isPending}
            isLastStep={true}
            onPress={controller.handleNext}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
