"use client";

import type { ComponentProps } from "react";
import { LoaderCircle } from "lucide-react";

type ButtonProps = ComponentProps<"button"> & {
  /** Shows a spinner, announces the button as busy and blocks repeat clicks. */
  pending?: boolean;
};

/** Pair with the .btn classes in globals.css, which links can use directly. */
export function Button({ pending = false, disabled, type = "button", children, ...props }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || pending} aria-busy={pending || undefined} {...props}>
      {pending && <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
