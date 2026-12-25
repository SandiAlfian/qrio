"use client";

import { ReactNode } from "react";
import { Button } from "./Button";

type Props = {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
};

export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, onConfirm, onCancel, danger }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-nb-ink/40" onClick={onCancel} />
      <div className="nb-panel relative w-full max-w-md p-6 bg-white animate-pop">
        <div className="nb-sticker mb-4">{danger ? "Konfirmasi" : "Cek dulu"}</div>
        <h2 className="font-display text-2xl font-bold mb-2">{title}</h2>
        {description && <p className="font-medium text-nb-ink/75 mb-6">{description}</p>}
        <div className="flex gap-3 justify-end">
          <Button variant="white" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
