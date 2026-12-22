import { useState } from "react";
import type { ReactNode } from "react";
import { FaBehance, FaInstagram, FaLinkedinIn, FaTwitter } from "react-icons/fa";
import { cn } from "@/lib/utils";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  /** Place each founder portrait in public/team and use its absolute public URL. */
  image: string;
  social?: {
    twitter?: string;
    linkedin?: string;
    instagram?: string;
    behance?: string;
  };
}

/** Replace these image files with the founders' real portraits. */
export const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: "azeem",
    name: "Azeem",
    role: "FOUNDER",
    image: "/team/azeem.jpg",
  },
  {
    id: "manoj",
    name: "Manoj",
    role: "FOUNDER",
    image: "/team/manoj.jpg",
  },
];

interface TeamShowcaseProps {
  members?: TeamMember[];
  className?: string;
}

export default function TeamShowcase({
  members = DEFAULT_MEMBERS,
  className,
}: TeamShowcaseProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section
      id="founders"
      aria-labelledby="founders-title"
      className={cn(
        "relative w-full overflow-hidden border-y border-white/10 bg-[#07101e]/70 px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8 lg:py-24",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(50,105,190,0.14),transparent_42%),radial-gradient(ellipse_at_85%_85%,rgba(45,105,200,0.10),transparent_38%)]" />

      <div className="relative mx-auto w-full max-w-[1240px]">
        <div className="mb-9 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-blue-200/80 sm:text-xs">
              <span className="h-px w-8 bg-blue-300/70" />
              <span>02 / THE PEOPLE BEHIND THE WORK</span>
            </div>
            <h2
              id="founders-title"
              className="text-3xl font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-4xl md:text-5xl lg:text-6xl"
            >
              Meet the <span className="text-blue-200">founders.</span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-slate-300 sm:text-lg">
            AM DEVS is shaped by the people behind the ideas, design decisions
            and details that make every project move forward.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:gap-8">
          {members.map((member, index) => (
            <FounderCard
              key={member.id}
              member={member}
              index={index}
              active={hoveredId === member.id}
              dimmed={hoveredId !== null && hoveredId !== member.id}
              onHover={setHoveredId}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FounderCard({
  member,
  index,
  active,
  dimmed,
  onHover,
}: {
  member: TeamMember;
  index: number;
  active: boolean;
  dimmed: boolean;
  onHover: (id: string | null) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = member.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <article
      className={cn(
        "group relative min-w-0 transition-all duration-300",
        dimmed ? "opacity-60" : "opacity-100",
        active && "-translate-y-1",
      )}
      onMouseEnter={() => onHover(member.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(member.id)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onHover(null);
        }
      }}
    >
      <div className="relative aspect-[4/4.3] overflow-hidden rounded-2xl border border-white/10 bg-[#0c192b] shadow-[0_24px_70px_-42px_rgba(40,110,220,0.75)]">
        {!imageFailed ? (
          <img
            src={member.image}
            alt={`${member.name}, ${member.role.toLowerCase()} at AM DEVS`}
            loading="lazy"
            decoding="async"
            className={cn(
              "h-full w-full object-cover object-center transition duration-700 ease-out",
              active
                ? "scale-[1.035] grayscale-0 brightness-100"
                : "grayscale brightness-[0.78] group-hover:grayscale-0",
            )}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_35%,rgba(87,143,226,0.28),transparent_48%),linear-gradient(145deg,#142b49,#07101e)]">
            <div className="grid h-28 w-28 place-items-center rounded-full border border-blue-200/30 bg-blue-200/10 text-4xl font-semibold tracking-tight text-blue-100 shadow-[0_0_70px_rgba(65,130,225,0.18)] sm:h-32 sm:w-32 sm:text-5xl">
              {initials}
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030914]/95 via-[#030914]/5 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 sm:bottom-5 sm:left-5 sm:right-5">
          <div>
            <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.23em] text-blue-200/90 sm:text-[11px]">
              FOUNDING TEAM / 0{index + 1}
            </span>
            <h3 className="text-2xl font-semibold tracking-[-0.035em] text-white sm:text-3xl md:text-4xl">
              {member.name}
            </h3>
            <p className="mt-1.5 text-xs font-medium tracking-[0.2em] text-slate-300 sm:text-sm">
              {member.role}
            </p>
          </div>
          <span className="mb-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-lg text-white backdrop-blur-sm transition duration-300 group-hover:border-blue-200/60 group-hover:bg-blue-200/20">
            ↗
          </span>
        </div>
      </div>

      {member.social && (
        <div className="mt-3 flex items-center gap-2">
          {member.social.linkedin && (
            <SocialLink href={member.social.linkedin} label={`${member.name} on LinkedIn`}>
              <FaLinkedinIn aria-hidden="true" />
            </SocialLink>
          )}
          {member.social.twitter && (
            <SocialLink href={member.social.twitter} label={`${member.name} on X or Twitter`}>
              <FaTwitter aria-hidden="true" />
            </SocialLink>
          )}
          {member.social.instagram && (
            <SocialLink href={member.social.instagram} label={`${member.name} on Instagram`}>
              <FaInstagram aria-hidden="true" />
            </SocialLink>
          )}
          {member.social.behance && (
            <SocialLink href={member.social.behance} label={`${member.name} on Behance`}>
              <FaBehance aria-hidden="true" />
            </SocialLink>
          )}
        </div>
      )}
    </article>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:border-blue-200/40 hover:bg-blue-200/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
    >
      {children}
    </a>
  );
}
