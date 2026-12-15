import EditProfileScreen from '@features/athletes/screens/EditProfileScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="edit-profile"><EditProfileScreen /></WithScreenGuide>;
}
