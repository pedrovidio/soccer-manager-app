import GuestManagementScreen from '@features/matchmaking/screens/GuestManagementScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="guests"><GuestManagementScreen /></WithScreenGuide>;
}
