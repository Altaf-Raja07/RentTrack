import { UserX } from "lucide-react";
import Link from "next/link";

import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

/**
 * Shown on `/residents/[id]` when the resident id doesn't exist (for example
 * after a permanent delete). Rendered inline rather than thrown via
 * `notFound()` so the streamed detail route hydrates without a server-error
 * fallback in the client.
 */
export function ResidentNotFound() {
  return (
    <Card className="overflow-hidden">
      <EmptyState
        icon={UserX}
        title="Resident not found"
        description="This resident record doesn't exist or may have been permanently deleted. Head back to the residents list to find who you're looking for."
        action={
          <Link href="/residents" className={buttonStyles()}>
            Back to residents
          </Link>
        }
      />
    </Card>
  );
}
