"use client";

import { Plus, Trash2, UserX } from "lucide-react";
import { useState } from "react";

import {
  createResidentAction,
  deactivateResidentAction,
  deleteResidentAction,
} from "@/app/(app)/residents/actions";
import { ResidentConfirmDialog } from "@/components/residents/ResidentConfirmDialog";
import { ResidentFormDialog } from "@/components/residents/ResidentFormDialog";
import { ResidentsDemoNotice } from "@/components/residents/ResidentsDemoNotice";
import { ResidentsList } from "@/components/residents/ResidentsList";
import { ResidentsSummaryCards } from "@/components/residents/ResidentsSummaryCards";
import { ResidentsToolbar } from "@/components/residents/ResidentsToolbar";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { emptyResidentFormValues } from "@/lib/resident-validation";
import type {
  ResidentFormValues,
  ResidentListItem,
  ResidentsListSnapshot,
} from "@/types/residents";

export interface ResidentsViewProps {
  snapshot: ResidentsListSnapshot;
}

/**
 * Interactive shell for the Residents page: header with "Add Resident",
 * summary cards, URL-driven search/filter/sort toolbar, the list, and the
 * add / edit / deactivate / delete dialogs. All data comes from the server
 * snapshot; mutations go through server actions and refresh it via
 * `revalidatePath`.
 */
export function ResidentsView({ snapshot }: ResidentsViewProps) {
  const { showToast } = useToast();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<ResidentListItem | null>(null);
  const [deactivating, setDeactivating] = useState<ResidentListItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState<ResidentListItem | null>(null);

  function handleFormSuccess(
    result: Extract<
      Awaited<ReturnType<typeof createResidentAction>>,
      { ok: true }
    >,
    mode: "create" | "edit",
  ) {
    if (mode === "create") {
      setIsAddOpen(false);
      showToast({
        title: "Resident added",
        description: `${result.name} is now active in Room ${result.roomNumber}.`,
      });
      return;
    }

    setEditing(null);
    showToast({
      title: "Resident updated",
      description: `${result.name}'s profile details were saved. Rent and payment history were not changed.`,
    });
  }

  async function handleConfirmDeactivate(): Promise<string | null> {
    if (!deactivating) return null;
    const target = deactivating;
    const result = await deactivateResidentAction(target.id);
    if (!result.ok) return result.message;

    setDeactivating(null);
    showToast({
      title: `${result.name} marked inactive`,
      description: `Moved out on ${snapshot.asOfDateLabel}. Their record, rent obligations and payment history were preserved.`,
    });
    return null;
  }

  async function handleConfirmDelete(): Promise<string | null> {
    if (!deleting) return null;
    const target = deleting;
    const result = await deleteResidentAction(target.id);
    if (!result.ok) return result.message;

    setDeleting(null);
    showToast({
      title: `${result.name} deleted`,
      description:
        "The resident record was permanently removed. No rent or payment history existed for it.",
    });
    return null;
  }

  const createInitialValues: ResidentFormValues = emptyResidentFormValues();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Residents"
        description="Manage your PG residents and their information."
        actions={
          <Button onClick={() => setIsAddOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Add Resident
          </Button>
        }
      />

      <ResidentsDemoNotice />

      <ResidentsSummaryCards summary={snapshot.summary} />

      <div className="space-y-4">
        <ResidentsToolbar
          filters={snapshot.filters}
          summary={snapshot.summary}
          matchingCount={snapshot.pagination.totalItems}
        />
        <ResidentsList
          snapshot={snapshot}
          onAddResident={() => setIsAddOpen(true)}
          onEditResident={setEditing}
          onDeactivateResident={setDeactivating}
          onDeleteResident={setDeleting}
        />
      </div>

      {isAddOpen ? (
        <ResidentFormDialog
          mode="create"
          initialValues={createInitialValues}
          asOfDate={snapshot.asOfDate}
          asOfDateLabel={snapshot.asOfDateLabel}
          onClose={() => setIsAddOpen(false)}
          onSuccess={handleFormSuccess}
        />
      ) : null}

      {editing ? (
        <ResidentFormDialog
          mode="edit"
          residentId={editing.id}
          initialValues={editing.formValues}
          asOfDate={snapshot.asOfDate}
          asOfDateLabel={snapshot.asOfDateLabel}
          onClose={() => setEditing(null)}
          onSuccess={handleFormSuccess}
        />
      ) : null}

      {deactivating ? (
        <ResidentConfirmDialog
          title="Deactivate resident?"
          description={
            <>
              <p>
                <span className="font-medium text-ink">
                  {deactivating.name}
                </span>{" "}
                (Room {deactivating.roomNumber}) will be marked as moved out on{" "}
                {snapshot.asOfDateLabel} and will no longer count as an active
                resident.
              </p>
              <p>
                Their record, rent obligations and payment history are kept
                exactly as they are, and Room {deactivating.roomNumber} becomes
                available for a new active resident.
              </p>
            </>
          }
          confirmLabel="Deactivate resident"
          pendingLabel="Deactivating…"
          icon={UserX}
          tone="primary"
          onClose={() => setDeactivating(null)}
          onConfirm={handleConfirmDeactivate}
        />
      ) : null}

      {deleting ? (
        <ResidentConfirmDialog
          title="Delete resident permanently?"
          description={
            <>
              <p>
                <span className="font-medium text-ink">{deleting.name}</span>{" "}
                (Room {deleting.roomNumber}) has no rent obligations or payment
                records, so this only removes their resident profile.
              </p>
              <p>This action is permanent and cannot be undone.</p>
            </>
          }
          confirmLabel="Delete resident"
          pendingLabel="Deleting…"
          icon={Trash2}
          tone="danger"
          onClose={() => setDeleting(null)}
          onConfirm={handleConfirmDelete}
        />
      ) : null}
    </div>
  );
}
