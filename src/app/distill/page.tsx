import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DistillForm } from "@/components/distill/DistillForm";

export default async function DistillPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin");

  const [jobs, totalJobCount] = await Promise.all([
    prisma.distillJob.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, topic: true, tone: true, status: true, createdAt: true },
    }),
    prisma.distillJob.count({ where: { userId: user.id } }),
  ]);

  const serializedJobs = jobs.map((j) => ({
    ...j,
    createdAt: j.createdAt.toISOString(),
  }));

  return <DistillForm user={user} jobs={serializedJobs} totalJobCount={totalJobCount} />;
}
