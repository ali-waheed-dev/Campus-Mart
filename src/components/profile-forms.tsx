"use client";

import { useState, useTransition } from "react";
import {
  applyAsVendor,
  updateBuyerName,
  updateBuyerPassword,
} from "@/app/(workspace)/account/profile-actions";

function StatusForm({
  children,
  action,
}: {
  children: React.ReactNode;
  action: (formData: FormData) => Promise<{ success: boolean; message: string }>;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  return (
    <form
      className="panel"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await action(formData);
          setMessage(result.message);
          setError(!result.success);
        });
      }}
    >
      {children}
      {message && (
        <p role="status" style={{ color: error ? "#b91c1c" : "#15803d" }}>
          {message}
        </p>
      )}
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save"}
      </button>
    </form>
  );
}

export function NameForm({ name }: { name: string }) {
  return (
    <StatusForm action={updateBuyerName}>
      <h3>Display name</h3>
      <label>
        Full name
        <input name="name" required minLength={2} maxLength={80} defaultValue={name} />
      </label>
    </StatusForm>
  );
}

export function PasswordForm() {
  return (
    <StatusForm action={updateBuyerPassword}>
      <h3>Password</h3>
      <label>
        Current password
        <input type="password" name="currentPassword" required minLength={8} maxLength={128} />
      </label>
      <label>
        New password
        <input type="password" name="newPassword" required minLength={8} maxLength={128} />
      </label>
    </StatusForm>
  );
}

export function VendorApplyForm() {
  return (
    <StatusForm action={applyAsVendor}>
      <h3>Become a vendor</h3>
      <p>Submit a storefront for administrator approval. You can keep shopping until you are approved.</p>
      <label>
        Store name
        <input name="name" required minLength={3} maxLength={80} />
      </label>
      <label>
        Store description
        <textarea className="field" name="description" required minLength={10} maxLength={1000} rows={4} />
      </label>
    </StatusForm>
  );
}
