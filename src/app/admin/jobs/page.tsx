import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/shell";
import { CollectionManager } from "@/components/admin/collection";

export const metadata: Metadata = { title: "Admin: job roles", robots: { index: false, follow: false } };

async function Manager({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <CollectionManager name="jobs" error={error} />;
}

export default function Page({ searchParams }: PageProps<"/admin/jobs">) {
  return (
    <AdminShell current="/admin/jobs" title="job roles">
      <Suspense fallback={null}>
        <Manager searchParams={searchParams} />
      </Suspense>
    </AdminShell>
  );
}
