"use client";

import { useState } from "react";

import { Check, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.origin + window.location.pathname;

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // Dismissing the native share sheet rejects; nothing to do.
      }
      return;
    }

    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button variant="outline" size="sm" onClick={share}>
      {copied ? (
        <Check aria-hidden="true" className="size-4 text-busco" />
      ) : (
        <Share2 aria-hidden="true" className="size-4" />
      )}
      <span aria-live="polite">{copied ? "¡Link copiado!" : "Compartir"}</span>
    </Button>
  );
}
