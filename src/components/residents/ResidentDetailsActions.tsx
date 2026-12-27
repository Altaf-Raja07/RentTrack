"use client";

import { Pencil, Trash2, UserX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  deactivateResidentAction,
  deleteResidentAction,
} from "@/app/(app)/residents/actions";
import { ResidentConfirmDialog } from "@/components/residents/ResidentConfirmDialog";
import { ResidentFormDialog } from "@/components/residents/ResidentFormDialog";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { ResidentListItem } from "@/types/residents";
import type { IsoDate } from "@/types/rent";

export interface ResidentDetailsActionsProps {
  resident: ResidentListItem;
  asOfDate: IsoDate;
  asOfDateLabel: string;
}

/**
 * Edit / deactivate / delete controls on a resident's profile page.
 *
 * Edit and deactivation refresh the server-rendered profile in place.
 * Deletion is only offered when the resident has no rent or payment records,
 * requires explicit confirmation, and returns to the residents list.
 */
export function ResidentDetailsActions({
  resident,
  asOfDate,
  asOfDateLabel,
}: ResidentDetailsActionsProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  async function handleConfirmDeactivate(): Promise<string | null> {
    const result = await deactivateResidentAction(resident.id);
    if (!result.ok) return result.message;

    setIsDeactivateOpen(false);
    showToast({
      title: `${result.name} marked inactive`,
      description: `Moved out on ${asOfDateLabel}. Their record, rent obligations and payment history were preserved.`,
    });
    router.refresh();
    return null;
  }

  async function handleConfirmDelete(): Promise<string | null> {
    const result = await deleteResidentAction(resident.id);
    if (!result.ok) return result.message;

    setIsDeleteOpen(false);
    showToast({
      title: `${result.name} deleted`,
      description:
        "The resident record was permanently removed. No rent or payment history existed for it.",
    });
    router.push("/residents");
    return null;
  }

  return (
    <>
      <div className="flex flex-col gap-2 lg:items-end">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setIsEditOpen(true)}>
            <Pencil className="size-4" aria-hidden="true" />
            Edit resident
          </Button>
          {resident.status === "active" ? (
            <Button
              variant="secondary"
              onClick={() => setIsDeactivateOpen(true)}
            >
              <UserX className="size-4" aria-hidden="true" />
              Deactivate
            </Button>
          ) : null}
          {!resident.hasFinancialRecords ? (
            <Button
              variant="secondary"
              onClick={() => setIsDeleteOpen(true)}
              className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete
            </Button>
          ) : null}
        </div>
        {resident.hasFinancialRecords ? (
          <p className="max-w-xs text-xs leading-5 text-ink-subtle lg:text-right">
            Permanent deletion is unavailable because rent or payment history
            exists. Deactivate to record a move-out and keep those records.
          </p>
        ) : null}
      </div>

      {isEditOpen ? (
        <ResidentFormDialog
          mode="edit"
          residentId={resident.id}
          initialValues={resident.formValues}
          asOfDate={asOfDate}
          asOfDateLabel={asOfDateLabel}
          onClose={() => setIsEditOpen(false)}
          onSuccess={(result) => {
            setIsEditOpen(false);
            showToast({
              title: "Resident updated",
              description: `${result.name}'s profile details were saved. Rent and payment history were not changed.`,
            });
            router.refresh();
          }}
        />
      ) : null}

      {isDeactivateOpen ? (
        <ResidentConfirmDialog
          title="Deactivate resident?"
          description={
            <>
              <p>
                <span className="font-medium text-ink">{resident.name}</span>{" "}
                (Room {resident.roomNumber}) will be marked as moved out on{" "}
                {asOfDateLabel} and will no longer count as an active resident.
              </p>
              <p>
                Their record, rent obligations and payment history are kept
                exactly as they are, and Room {resident.roomNumber} becomes
                available for a new active resident.
              </p>
            </>
          }
          confirmLabel="Deactivate resident"
          pendingLabel="Deactivating…"
          icon={UserX}
          tone="primary"
          onClose={() => setIsDeactivateOpen(false)}
          onConfirm={handleConfirmDeactivate}
        />
      ) : null}

      {isDeleteOpen ? (
        <ResidentConfirmDialog
          title="Delete resident permanently?"
          description={
            <>
              <p>
                <span className="font-medium text-ink">{resident.name}</span>{" "}
                (Room {resident.roomNumber}) has no rent obligations or payment
                records, so this only removes their resident profile.
              </p>
              <p>This action is permanent and cannot be undone.</p>
            </>
          }
          confirmLabel="Delete resident"
          pendingLabel="Deleting…"
          icon={Trash2}
          tone="danger"
          onClose={() => setIsDeleteOpen(false)}
          onConfirm={handleConfirmDelete}
        />
      ) : null}
    </>
  );
}
