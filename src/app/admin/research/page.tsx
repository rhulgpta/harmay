import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/shell";
import { CollectionManager } from "@/components/admin/collection";

export const metadata: Metadata = { title: "Admin: research", robots: { index: false, follow: false } };

async function Manager({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <CollectionManager name="research" error={error} />;
}

export default function Page({ searchParams }: PageProps<"/admin/research">) {
  return (
    <AdminShell current="/admin/research" title="research">
      <Suspense fallback={null}>
        <Manager searchParams={searchParams} />
      </Suspense>
    </AdminShell>
  );
}
