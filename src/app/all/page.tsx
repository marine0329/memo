import type { Metadata } from "next";
import { AllScreen } from "@/components/AllScreen";

export const metadata: Metadata = {
  title: "전체 메모",
};

export default function Page() {
  return <AllScreen />;
}
