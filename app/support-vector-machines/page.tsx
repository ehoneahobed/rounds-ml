import type { Metadata } from "next";
import { ModuleHome } from "@/components/module-home";

export const metadata: Metadata = {
  title: "Support vector machines",
};

export default function SupportVectorMachinesPage() {
  return <ModuleHome />;
}
