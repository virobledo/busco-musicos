"use client";

import { useState, useTransition } from "react";

import { Check, Copy, LoaderCircle, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";

import { revealContactEmail } from "../actions";

type Props = {
  postId: string;
  /** Already-encoded mail subject. */
  subject: string;
  variant: "primary" | "ofrezco";
};

export function ContactEmailButton({ postId, subject, variant }: Props) {
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  function openMail(address: string) {
    window.location.href = `mailto:${address}?subject=${subject}`;
  }

  function handleClick() {
    if (email) {
      openMail(email);
      return;
    }

    setError(null);
    startTransition(async () => {
      const result = await revealContactEmail(postId);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setEmail(result.email);
      openMail(result.email);
    });
  }

  async function copyEmail() {
    if (!email) return;
    await navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-2">
      <Button
        variant={variant}
        className="w-full"
        disabled={pending}
        onClick={handleClick}
      >
        {pending ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Mail aria-hidden="true" className="size-4" />
        )}
        Escribir un mail
      </Button>

      {email ? (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2 text-sm text-ink-soft">
          <span className="truncate">{email}</span>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={copied ? "Email copiado" : "Copiar email"}
            title={copied ? "Copiado" : "Copiar"}
            className="shrink-0 rounded-md p-1 transition-colors hover:bg-card hover:text-ink"
          >
            {copied ? (
              <Check aria-hidden="true" className="size-4 text-busco" />
            ) : (
              <Copy aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
