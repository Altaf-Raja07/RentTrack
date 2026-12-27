import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { SectionError } from "@/components/dashboard/SectionError";
import { PaymentsPageSkeleton } from "@/components/payments/PaymentsSkeleton";
import { PaymentsView } from "@/components/payments/PaymentsView";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  getPaymentsOverviewData,
  parsePaymentsQuery,
} from "@/lib/payment-service";
import type { SearchParamsPromise } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Rent & Payments",
};

/**
 * Loads the Rent & Payments snapshot for the current URL controls (`month`,
 * `q`, `status`, `sort`, `page`) on every request. `connection()` keeps the
 * read dynamic so changes made to the shared demo store appear immediately.
 */
async function PaymentsPageContent({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  await connection();

  const params = await searchParams;
  const query = parsePaymentsQuery(params);
  const result = await getPaymentsOverviewData(query);

  if (result.status === "error") {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Rent & Payments"
          description="Track rent collection, outstanding balances and payment activity."
        />
        <SectionError title="Rent & payments unavailable" message={result.message} />
      </div>
    );
  }

  return <PaymentsView snapshot={result.data} />;
}

export default function PaymentsPage({
  searchParams,
}: PageProps<"/payments">) {
  return (
    <Suspense fallback={<PaymentsPageSkeleton />}>
      <PaymentsPageContent searchParams={searchParams} />
    </Suspense>
  );
}
