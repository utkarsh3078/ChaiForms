"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";

/** The site origin, available after mount (avoids reading `window` during render). */
export function useOrigin() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}

export function publicFormPath(formId: string) {
  return `/form/${formId}`;
}

export function CopyLinkButton({
  formId,
  variant = "outline",
  size = "sm",
  label = "Copy link",
  iconOnly = false,
}: {
  formId: string;
  variant?: "outline" | "ghost" | "default" | "secondary";
  size?: "sm" | "default" | "icon-sm";
  label?: string;
  iconOnly?: boolean;
}) {
  const origin = useOrigin();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    const url = `${origin || window.location.origin}${publicFormPath(formId)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied", { description: url });
    } catch {
      toast.error("Couldn't copy the link", {
        description: "Your browser blocked clipboard access. Select the link and copy it instead.",
      });
    }
  };

  const Icon = copied ? Check : Link2;

  return (
    <Button
      type="button"
      variant={variant}
      size={iconOnly ? "icon-sm" : size}
      onClick={copy}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
    >
      <Icon className={copied ? "animate-check text-emerald-700" : undefined} />
      {iconOnly ? null : copied ? "Copied" : label}
    </Button>
  );
}
