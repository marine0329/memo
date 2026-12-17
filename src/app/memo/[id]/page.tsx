import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MemoDetailView } from "@/components/MemoDetailView";

export default function Page({ params }: PageProps<"/memo/[id]">) {
  return (
    <Suspense fallback={null}>
      <MemoDetail params={params} />
    </Suspense>
  );
}

// 메모 내용은 화면에서 Supabase에서 불러온다
async function MemoDetail({ params }: Pick<PageProps<"/memo/[id]">, "params">) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isSafeInteger(n)) notFound();
  return <MemoDetailView id={n} />;
}
