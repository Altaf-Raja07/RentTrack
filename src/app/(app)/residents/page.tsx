import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { SectionError } from "@/components/dashboard/SectionError";
import { ResidentsPageSkeleton } from "@/components/residents/ResidentsSkeleton";
import { ResidentsView } from "@/components/residents/ResidentsView";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  getResidentsListData,
  parseResidentsListQuery,
} from "@/lib/resident-service";
import type { SearchParamsPromise } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Residents",
};

/**
 * Loads the resident list snapshot for the current URL controls
 * (`q`, `status`, `sort`, `page`) on every request. `connection()` keeps the
 * read dynamic so changes made to the demo store appear immediately.
 */
async function ResidentsPageContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  await connection();

  const params = await searchParams;
  const query = parseResidentsListQuery(params);
  const result = await getResidentsListData(query);

  if (result.status === "error") {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Residents"
          description="Manage your PG residents and their information."
        />
        <SectionError title="Residents unavailable" message={result.message} />
      </div>
    );
  }

  return <ResidentsView snapshot={result.data} />;
}

export default function ResidentsPage({
  searchParams,
}: PageProps<"/residents">) {
  return (
    <Suspense fallback={<ResidentsPageSkeleton />}>
      <ResidentsPageContent searchParams={searchParams} />
    </Suspense>
  );
}
