"use client";

import { useId } from "react";
import useAccessibleDialog from "./useAccessibleDialog";

interface Props {
  title: string;
  message: string;
  onClose: () => void;
}

export default function InfoModal({ title, message, onClose }: Props) {
  const titleId = useId();
  const dialogRef = useAccessibleDialog(onClose);

  return (
    <div
      className="overlay-in fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/40 px-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="modal-in w-full max-w-sm rounded-2xl border border-border bg-panel p-6 text-center shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className="font-display text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-3 text-sm text-ink-soft">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-deep"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
