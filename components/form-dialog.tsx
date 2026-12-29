"use client";

import { type ReactNode, startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { ActionResult } from "@/app/actions";

export async function orOffline(result: Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await result;
  } catch {
    return { ok: false, message: "Belum tersimpan karena ada gangguan. Coba sekali lagi." };
  }
}

type FieldProps = {
  id: string;
  name: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string;
};

export function Field({
  label,
  name,
  errors,
  optional,
  children,
}: {
  label: string;
  name: string;
  errors: ActionResult["errors"];
  optional?: boolean;
  children: (props: FieldProps) => ReactNode;
}) {
  const id = `field-${name}`;
  const error = errors?.[name]?.[0];
  return (
    <div className="mb-2">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (boleh kosong)</span>}
      </label>
      {children({
        id,
        name,
        className: "input",
        "aria-invalid": Boolean(error),
        "aria-describedby": `${id}-error`,
      })}
      <p id={`${id}-error`} className="mt-1 min-h-[1lh] text-sm text-error">
        {error}
      </p>
    </div>
  );
}

// Tombol yang membuka dialog berisi form. Isi dialog baru dibuat saat dibuka.
export function FormDialog({
  trigger,
  triggerClass = "link",
  title,
  submitLabel,
  action,
  children,
}: {
  trigger: string;
  triggerClass?: string;
  title: string;
  submitLabel: string;
  action: (formData: FormData) => Promise<ActionResult>;
  children: ReactNode | ((errors: ActionResult["errors"]) => ReactNode);
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={triggerClass} onClick={() => setOpen(true)}>
        {trigger}
      </button>
      {open && (
        <DialogForm title={title} submitLabel={submitLabel} action={action} onClosed={() => setOpen(false)}>
          {children}
        </DialogForm>
      )}
    </>
  );
}

function DialogForm({
  title,
  submitLabel,
  action,
  onClosed,
  children,
}: {
  title: string;
  submitLabel: string;
  action: (formData: FormData) => Promise<ActionResult>;
  onClosed: () => void;
  children: ReactNode | ((errors: ActionResult["errors"]) => ReactNode);
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, submit, pending] = useActionState(
    async (_previous: ActionResult | null, formData: FormData) => orOffline(action(formData)),
    null,
  );

  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (state?.ok) ref.current?.close();
    else if (state) ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onClose={onClosed}>
      <h2 id="dialog-title" className="mb-4">
        {title}
      </h2>
      {/* onSubmit, bukan action, supaya isian tidak dikosongkan saat ada yang salah. */}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => submit(formData));
        }}
      >
        {typeof children === "function" ? children(state?.errors) : children}
        <p role="alert" className="mt-2 text-sm font-semibold text-error empty:hidden">
          {state?.message}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className="btn btn--primary" disabled={pending} aria-busy={pending}>
            {submitLabel}
          </button>
          <button type="button" className="btn" onClick={() => ref.current?.close()}>
            Batal
          </button>
        </div>
      </form>
    </dialog>
  );
}
