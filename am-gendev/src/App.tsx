import SoftwareWorkbench from "@/sections/SoftwareWorkbench";

import HalftoneWordmarkFooter, {
  type FooterColumn,
} from "@/components/ui/halftone-wordmark-footer";
import { CONTACT_EMAIL, CONTACT_WHATSAPP_NUMBER } from "@/data/contact";

const whatsappDigits = CONTACT_WHATSAPP_NUMBER.replace(/\D/g, "");
const whatsappHref = whatsappDigits
  ? `https://wa.me/${whatsappDigits}`
  : `https://wa.me/?text=${encodeURIComponent("Hello AM DEVS, I would like to discuss a project.")}`;

const footerColumns: FooterColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "#top" },
      { label: "Pricing", href: "#pricing" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Website development", href: "#contact" },
      { label: "E-commerce", href: "#contact" },
      { label: "Full-stack development", href: "#contact" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "Email AM DEVS", href: `mailto:${CONTACT_EMAIL}` },
      { label: "WhatsApp", href: whatsappHref },
    ],
  },
];

export default function App() {
  const year = new Date().getFullYear();

  return (
    <div
      id="top"
      className="min-h-screen w-full overflow-x-clip bg-[#050b15] text-white"
    >
      <main className="w-full">
        {/* Existing hero, technology showcase and FAQ. */}
        <SoftwareWorkbench />

        {/* Responsive 3D pricing and contact sections. */}

      </main>

      {/* Interactive halftone wordmark footer. */}
      <HalftoneWordmarkFooter
        wordmark="amdevs"
        label="AM DEVS "
        meta={`© ${year} · Web design / Development / Digital experiences`}
        columns={footerColumns}
        preset="cobalt"
        palette={{
          background: "#050b15",
          ink: "#dbeafe",
          warm: "#60a5fa",
        }}
        dotGap={6}
        radius={92}
        crop={0.2}
        grain={0.24}
        interactive
        backToTop
        height="clamp(450px, 48vw, 570px)"
        className="border-t border-white/10"
      />
    </div>
  );
}
