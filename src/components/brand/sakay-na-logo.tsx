import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

export function SakayNaLogo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)} aria-label="Sakay Na home">
      <Image src="/brand/sakay-na-icon.png" alt="" width={44} height={44} className="size-9 object-contain" priority />
      <span className="text-[1.08rem] font-black italic tracking-[-0.07em] text-[#356453]">Sakay<span className="text-[#0b7959]">Na</span></span>
    </Link>
  );
}
