import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/shell";
import { CollectionManager } from "@/components/admin/collection";

export const metadata: Metadata = { title: "Admin: downloads", robots: { index: false, follow: false } };

async function Manager({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <CollectionManager name="downloads" error={error} />;
}

export default function Page({ searchParams }: PageProps<"/admin/downloads">) {
  return (
    <AdminShell current="/admin/downloads" title="downloads">
      <Suspense fallback={null}>
        <Manager searchParams={searchParams} />
      </Suspense>
    </AdminShell>
  );
}
