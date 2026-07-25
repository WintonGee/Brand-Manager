import { type ReactNode } from "react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

interface CopyButtonProps {
  text: string;
  className?: string;
  children: ReactNode;
}

export function CopyButton({ text, className, children }: CopyButtonProps) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <button type="button" className={className} onClick={() => copy(text)}>
      {copied ? "Copied" : children}
    </button>
  );
}
