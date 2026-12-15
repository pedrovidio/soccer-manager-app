import RankingScreen from '@features/ranking/screens/RankingScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="ranking"><RankingScreen /></WithScreenGuide>;
}
