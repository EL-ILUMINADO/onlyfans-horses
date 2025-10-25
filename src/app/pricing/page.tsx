import { BaseLayout } from "@/components/BaseLayout";
import PricingPage from "@/components/Pricing";

export default function Page() {
  return (
    <BaseLayout renderRightPanel={false}>
      <PricingPage />
    </BaseLayout>
  );
}
