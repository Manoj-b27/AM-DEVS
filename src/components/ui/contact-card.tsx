import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowUpRight, Clock3, Mail, MessageCircle, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONTACT_EMAIL, CONTACT_RESPONSE_TIME, CONTACT_WHATSAPP_NUMBER } from "@/data/contact";

export type ContactInfoProps = React.ComponentProps<"div"> & {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
};

export type ContactCardProps = React.ComponentProps<"div"> & {
  title?: string;
  description?: string;
  contactInfo?: ContactInfoProps[];
  formSectionClassName?: string;
};

export function ContactCard({
  title = "Let’s build something together.",
  description = "Share a few details about your idea. After you submit, choose whether to continue through WhatsApp or email. We aim to respond within one business day.",
  contactInfo,
  className,
  formSectionClassName,
  children,
  ...props
}: ContactCardProps) {
  return (
    <section
      className={cn(
        "am-contact-card relative grid w-full grid-cols-1 overflow-visible rounded-[24px] border border-slate-700/80 bg-[#080f1d] text-slate-100 shadow-[0_32px_100px_-42px_rgba(0,0,0,.9)] md:rounded-[30px] lg:grid-cols-[minmax(0,1.8fr)_minmax(360px,1fr)]",
        className,
      )}
      {...props}
    >
      <Plus className="pointer-events-none absolute -left-3 -top-3 z-20 h-6 w-6 text-blue-300" aria-hidden />
      <Plus className="pointer-events-none absolute -right-3 -top-3 z-20 h-6 w-6 text-blue-300" aria-hidden />
      <Plus className="pointer-events-none absolute -bottom-3 -left-3 z-20 h-6 w-6 text-blue-300" aria-hidden />
      <Plus className="pointer-events-none absolute -bottom-3 -right-3 z-20 h-6 w-6 text-blue-300" aria-hidden />

      <div className="flex min-w-0 flex-col justify-between p-6 sm:p-8 lg:p-9 xl:p-11">
        <div>
          <h2 className="max-w-4xl text-[clamp(2.2rem,5.2vw,4.4rem)] font-semibold leading-[1.03] tracking-[-.055em] text-white">
            {title}
          </h2>
          <p className="mt-4 max-w-4xl text-[17px] leading-[1.65] text-slate-300 sm:mt-5 sm:text-[19px] lg:text-[20px]">
            {description}
          </p>
        </div>

        {contactInfo && contactInfo.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 xl:grid-cols-3 xl:gap-4">
            {contactInfo.map((info, index) => (
              <ContactInfo key={`${info.label}-${index}`} {...info} />
            ))}
          </div>
        )}
      </div>

      <div className={cn(
        "min-w-0 border-t border-slate-700/80 bg-[#0d1729]/75 p-5 sm:p-7 md:p-8 lg:border-l lg:border-t-0 lg:p-7 xl:p-8",
        formSectionClassName,
      )}>
        {children}
      </div>
    </section>
  );
}

export function ContactInfo({
  icon: Icon,
  label,
  value,
  href,
  className,
  ...props
}: ContactInfoProps) {
  const content = (
    <>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-slate-600/60 bg-slate-800/70 text-blue-200 sm:h-[52px] sm:w-[52px]">
        <Icon className="h-6 w-6" strokeWidth={1.8} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[16px] font-bold text-slate-200 sm:text-[17px]">{label}</span>
        <span className="mt-1 block break-words text-[15px] leading-relaxed text-slate-300 sm:text-[16px]">{value}</span>
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={cn("flex min-w-0 items-center gap-3 rounded-2xl py-2 transition-colors hover:bg-white/[.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300", className)}>
        {content}
      </a>
    );
  }

  return <div className={cn("flex min-w-0 items-center gap-3 rounded-2xl py-2", className)} {...props}>{content}</div>;
}

export interface ContactEnquiryFormProps {
  selectedPlan?: string | null;
  recipientEmail?: string;
  whatsappNumber?: string;
  className?: string;
}

type EnquiryDraft = {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
};

const initialDraft = (selectedPlan?: string | null): EnquiryDraft => ({
  name: "",
  email: "",
  phone: "",
  projectType: selectedPlan ? `Website development — ${selectedPlan} plan` : "Website development",
  message: "",
});

export function ContactEnquiryForm({
  selectedPlan,
  recipientEmail = CONTACT_EMAIL,
  whatsappNumber = CONTACT_WHATSAPP_NUMBER,
  className,
}: ContactEnquiryFormProps) {
  const [draft, setDraft] = React.useState<EnquiryDraft>(() => initialDraft(selectedPlan));
  const [chooseChannel, setChooseChannel] = React.useState(false);
  const [notice, setNotice] = React.useState("");

  React.useEffect(() => {
    if (selectedPlan) {
      setDraft((current) => ({
        ...current,
        projectType: `Website development — ${selectedPlan} plan`,
      }));
    }
  }, [selectedPlan]);

  const update = (field: keyof EnquiryDraft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setNotice("");
  };

  const enquiryMessage = [
    "New website enquiry — AM DEVS",
    "",
    `Name: ${draft.name}`,
    `Email: ${draft.email}`,
    `Phone / WhatsApp: ${draft.phone.trim() || "Not provided"}`,
    `What they need: ${draft.projectType}`,
    "",
    "Project details:",
    draft.message,
  ].join("\n");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChooseChannel(true);
    setNotice("Your enquiry is ready. Choose WhatsApp or email to continue.");
  };

  const continueViaWhatsApp = () => {
    const digits = whatsappNumber.replace(/\D/g, "");
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(enquiryMessage)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setNotice("WhatsApp opened with your enquiry. Review it and press Send in WhatsApp.");
  };

  const continueViaEmail = () => {
    const subject = `Website enquiry from ${draft.name} — AM DEVS`;
    const url = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(enquiryMessage)}`;
    window.location.href = url;
    setNotice("Your email app is opening with the enquiry prepared. Review it and press Send.");
  };

  const inputClass = "min-h-[54px] w-full rounded-xl border border-slate-700 bg-[#050d19] px-4 text-[16px] text-white outline-none placeholder:text-slate-500 transition focus:border-blue-300 focus:ring-2 focus:ring-blue-300/15 sm:min-h-[58px] sm:text-[16px]";
  const labelClass = "mb-2 block text-[14px] font-bold text-slate-200 sm:text-[15px]";

  return (
    <form onSubmit={handleSubmit} className={cn("w-full space-y-5", className)}>
      {!chooseChannel ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="am-contact-name" className={labelClass}>Your name</label>
              <input id="am-contact-name" name="name" autoComplete="name" required maxLength={100}
                value={draft.name} onChange={(event) => update("name", event.target.value)}
                placeholder="e.g. Alex Johnson" className={inputClass} />
            </div>
            <div>
              <label htmlFor="am-contact-email" className={labelClass}>Email address</label>
              <input id="am-contact-email" name="email" type="email" autoComplete="email" required maxLength={160}
                value={draft.email} onChange={(event) => update("email", event.target.value)}
                placeholder="you@example.com" className={inputClass} />
            </div>
            <div>
              <label htmlFor="am-contact-phone" className={labelClass}>Phone / WhatsApp <span className="font-normal text-slate-400">(optional)</span></label>
              <input id="am-contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={30}
                value={draft.phone} onChange={(event) => update("phone", event.target.value)}
                placeholder="Your contact number" className={inputClass} />
            </div>
            <div>
              <label htmlFor="am-contact-type" className={labelClass}>What do you need?</label>
              <select id="am-contact-type" name="projectType" value={draft.projectType}
                onChange={(event) => update("projectType", event.target.value)} className={cn(inputClass, "appearance-auto")}>
                <option>Website development</option>
                <option>Website development — Starter plan</option>
                <option>Website development — Growth plan</option>
                <option>Website development — Signature plan</option>
                <option>E-commerce website</option>
                <option>Portfolio website</option>
                <option>Full-stack development</option>
                <option>Other / not sure yet</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="am-contact-message" className={labelClass}>Tell us about your project</label>
            <textarea id="am-contact-message" name="message" required minLength={10} maxLength={3000}
              value={draft.message} onChange={(event) => update("message", event.target.value)}
              placeholder="What are you hoping to build? Include any goals, features or timeline you have in mind."
              className="min-h-[150px] w-full resize-y rounded-xl border border-slate-700 bg-[#050d19] px-4 py-4 text-[16px] leading-relaxed text-white outline-none placeholder:text-slate-500 transition focus:border-blue-300 focus:ring-2 focus:ring-blue-300/15 sm:min-h-[170px]" />
          </div>

          <button type="submit" className="flex min-h-[58px] w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#e6f0ff] to-[#9fc2ff] px-5 text-[17px] font-extrabold text-[#07101f] shadow-[0_14px_32px_-18px_rgba(135,180,255,.9)] transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1729] sm:min-h-[62px] sm:text-[18px]">
            Submit enquiry <ArrowUpRight size={21} />
          </button>
          <p className="text-[13px] leading-relaxed text-slate-400 sm:text-[14px]">
            Your details are used only to prepare this enquiry. Nothing is sent until you choose WhatsApp or email.
          </p>
        </>
      ) : (
        <div className="rounded-2xl border border-blue-200/20 bg-[#071326] p-5 sm:p-6">
          <div className="mb-5">
            <p className="text-[13px] font-bold uppercase tracking-[.12em] text-blue-200">One last step</p>
            <h3 className="mt-2 text-[25px] font-bold leading-tight text-white sm:text-[30px]">Choose how to send your enquiry</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-300 sm:text-[16px]">Your details are ready. Select the app you would like to use.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button type="button" onClick={continueViaWhatsApp}
              className="flex min-h-[64px] items-center justify-center gap-3 rounded-xl border border-emerald-300/30 bg-emerald-400/10 px-4 text-[16px] font-bold text-emerald-100 transition hover:bg-emerald-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
              <MessageCircle size={22} /> Continue via WhatsApp
            </button>
            <button type="button" onClick={continueViaEmail}
              className="flex min-h-[64px] items-center justify-center gap-3 rounded-xl border border-blue-200/30 bg-blue-300/10 px-4 text-[16px] font-bold text-blue-100 transition hover:bg-blue-300/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200">
              <Mail size={22} /> Continue via email
            </button>
          </div>

          <button type="button" onClick={() => { setChooseChannel(false); setNotice(""); }}
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 text-[14px] font-semibold text-slate-300 transition hover:text-white">
            <ArrowLeft size={17} /> Edit enquiry details
          </button>
          {notice && <p aria-live="polite" className="mt-3 rounded-lg bg-slate-800/70 p-3 text-[13px] leading-relaxed text-slate-300">{notice}</p>}
        </div>
      )}

      {notice && !chooseChannel && (
        <p aria-live="polite" className="text-[13px] leading-relaxed text-slate-300">{notice}</p>
      )}
    </form>
  );
}

export function DefaultContactInfo() {
  const phoneNumber = CONTACT_WHATSAPP_NUMBER.replace(/\D/g, "");
  return [
    { icon: Mail, label: "Email", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    { icon: MessageCircle, label: "WhatsApp", value: "Send your enquiry directly from WhatsApp", href: phoneNumber ? `https://wa.me/${phoneNumber}` : "https://wa.me/" },
    { icon: Clock3, label: "Response time", value: CONTACT_RESPONSE_TIME },
  ] satisfies ContactInfoProps[];
}
