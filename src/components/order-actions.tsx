"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelBuyerOrder, updateVendorOrderStatus } from "@/app/(workspace)/account/cart-actions";
import { adminUpdateOrderStatus } from "@/app/(workspace)/admin/actions";

export function CancelReservationButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleClick() {
    if (!window.confirm("Cancel this reservation and return items to stock?")) {
      return;
    }

    startTransition(async () => {
      const result = await cancelBuyerOrder(orderId);
      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <div>
      <button type="button" className="outline-button" disabled={pending} onClick={handleClick}>
        {pending ? "Cancelling..." : "Cancel reservation"}
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}

export function VendorOrderStatusForm({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const options =
    status === "RESERVED"
      ? [
          ["CONFIRMED", "Confirm for pickup"],
          ["CANCELLED", "Cancel and restore stock"],
        ]
      : status === "CONFIRMED"
        ? [
            ["COMPLETED", "Mark pickup completed"],
            ["CANCELLED", "Cancel and restore stock"],
          ]
        : [];

  if (!options.length) return null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextStatus = String(new FormData(event.currentTarget).get("status") || "");
    if (nextStatus === "CANCELLED" && !window.confirm("Cancel this order and restore stock?")) {
      return;
    }

    startTransition(async () => {
      const result = await updateVendorOrderStatus(orderId, nextStatus);
      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Update status
        <select className="field" name="status" required defaultValue={options[0][0]}>
          {options.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Saving..." : "Update order"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

export function AdminOrderStatusForm({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextStatus = String(new FormData(event.currentTarget).get("status") || "");
    startTransition(async () => {
      const result = await adminUpdateOrderStatus(orderId, nextStatus);
      setMessage(result.message);
      router.refresh();
    });
  }

  if (status === "COMPLETED" || status === "CANCELLED") return null;

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Admin status
        <select className="field" name="status" required>
          {status === "RESERVED" && <option value="CONFIRMED">Confirm</option>}
          {status === "CONFIRMED" && <option value="COMPLETED">Complete</option>}
          <option value="CANCELLED">Cancel</option>
        </select>
      </label>
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Saving..." : "Update"}
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
