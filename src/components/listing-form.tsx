"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createVendorProduct,
  updateVendorProduct,
  deleteVendorProduct,
} from "@/app/(workspace)/vendor/actions";

type CategoryOption = {
  path: string;
  name: string;
};

type ProductFormData = {
  id: string;
  name: string;
  description: string;
  categoryPath: string;
  price: number;
  stock: number;
  status: "DRAFT" | "PUBLISHED";
  images: string[];
};

export function ListingForm({
  product,
  categories,
}: {
  product?: ProductFormData;
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = product
        ? await updateVendorProduct(product.id, formData)
        : await createVendorProduct(formData);

      setMessage(result.message);
      setIsError(!result.success);

      if (result.success) {
        router.push("/vendor/products");
        router.refresh();
      }
    });
  }

  return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <label>
        Product name
        <input
          name="title"
          required
          minLength={3}
          maxLength={120}
          defaultValue={product?.name}
          placeholder="e.g. Calculus textbook"
        />
      </label>

      <label>
        Category
        <select
          className="field"
          name="categoryPath"
          required
          defaultValue={product?.categoryPath || ""}
        >
          <option value="" disabled>Select a category</option>
          {categories.map((category) => (
            <option key={category.path} value={category.path}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Price (Rs.)
        <input
          name="price"
          type="number"
          min="1"
          max="21474836.46"
          step="1"
          required
          defaultValue={product?.price}
        />
      </label>

      <label>
        Available stock
        <input
          name="stock"
          type="number"
          min="0"
          max="1000000"
          step="1"
          required
          defaultValue={product?.stock ?? 1}
        />
      </label>

      <label>
        Description
        <textarea
          className="field"
          name="description"
          required
          minLength={10}
          maxLength={5000}
          defaultValue={product?.description}
          rows={4}
        />
      </label>

      <label>
        Image URLs (one URL per line, maximum 5)
        <textarea
          className="field"
          name="images"
          rows={3}
          placeholder="https://example.com/product-image.jpg"
          defaultValue={product?.images.join("\n")}
        />
      </label>

      <label>
        Listing status
        <select
          className="field"
          name="status"
          defaultValue={product?.status || "DRAFT"}
        >
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </select>
      </label>

      {message && (
        <p role="status" aria-live="polite" style={{ color: isError ? "#b91c1c" : "#15803d" }}>
          {message}
        </p>
      )}

      <button className="button" type="submit" disabled={pending}>
        {pending
          ? "Saving..."
          : product
            ? "Save changes"
            : "Create product"}
      </button>
    </form>
  );
}

export function DeleteProductButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteVendorProduct(productId);
      setMessage(result.message);

      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        className="button"
        disabled={pending}
        onClick={handleDelete}
      >
        {pending ? "Deleting..." : "Delete"}
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}