import GroupFinanceScreen from '@features/groups/screens/GroupFinanceScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="group-finance"><GroupFinanceScreen /></WithScreenGuide>;
}
