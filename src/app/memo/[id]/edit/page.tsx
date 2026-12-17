import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { WriteScreen } from "@/components/WriteScreen";

export const metadata: Metadata = { title: "메모 수정" };

export default function Page({ params }: PageProps<"/memo/[id]/edit">) {
  return (
    <Suspense fallback={null}>
      <EditMemo params={params} />
    </Suspense>
  );
}

// 고칠 메모의 내용은 화면에서 Supabase에서 불러온다
async function EditMemo({ params }: Pick<PageProps<"/memo/[id]/edit">, "params">) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isSafeInteger(n)) notFound();
  return <WriteScreen editId={n} />;
}
