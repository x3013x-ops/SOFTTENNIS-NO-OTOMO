import { ReportList } from "@/components/score/ReportList";
import { PageHeader } from "@/components/PageHeader";

export default function ReportsPage() {
  return (
    <>
      <PageHeader title="レポート" description="保存した試合の一覧" />
      <ReportList />
    </>
  );
}
