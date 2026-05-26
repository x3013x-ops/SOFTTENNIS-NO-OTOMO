import { AppShell } from "@/components/AppShell";
import { MatchHistoryProvider } from "@/context/MatchHistoryProvider";
import { PlanProvider } from "@/context/PlanProvider";
import { TournamentHistoryProvider } from "@/context/TournamentHistoryProvider";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <PlanProvider>
      <MatchHistoryProvider>
        <TournamentHistoryProvider>
          <AppShell>{children}</AppShell>
        </TournamentHistoryProvider>
      </MatchHistoryProvider>
    </PlanProvider>
  );
}
