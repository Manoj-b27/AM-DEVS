import * as React from "react";
import { cn } from "@/lib/utils";

export interface AMDevsBrandProps {
  /** Public path to the square AM brand mark. Uses the AM monogram if it fails to load. */
  logoSrc?: string;
  /** Destination when the brand is clicked. */
  href?: string;
  /** Brand name shown beside the mark. */
  name?: string;
  /** Small descriptor shown below the brand name. */
  tagline?: string;
  /** Accessible label for the brand link. */
  ariaLabel?: string;
  /** Additional classes for positioning in the site's navigation. */
  className?: string;
  /** Use a slightly smaller lockup for compact navigation bars. */
  compact?: boolean;
}

/** AM DEVS logo lockup for the top-left navigation and other brand placements. */
export default function AMDevsBrand({
  logoSrc = "/logo.png",
  href = "#top",
  name = "AM DEVS",
  tagline = "",
  ariaLabel = "AM DEVS home",
  className,
  compact = false,
}: AMDevsBrandProps) {
  const [imageFailed, setImageFailed] = React.useState(false);
  const markSize = compact ? "h-10 w-10 rounded-[13px]" : "h-12 w-12 rounded-[16px]";

  return (
    <a
      href={href}
      aria-label={ariaLabel}
      className={cn(
        "group inline-flex w-fit min-w-0 items-center gap-3.5 no-underline",
        "text-white outline-none transition-opacity hover:opacity-90",
        "focus-visible:rounded-xl focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050b15]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative grid shrink-0 place-items-center overflow-hidden border border-sky-300/45",
          "bg-[linear-gradient(145deg,rgba(30,64,112,0.55),rgba(7,17,36,0.96))]",
          "shadow-[0_0_24px_rgba(59,130,246,0.12),inset_0_1px_0_rgba(255,255,255,0.12)]",
          "transition duration-300 group-hover:border-sky-200/75 group-hover:shadow-[0_0_28px_rgba(59,130,246,0.22)]",
          markSize,
        )}
      >
        {!imageFailed && logoSrc ? (
          <img
            src={logoSrc}
            alt=""
            draggable={false}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-contain p-1.5"
          />
        ) : (
          <span className="select-none text-[15px] font-extrabold tracking-[-0.08em] text-blue-50">
            AM
          </span>
        )}
      </span>

      <span className="flex min-w-0 flex-col justify-center gap-0.5">
        <span
          className={cn(
            "truncate font-bold leading-none tracking-[0.19em] text-slate-100",
            compact ? "text-[13px] sm:text-sm" : "text-sm sm:text-[15px]",
          )}
        >
          {name}
        </span>
        <span
          className={cn(
            "truncate pt-1 font-medium leading-none tracking-[0.24em] text-slate-400",
            compact ? "text-[8px]" : "text-[9px]",
          )}
        >
          {tagline}
        </span>
      </span>
    </a>
  );
}
