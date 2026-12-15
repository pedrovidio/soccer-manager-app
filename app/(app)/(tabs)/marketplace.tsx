import MarketplaceScreen from '@features/marketplace/screens/MarketplaceScreen';
import { WithScreenGuide } from '@features/onboarding/ScreenGuide';

export default function Page() {
  return <WithScreenGuide screen="marketplace"><MarketplaceScreen /></WithScreenGuide>;
}
