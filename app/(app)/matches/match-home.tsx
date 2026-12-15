import MatchHomeScreen from '@features/matchmaking/screens/MatchHomeScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="match-home"><MatchHomeScreen /></WithScreenGuide>;
}
