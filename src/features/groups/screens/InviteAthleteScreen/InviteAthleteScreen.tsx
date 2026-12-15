import React from 'react';
import { SafeAreaView, Text, View } from 'react-native';
import { InviteHeader } from './InviteHeader';
import { InviteSections } from './InviteSections';
import { SearchBar } from './SearchBar';
import { styles } from './styles';
import { useInviteAthleteScreen } from './useInviteAthleteScreen';
import { ScreenGuide } from '@features/onboarding/ScreenGuide';

export function InviteAthleteScreen() {
  const controller = useInviteAthleteScreen();

  return (
    <SafeAreaView style={styles.safe}>
      <InviteHeader groupId={controller.groupId} groupName={controller.groupName} hideShare={!!controller.blockedMessage} />
      {controller.blockedMessage ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Sem acesso</Text>
          <Text style={styles.emptyText}>{controller.blockedMessage}</Text>
        </View>
      ) : (
      <>
      <SearchBar query={controller.query} searching={controller.searching} onSearch={controller.handleSearch} />
      <InviteSections
        sections={controller.sections}
        inviteMap={controller.inviteMap}
        resendMap={controller.resendMap}
        searching={controller.searching}
        onInvite={controller.handleInvite}
        onResend={controller.handleResend}
      />
      </>
      )}
      {!controller.blockedMessage ? <ScreenGuide screen="invite" /> : null}
    </SafeAreaView>
  );
}
