import { PremiumGate } from "@/components/plan/PremiumGate";
import { TournamentRecordView } from "@/components/tournament/TournamentRecordView";

export default function TournamentPage() {
  return (
    <PremiumGate featureName="大会記録">
      <TournamentRecordView />
    </PremiumGate>
  );
}
