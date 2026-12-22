"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ redirectTo: "/login" })}
      className="button"
      aria-label="Log out"
    >
      <LogOut size={16} />
      Log out
    </button>
  );
}