import AthleteFinanceScreen from '@features/athletes/screens/AthleteFinanceScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="financial"><AthleteFinanceScreen /></WithScreenGuide>;
}
