import { useLocalSearchParams } from 'expo-router';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';
import { LiveMatchScreen } from '@features/matches/screens/LiveMatchScreen';

export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <WithScreenGuide screen="live"><LiveMatchScreen matchId={id} /></WithScreenGuide>;
}
