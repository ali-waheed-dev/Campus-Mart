"use client";

import { useState, useTransition } from "react";
import { submitProductReview } from "@/app/(workspace)/account/review-actions";

export function ReviewForm({ productId }: { productId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await submitProductReview(formData);
      setMessage(result.message);
      setError(!result.success);
      if (result.success) {
        form.reset();
      }
    });
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h3>Write a review</h3>
      <input type="hidden" name="productId" value={productId} />
      <label>
        Rating
        <select className="field" name="rating" required defaultValue="5">
          <option value="5">5 — Excellent</option>
          <option value="4">4 — Good</option>
          <option value="3">3 — Okay</option>
          <option value="2">2 — Fair</option>
          <option value="1">1 — Poor</option>
        </select>
      </label>
      <label>
        Review
        <textarea
          className="field"
          name="body"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          placeholder="How was the item and campus pickup?"
        />
      </label>
      {message && (
        <p role="status" style={{ color: error ? "#b91c1c" : "#15803d" }}>
          {message}
        </p>
      )}
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
