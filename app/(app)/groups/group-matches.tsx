import GroupMatchesScreen from '@features/groups/screens/GroupMatchesScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="group-matches"><GroupMatchesScreen /></WithScreenGuide>;
}
