import GroupMembersScreen from '@features/groups/screens/GroupMembersScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="group-members"><GroupMembersScreen /></WithScreenGuide>;
}
