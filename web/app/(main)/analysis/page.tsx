import { AnalysisView } from "@/components/analysis/AnalysisView";
import { PremiumGate } from "@/components/plan/PremiumGate";

export default function AnalysisPage() {
  return (
    <PremiumGate featureName="データ分析">
      <AnalysisView />
    </PremiumGate>
  );
}
