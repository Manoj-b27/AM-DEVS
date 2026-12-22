import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Clock3,
  Mail,
  Menu,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import TemporalLoom from "@/components/ui/temporal-loom";
import CoinPlanPicker, { type CoinPlan } from "@/components/ui/coin-plan-picker";
import { ContactCard } from "@/components/ui/contact-card";
import { FaqAccordion } from "@/components/ui/faq-chat-accordion";
import { faqItems } from "@/data/faq";
import { pricingPlans } from "@/data/pricingPlans";
import { CONTACT_EMAIL, buildWhatsAppUrl } from "@/data/contact";
import {
  ToolDock,
  ToolDockTile,
  type ToolDockItem,
} from "@/components/ui/techstack";
import { softwareProjects, softwareTools } from "@/data/softwareStack";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import AMDevsBrand from "@/components/ui/am-devs-brand";
import TeamShowcase from "@/components/ui/team-showcase";
import "@/styles/software-workbench.css";

type ContactSubmission = {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
};

export default function SoftwareWorkbench() {
  useScrollReveal();

  const initialProject =
    softwareProjects.find((project) => project.id === "business") ??
    softwareProjects[0];

  const [activeProjectId, setActiveProjectId] = useState(initialProject.id);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAllTools, setShowAllTools] = useState(true);
  const [contactSubmission, setContactSubmission] = useState<ContactSubmission | null>(null);
  const [contactChoiceOpen, setContactChoiceOpen] = useState(false);

  const activeProject =
    softwareProjects.find((project) => project.id === activeProjectId) ??
    softwareProjects[0];

  const visibleTools = useMemo(() => {
    if (showAllTools || activeProject.id === "all") return softwareTools;

    return softwareTools.filter((tool) =>
      activeProject.toolIds.includes(tool.id),
    );
  }, [activeProject, showAllTools]);

  const toolDockItems = useMemo<ToolDockItem[]>(
    () =>
      visibleTools.map((tool) => {
        const ToolIcon = tool.icon;

        return {
          label: tool.name,
          icon: (
            <ToolDockTile className={`sw-tech-icon-tile accent-${tool.accent}`}>
              <ToolIcon aria-hidden="true" size={28} strokeWidth={1.65} />
            </ToolDockTile>
          ),
        };
      }),
    [visibleTools],
  );

  function handlePlanSelect(plan: CoinPlan) {
    const subject = encodeURIComponent(`AM DEVS project enquiry — ${plan.name} plan`);
    const priceText = plan.price === null
      ? "with custom pricing"
      : `starting at ₹${plan.price.toLocaleString("en-IN")}`;
    const body = encodeURIComponent(
      `Hello AM DEVS,\n\nI am interested in the ${plan.name} package (${priceText}).\n\nProject type: \nPreferred timeline: \nA few details about my project: \n\nPlease share the next steps.\n\nThank you.`,
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }

  function selectProject(projectId: string) {
    const nextProject = softwareProjects.find(
      (project) => project.id === projectId,
    );
    if (!nextProject) return;

    setActiveProjectId(projectId);
    setShowAllTools(projectId === "all");
    setMenuOpen(false);
  }

  function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const submission: ContactSubmission = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      projectType: String(form.get("projectType") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
    };

    setContactSubmission(submission);
    setContactChoiceOpen(true);
  }

  function getContactMessage() {
    if (!contactSubmission) return "";

    return [
      "Hello AM DEVS,",
      "",
      "I would like to discuss a project.",
      "",
      `Name: ${contactSubmission.name}`,
      `Email: ${contactSubmission.email}`,
      `Phone: ${contactSubmission.phone || "Not provided"}`,
      `Project type: ${contactSubmission.projectType || "Not specified"}`,
      "",
      "Project details:",
      contactSubmission.message,
      "",
      "Please let me know the next steps.",
    ].join("\n");
  }

  function sendViaWhatsApp() {
    if (!contactSubmission) return;
    const url = buildWhatsAppUrl(getContactMessage());
    window.open(url, "_blank", "noopener,noreferrer");
    setContactChoiceOpen(false);
  }

  function sendViaEmail() {
    if (!contactSubmission) return;
    const subject = encodeURIComponent(
      `New project enquiry from ${contactSubmission.name}`,
    );
    const body = encodeURIComponent(getContactMessage());
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setContactChoiceOpen(false);
  }

  return (
    <>
      <div className="sw-world" aria-hidden="true">
        <TemporalLoom
          className="sw-temporal-loom"
          quality="auto"
          settings={{
            exposure: 0.9,
            bloomStrength: 0.16,
            bloomRadius: 0.78,
            bloomThreshold: 1.65,
            rays: 0.32,
            streak: 0.3,
            ghosts: 0.38,
            grain: 0.025,
            aberration: 0.006,
            vignette: 0.52,
            threadIntensity: 0.86,
            threadWidth: 0.92,
            sparkIntensity: 1.0,
            chaos: 0.82,
            flow: 0.82,
            spin: 0.78,
            coreIntensity: 0.88,
            hueShift: 0,
            dust: 0.62,
            embers: 0.42,
            autoCamera: true,
          }}
          intro
          zoomOnScroll={false}
          showControls={false}
        />
      </div>

      <main className="sw-site">
        <header className="sw-nav">
          <AMDevsBrand
            logoSrc="/logo.png"
            href="#home"
            name="AM DEVS"
            tagline="DIGITAL STUDIO"
            className="sw-brand"
          />

          <nav
            className={`sw-nav-links ${menuOpen ? "is-open" : ""}`}
            aria-label="Main navigation"
          >
            <a href="#work" onClick={() => setMenuOpen(false)}>Our approach</a>
            <a href="#founders" onClick={() => setMenuOpen(false)}>Founders</a>
            <a href="#stack" onClick={() => setMenuOpen(false)}>Technology</a>
            <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQs</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>

          <a className="sw-nav-cta" href="#contact">
            Start a project <ArrowUpRight size={16} />
          </a>

          <button
            className="sw-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        <section className="sw-hero" id="home">
          <div className="sw-hero-copy">
            <div className="sw-eyebrow">
              <span className="sw-eyebrow-dot" />
              INDEPENDENT DIGITAL DEVELOPMENT STUDIO
            </div>
            <h1>
              We build digital
              <br />
              experiences that <span>move.</span>
            </h1>
            <p className="sw-hero-description">
              Your vision. Our code. We create thoughtful websites and digital
              experiences that help ambitious ideas move forward.
            </p>
            <div className="sw-hero-actions">
              <a className="sw-primary-button" href="#contact">
                Let&apos;s build something <ArrowUpRight size={18} />
              </a>
              <a className="sw-text-link" href="#work">
                Explore our approach <ArrowDownRight size={17} />
              </a>
            </div>
          </div>

          <div className="sw-hero-aside" aria-label="Studio focus">
            <span className="sw-aside-index">01 / 03</span>
            <div className="sw-aside-rule" />
            <p>DESIGN WITH INTENT.</p>
            <p>DEVELOP WITH PURPOSE.</p>
            <p>BUILT FOR WHAT&apos;S NEXT.</p>
          </div>

          <a className="sw-scroll-cue" href="#work">
            <span>SCROLL TO EXPLORE</span>
            <span className="sw-scroll-line" />
          </a>
        </section>

        <section className="sw-intro-section" id="work">
          <div className="sw-section-label">
            <span>01</span>
            <span>WHAT WE DO</span>
          </div>
          <div className="sw-intro-content">
            <h2>
              Not just another website.
              <br />
              <span>A digital experience with purpose.</span>
            </h2>
            <p>
              We bring design, technology and clear thinking together to create
              useful digital products. From a first business website to an
              immersive web experience, every detail has a reason to be there.
            </p>
          </div>
          <div className="sw-capability-row">
            <div>
              <span>01</span>
              <strong>Web development</strong>
              <small>Fast, responsive and reliable</small>
            </div>
            <div>
              <span>02</span>
              <strong>Full-stack development</strong>
              <small>Clear, considered interfaces, Backend integration</small>
            </div>
            <div>
              <span>03</span>
              <strong>Interactive experiences</strong>
              <small>Motion, detail and dimension</small>
            </div>
          </div>
        </section>

        <TeamShowcase />

        <section className="sw-workbench-section" id="stack">
          <div className="sw-section-heading">
            <div>
              <div className="sw-section-label">
                <span>03</span>
                <span>THE WORKBENCH</span>
              </div>
              <h2>Choose your build.</h2>
              <p>
                Explore a project type and see the tools that can bring it to
                life.
              </p>
            </div>
            <div className="sw-workbench-note">
              <Sparkles size={17} />
              <span>A flexible stack, shaped around your goals.</span>
            </div>
          </div>

          <div className="sw-project-picker" role="tablist" aria-label="Choose a project type">
            {softwareProjects.map((project) => (
              <button
                className={`sw-project-tab ${activeProjectId === project.id ? "is-active" : ""}`}
                key={project.id}
                type="button"
                role="tab"
                aria-selected={activeProjectId === project.id}
                onClick={() => selectProject(project.id)}
              >
                <span>{project.number}</span>
                {project.label}
              </button>
            ))}
          </div>

          <div className="sw-project-summary">
            <div className="sw-project-summary-main">
              <span className="sw-project-kicker">SELECTED BUILD / {activeProject.number}</span>
              <h3>{activeProject.headline}</h3>
              <p>{activeProject.description}</p>
            </div>
            <div className="sw-project-deliverable">
              <span>PROJECT OUTCOME</span>
              <strong>{activeProject.deliverable}</strong>
            </div>
          </div>

          <div className="sw-tools-header">
            <div>
              <span className="sw-tools-kicker">THE TOOLKIT</span>
              <h3>Technology, selected with intent.</h3>
            </div>
            <div className="sw-tools-actions">
              <button
                type="button"
                className={`sw-filter-button ${showAllTools ? "is-active" : ""}`}
                onClick={() => setShowAllTools((show) => !show)}
                aria-pressed={showAllTools}
              >
                {showAllTools ? "Showing all" : "Project tools"}
              </button>
              <span className="sw-tool-count">{visibleTools.length.toString().padStart(2, "0")} TOOLS</span>
            </div>
          </div>

          <div className="sw-tech-dock-panel">
            <ToolDock
              key={`${activeProject.id}-${showAllTools ? "all" : "project"}`}
              items={toolDockItems}
              label={`Technology stack for ${activeProject.name}`}
              size={66}
              overlap={0.13}
              magnification={0.34}
              tilt
              className="sw-tech-dock"
            />
            <div className="sw-tech-dock-caption">
              <span>MOVE ACROSS THE ICONS TO EXPLORE</span>
              <span>{showAllTools ? "THE AM DEVS TOOLKIT" : `TOOLS FOR ${activeProject.name.toUpperCase()}`}</span>
            </div>
          </div>

          <div className="sw-workbench-footnote">
            <span>THE STACK IS A STARTING POINT, NOT A LIMIT.</span>
            <span>WE SELECT THE RIGHT TOOLS FOR THE PROJECT.</span>
          </div>
        </section>

        <section className="sw-pricing-section" id="pricing">
          <div className="sw-section-label">
            <span>04</span>
            <span>PROJECT PRICING</span>
          </div>
          <div className="sw-pricing-content">
            <div className="sw-pricing-copy">
              <span className="sw-contact-kicker">CLEAR STARTING POINTS</span>
              <h2>Good work.<br /><span>Clear investment.</span></h2>
              <p>
                Choose a starting package that feels close to your goals. We will
                confirm the exact scope, timeline and final quote before any work begins.
              </p>
              <div className="sw-pricing-notes">
                <div><span>01</span><div><strong>Built around your scope</strong><small>Pages, features and integrations are agreed up front.</small></div></div>
                <div><span>02</span><div><strong>Responsive by design</strong><small>Every package includes layouts for phones, tablets and desktops.</small></div></div>
                <div><span>03</span><div><strong>No surprise add-ons</strong><small>Any extra requirements are discussed before they are added.</small></div></div>
              </div>
              <p className="sw-pricing-disclaimer">
                Prices shown are indicative starting prices in INR. Final pricing depends
                on the agreed requirements. Domain, hosting and paid third-party services
                are quoted separately where needed.
              </p>
            </div>

            <CoinPlanPicker
              plans={pricingPlans}
              defaultValue="growth"
              currency="₹"
              showBilling={false}
              eyebrow="SELECT YOUR WEBSITE PACKAGE"
              footnote="Indicative project pricing · Scope and final quote confirmed before kickoff."
              className="sw-pricing-picker"
              onSelect={handlePlanSelect}
            />
          </div>
        </section>

        <section className="sw-faq-section" id="faq">
          <div className="sw-section-label">
            <span>05</span>
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <div className="sw-faq-content">
            <div className="sw-faq-heading">
              <div>
                <span className="sw-contact-kicker">BEFORE WE BEGIN</span>
                <h2>Good questions.<br /><span>Clear answers.</span></h2>
                <p>
                  A few details about working with AM DEVS. Still have a question?
                  Send us a message and we will talk it through.
                </p>
              </div>
              <a className="sw-faq-email" href={`mailto:${CONTACT_EMAIL}`}>
                Ask us directly <ArrowUpRight size={16} />
              </a>
            </div>
            <FaqAccordion
              data={faqItems}
              timestamp=""
              className="sw-faq-accordion"
              questionClassName="sw-faq-question"
              answerClassName="sw-faq-answer"
            />
          </div>
        </section>

        <section className="sw-contact-section" id="contact">
          <div className="sw-section-label">
            <span>06</span>
            <span>LET&apos;S MAKE IT REAL</span>
          </div>

          <ContactCard
            title="Let’s build something together."
            description="Share a few details about your idea. After you submit, choose whether to continue through WhatsApp or email. We aim to respond within one business day."
            className="sw-contact-card"
            formSectionClassName="sw-contact-form-wrap"
            contactInfo={[
              { icon: Mail, label: "Email", value: CONTACT_EMAIL },
              { icon: MessageCircle, label: "WhatsApp", value: "Send your enquiry directly from WhatsApp" },
              { icon: Clock3, label: "Response time", value: "Within one business day" },
            ]}
          >
            <form className="sw-contact-form" onSubmit={handleContactSubmit}>
              <div className="sw-form-field">
                <label htmlFor="contact-name">Your name</label>
                <input id="contact-name" name="name" type="text" autoComplete="name" placeholder="e.g. Alex Johnson" required minLength={2} maxLength={80} />
              </div>
              <div className="sw-form-field">
                <label htmlFor="contact-email">Email address</label>
                <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={120} />
              </div>
              <div className="sw-form-field">
                <label htmlFor="contact-phone">Phone / WhatsApp <span>(optional)</span></label>
                <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your contact number" maxLength={30} />
              </div>
              <div className="sw-form-field">
                <label htmlFor="contact-project-type">What do you need?</label>
                <select id="contact-project-type" name="projectType" defaultValue="Website development">
                  <option>Website development</option>
                  <option>E-commerce website</option>
                  <option>Portfolio website</option>
                  <option>Landing page</option>
                  <option>Full-stack development</option>
                  <option>Something else</option>
                </select>
              </div>
              <div className="sw-form-field sw-form-field-full">
                <label htmlFor="contact-message">Tell us about your project</label>
                <textarea id="contact-message" name="message" rows={4} placeholder="What are you hoping to build? Include any goals, features or timeline you have in mind." required minLength={10} maxLength={3000} />
              </div>
              <button className="sw-contact-submit" type="submit">
                Submit enquiry <ArrowUpRight size={18} />
              </button>
              <p className="sw-form-privacy">Your details are used only to prepare this enquiry. Nothing is sent until you choose WhatsApp or email.</p>
            </form>
          </ContactCard>
        </section>

        {contactChoiceOpen && contactSubmission && (
          <div
            className="sw-contact-choice-backdrop"
            role="presentation"
            onClick={() => setContactChoiceOpen(false)}
          >
            <div
              className="sw-contact-choice-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-choice-title"
              aria-describedby="contact-choice-description"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => {
                if (event.key === "Escape") setContactChoiceOpen(false);
              }}
            >
              <button
                type="button"
                className="sw-contact-choice-close"
                aria-label="Close contact options"
                onClick={() => setContactChoiceOpen(false)}
              >
                <X size={19} />
              </button>
              <span className="sw-contact-kicker">YOUR ENQUIRY IS READY</span>
              <h2 id="contact-choice-title">How would you like to send it?</h2>
              <p id="contact-choice-description">
                Your details and project message have been prepared. Choose a channel to open your message.
              </p>
              <div className="sw-contact-choice-actions">
                <button type="button" className="sw-send-option sw-send-whatsapp" onClick={sendViaWhatsApp}>
                  <MessageCircle size={21} />
                  <span><strong>Via WhatsApp</strong><small>Open WhatsApp with your message ready</small></span>
                  <ArrowUpRight size={17} />
                </button>
                <button type="button" className="sw-send-option sw-send-email" onClick={sendViaEmail}>
                  <Mail size={21} />
                  <span><strong>Via email</strong><small>Open a prefilled email to {CONTACT_EMAIL}</small></span>
                  <ArrowUpRight size={17} />
                </button>
              </div>
              <p className="sw-contact-choice-note">WhatsApp and email will open in their respective apps. Review your message and press Send there.</p>
            </div>
          </div>
        )}

        <footer className="sw-footer">
          <AMDevsBrand
  logoSrc="/logo.png"
  href="#top"
  name="AM DEVS"
  tagline="DIGITAL STUDIO"
/>
          <span>© {new Date().getFullYear()} AM DEVS. BUILT WITH INTENT.</span>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} <ArrowUpRight size={14} /></a>
        </footer>
      </main>
    </>
  );
}
