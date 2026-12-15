import React from 'react';
import { SafeAreaView, ScrollView, View } from 'react-native';
import { CancelMatchModal } from './CancelMatchModal';
import { CourtField } from './CourtField';
import { CreateMatchHeader } from './CreateMatchHeader';
import { DangerZone } from './DangerZone';
import { DateTimeFields } from './DateTimeFields';
import { KeeperPicker } from './KeeperPicker';
import { LocationField } from './LocationField';
import { MatchTypeSelector } from './MatchTypeSelector';
import { RecurringToggle } from './RecurringToggle';
import { styles } from './styles';
import { SubmitButton } from './SubmitButton';
import { useCreateMatchScreen } from './useCreateMatchScreen';
import { VacancyFields } from './VacancyFields';
import { CoachTarget } from '@features/onboarding/CoachTarget';
import { ScreenGuide } from '@features/onboarding/ScreenGuide';

export default function CreateMatchScreen() {
  const form = useCreateMatchScreen();

  return (
    <SafeAreaView style={styles.safe}>
      <CreateMatchHeader isEditing={form.isEditing} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <MatchTypeSelector value={form.type} onChange={form.handleTypeChange} />
        <DateTimeFields
          date={form.date}
          showDatePicker={form.showDatePicker}
          showTimePicker={form.showTimePicker}
          onDatePress={() => form.setShowDatePicker(true)}
          onTimePress={() => form.setShowTimePicker(true)}
          onDateChange={form.onDateChange}
          onTimeChange={form.onTimeChange}
        />
        {!form.matchData?.court?.organizedByVenue && (
          <CourtField
            matchType={form.type}
            value={form.court}
            onSelect={form.handleCourtSelect}
            onManual={form.handleManualCourt}
            onClear={form.clearCourt}
          />
        )}
        <LocationField
          value={form.location}
          coords={form.coords}
          onChange={form.setLocation}
          onSelect={form.handlePlaceSelect}
        />
        <VacancyFields
          totalVacancies={form.totalVacancies}
          reserveVacancies={form.reserveVacancies}
          typeLabel={form.selectedType?.label ?? 'partida'}
          suggestedVacancies={form.selectedType?.vacancies ?? 0}
          hiredKeepers={2 - form.appGoalkeepers}
          onTotalChange={form.setTotalVacancies}
          onReserveChange={form.setReserveVacancies}
        />
        <CoachTarget id="cm-keepers"><KeeperPicker value={form.appGoalkeepers} onChange={form.setAppGoalkeepers} /></CoachTarget>
        <CoachTarget id="cm-recurring">
          <RecurringToggle
            date={form.date}
            value={form.isRecurring}
            onToggle={() => form.setIsRecurring((value) => !value)}
          />
        </CoachTarget>

        <View style={styles.topSpacer} />
        <CoachTarget id="cm-save"><SubmitButton isEditing={form.isEditing} isPending={form.isPending} onPress={form.handleSubmit} /></CoachTarget>

        {form.canCancelMatch && (
          <DangerZone
            isRecurring={form.isRecurring}
            isPending={form.cancelMatchMutation.isPending}
            onCancel={form.openCancel}
          />
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {form.cancelMode && (
        <CancelMatchModal
          mode={form.cancelMode}
          reason={form.cancelReason}
          isPending={form.cancelMatchMutation.isPending}
          onReasonChange={form.setCancelReason}
          onClose={form.closeCancel}
          onConfirm={form.confirmCancel}
        />
      )}
      <ScreenGuide screen="create-match" editing={form.isEditing} />
    </SafeAreaView>
  );
}
