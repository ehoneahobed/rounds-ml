import type { Metadata } from "next";
import { ModuleHome } from "@/components/module-home";

export const metadata: Metadata = {
  title: "scikit-learn",
};

export default function ScikitLearnPage() {
  return <ModuleHome />;
}
