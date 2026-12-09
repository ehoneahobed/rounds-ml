import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TaskWorkspace } from "@/components/task-workspace";
import { taskBySlug, tasks } from "@/lib/content/support-vector-machines/tasks";

export function generateStaticParams() {
  // Cache Components needs at least one param. Until tasks exist, a placeholder slug renders the 404 page.
  if (tasks.length === 0) return [{ slug: "coming-soon" }];
  return tasks.map((task) => ({ slug: task.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const task = taskBySlug(slug);
  return { title: task?.title ?? "Task" };
}

export default async function SupportVectorMachinesTaskPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const task = taskBySlug(slug);
  if (!task) notFound();
  return <TaskWorkspace task={task} />;
}
