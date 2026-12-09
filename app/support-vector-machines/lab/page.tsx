import type { Metadata } from "next";
import { MarginLab } from "@/components/lab/margin-lab";

export const metadata: Metadata = {
  title: "Margin lab",
};

export default function SupportVectorMachinesLabPage() {
  return <MarginLab />;
}
