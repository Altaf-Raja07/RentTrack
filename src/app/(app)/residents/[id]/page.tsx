import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { SectionError } from "@/components/dashboard/SectionError";
import { ResidentDetail } from "@/components/residents/ResidentDetail";
import { ResidentNotFound } from "@/components/residents/ResidentNotFound";
import { ResidentDetailSkeleton } from "@/components/residents/ResidentsSkeleton";
import { getResidentDetailData } from "@/lib/resident-service";

export const metadata: Metadata = {
  title: "Resident details",
};

// The shared app shell reads `usePathname()` in a Client Component, and this
// route is rendered per request for the requested resident id. Opt this
// segment out of instant-navigation validation so it renders on each request.
export const instant = false;

function BackToResidentsLink() {
  return (
    <Link
      href="/residents"
      className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to residents
    </Link>
  );
}

async function ResidentDetailContent({
  params,
}: {
  params: PageProps<"/residents/[id]">["params"];
}) {
  await connection();

  const { id } = await params;
  const result = await getResidentDetailData(id);

  if (result.status === "not-found") {
    return <ResidentNotFound />;
  }

  if (result.status === "error") {
    return (
      <div className="space-y-6">
        <div>
          <BackToResidentsLink />
        </div>
        <SectionError
          title="Resident details unavailable"
          message={result.message}
        />
      </div>
    );
  }

  return <ResidentDetail snapshot={result.data} />;
}

export default function ResidentDetailPage({
  params,
}: PageProps<"/residents/[id]">) {
  return (
    <Suspense fallback={<ResidentDetailSkeleton />}>
      <ResidentDetailContent params={params} />
    </Suspense>
  );
}
