import DrawTeamsScreen from '@features/matchmaking/screens/DrawTeamsScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="draw-teams"><DrawTeamsScreen /></WithScreenGuide>;
}
