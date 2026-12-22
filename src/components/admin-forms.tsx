"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  moderateProduct,
  setUserActive,
  setVendorStatus,
} from "@/app/(workspace)/admin/actions";

function ActionButton({
  label,
  confirmText,
  run,
}: {
  label: string;
  confirmText?: string;
  run: () => Promise<{ success: boolean; message: string }>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  return (
    <span>
      <button
        type="button"
        className="outline-button"
        disabled={pending}
        onClick={() => {
          if (confirmText && !window.confirm(confirmText)) return;
          startTransition(async () => {
            const result = await run();
            setMessage(result.message);
            router.refresh();
          });
        }}
      >
        {pending ? "Saving..." : label}
      </button>
      {message && <p role="status">{message}</p>}
    </span>
  );
}

export function VendorStatusButtons({
  vendorId,
  status,
}: {
  vendorId: string;
  status: string;
}) {
  return (
    <div className="detail-actions">
      {status !== "APPROVED" && (
        <ActionButton
          label="Approve"
          run={() => setVendorStatus(vendorId, "APPROVED")}
        />
      )}
      {status !== "SUSPENDED" && (
        <ActionButton
          label="Suspend"
          confirmText="Suspend this vendor storefront?"
          run={() => setVendorStatus(vendorId, "SUSPENDED")}
        />
      )}
    </div>
  );
}

export function UserActiveButton({
  userId,
  isActive,
}: {
  userId: string;
  isActive: boolean;
}) {
  return (
    <ActionButton
      label={isActive ? "Deactivate" : "Reactivate"}
      confirmText={isActive ? "Deactivate this account and end its sessions?" : undefined}
      run={() => setUserActive(userId, !isActive)}
    />
  );
}

export function ProductModerateButton({
  productId,
  status,
}: {
  productId: string;
  status: string;
}) {
  return (
    <ActionButton
      label={status === "PUBLISHED" ? "Unpublish" : "Publish"}
      confirmText={status === "PUBLISHED" ? "Hide this listing from the marketplace?" : undefined}
      run={() =>
        moderateProduct(productId, status === "PUBLISHED" ? "DRAFT" : "PUBLISHED")
      }
    />
  );
}
