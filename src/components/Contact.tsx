import { useRef, useState } from "react";
import { Mail, Phone } from "lucide-react";
import LinkedinIcon from "@/components/icons/LinkedinIcon";
import HCaptcha, { type HCaptchaHandle } from "@/components/HCaptcha";
import { trackEvent } from "@/lib/analytics";
import {
  CONTACT_EMAIL,
  HCAPTCHA_SITE_KEY,
  mailtoLink,
  sendContactMessage,
  type ContactMessage,
  type SendResult,
} from "@/lib/contactForm";

type Status = "idle" | "sending" | "sent" | "failed";

const ERROR_TEXT: Record<Exclude<SendResult, { ok: true }>["reason"], string> = {
  "rate-limited": "Too many messages were sent from here just now. Please try again in a few minutes",
  rejected: "The message service didn't accept the message",
  network: "Couldn't reach the message service (check your connection)",
};

const inputClass =
  "w-full bg-transparent border-0 border-b border-border/30 focus:border-terminal-cyan focus:ring-0 text-foreground font-mono text-sm px-0 py-2 placeholder:text-muted-foreground/30 outline-hidden";
const labelClass = "block font-mono text-[10px] text-terminal-cyan uppercase mb-2";

const Contact = () => {
  const empty: ContactMessage = { name: "", email: "", message: "" };
  const [formData, setFormData] = useState(empty);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaNeeded, setCaptchaNeeded] = useState(false);
  const [loadCaptcha, setLoadCaptcha] = useState(false);
  const [botcheck, setBotcheck] = useState(false);
  const captcha = useRef<HCaptchaHandle>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);

  const update = (field: keyof ContactMessage) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormData({ ...formData, [field]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      setLoadCaptcha(true);
      setCaptchaNeeded(true);
      return;
    }
    setStatus("sending");
    setError(null);
    const result = await sendContactMessage(formData, captchaToken, botcheck);
    // A captcha token works only once, so a retry needs a fresh check.
    setCaptchaToken("");
    captcha.current?.reset();
    // ("reason" in result) rather than result.ok: this project's tsconfig isn't strict, so
    // TypeScript doesn't narrow on the boolean.
    if ("reason" in result) {
      trackEvent("contact-form-error", { reason: result.reason });
      setStatus("failed");
      setError(ERROR_TEXT[result.reason]);
    } else {
      trackEvent("contact-form-submit");
      setStatus("sent");
      // Move focus to the confirmation so screen readers announce it.
      requestAnimationFrame(() => resultHeading.current?.focus());
    }
  };

  const reset = () => {
    setFormData(empty);
    setStatus("idle");
    setError(null);
  };

  const contactLinks = [
    {
      icon: Mail,
      label: "JOBS@EDKHOZE.COM",
      href: "mailto:jobs@edkhoze.com",
      trackAs: "email",
      iconColor: "text-primary",
      hoverBorder: "hover:border-primary/50",
      hoverArrow: "group-hover:text-primary",
    },
    {
      icon: Phone,
      label: "+61 423 632 922",
      href: "tel:+61423632922",
      trackAs: "phone",
      iconColor: "text-terminal-green",
      hoverBorder: "hover:border-terminal-green/50",
      hoverArrow: "group-hover:text-terminal-green",
    },
    {
      icon: LinkedinIcon,
      label: "LINKEDIN/EDWARDKHOZE",
      href: "https://www.linkedin.com/in/edwardkhoze/",
      trackAs: "linkedin",
      iconColor: "text-terminal-cyan",
      hoverBorder: "hover:border-terminal-cyan/50",
      hoverArrow: "group-hover:text-terminal-cyan",
    },
  ];

  return (
    <section id="contact" className="py-24 bg-background">
      <div className="max-w-[1440px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left: Contact Info */}
          <div className="max-w-xl">
            {/* Header */}
            <div className="mb-8">
              <h2 className="font-mono text-terminal-cyan text-xl tracking-tight uppercase mb-4">
                // contact.init()
              </h2>
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-terminal-green/10 border border-terminal-green/20">
                <span className="w-2 h-2 rounded-full bg-terminal-green animate-pulse" />
                <span className="font-mono text-[11px] font-bold text-terminal-green uppercase tracking-widest">
                  OPEN TO OPPORTUNITIES
                </span>
              </div>
            </div>

            {/* Contact Links */}
            <div className="space-y-6 mb-12">
              {contactLinks.map((item, index) => (
                <a
                  key={index}
                  href={item.href}
                  data-umami-event="contact-link"
                  data-umami-event-type={item.trackAs}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={`group flex items-center justify-between py-4 border-b border-border/10 ${item.hoverBorder} transition-colors`}
                >
                  <div className="flex items-center gap-4">
                    <item.icon className={`w-5 h-5 ${item.iconColor}`} />
                    <span className="text-lg text-foreground font-semibold">
                      {item.label}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-muted-foreground ${item.hoverArrow} transition-colors`}
                  >
                    &rarr;
                  </span>
                </a>
              ))}
            </div>

            {/* Working rights */}
            <div className="mt-4 inline-flex items-center gap-3 px-5 py-3 bg-surface border border-terminal-green/20 relative">
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-terminal-green" />
              <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-terminal-green" />
              <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-terminal-green" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-terminal-green" />

              {/* Australian flag – inline SVG for cross-platform consistency */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" className="w-8 h-6 shrink-0">
                <rect width="640" height="480" fill="#00008B"/>
                {/* Union Jack */}
                <g>
                  <path d="M0 0h320v240H0z" fill="#00008B"/>
                  <path d="M0 0l320 240M320 0L0 240" stroke="#fff" strokeWidth="40"/>
                  <path d="M0 0l320 240M320 0L0 240" stroke="#C8102E" strokeWidth="24" clipPath="url(#au-clip)"/>
                  <clipPath id="au-clip"><path d="M160 0H0v120zM160 240H0V120zM160 0h160v120zM160 240h160V120z"/></clipPath>
                  <path d="M0 120h320M160 0v240" stroke="#fff" strokeWidth="48"/>
                  <path d="M0 120h320M160 0v240" stroke="#C8102E" strokeWidth="28"/>
                </g>
                {/* Commonwealth Star */}
                <g fill="#fff">
                  <polygon points="160,360 168,384 192,384 172,398 180,422 160,408 140,422 148,398 128,384 152,384" />
                </g>
                {/* Southern Cross */}
                <g fill="#fff">
                  <polygon points="460,156 464,168 476,168 466,176 470,188 460,180 450,188 454,176 444,168 456,168"/>
                  <polygon points="540,228 544,240 556,240 546,248 550,260 540,252 530,260 534,248 524,240 536,240"/>
                  <polygon points="500,348 504,360 516,360 506,368 510,380 500,372 490,380 494,368 484,360 496,360"/>
                  <polygon points="420,288 424,300 436,300 426,308 430,320 420,312 410,320 414,308 404,300 416,300"/>
                  <polygon points="476,264 479,272 487,272 480,277 483,285 476,280 469,285 472,277 465,272 473,272"/>
                </g>
              </svg>
              <div>
                <span className="font-mono text-[10px] text-terminal-green uppercase tracking-widest block">AUTHORIZED</span>
                <span className="font-mono text-xs text-foreground">Full Working Rights in Australia</span>
              </div>
              <span className="font-mono text-terminal-green text-lg ml-1">✓</span>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="bg-surface border border-border/20 p-8 relative">
            {/* Window dots */}
            <div className="absolute top-4 right-4 flex gap-1">
              <div className="w-2 h-2 bg-border/30 rounded-full" />
              <div className="w-2 h-2 bg-border/30 rounded-full" />
              <div className="w-2 h-2 bg-border/30 rounded-full" />
            </div>

            {status === "sent" ? (
              <div role="status" className="font-mono space-y-6 py-4">
                <p className="text-terminal-cyan text-sm">root@edkhoze:~$ message.send()</p>
                <h3
                  ref={resultHeading}
                  tabIndex={-1}
                  className="text-terminal-green text-lg font-bold outline-hidden"
                >
                  ✓ 200 OK: message delivered
                </h3>
                <p className="text-foreground text-sm leading-relaxed">
                  Thanks{formData.name ? `, ${formData.name}` : ""}. I'll reply to{" "}
                  <span className="text-terminal-cyan break-all">{formData.email}</span> soon.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="px-6 py-3 border border-terminal-green text-terminal-green text-sm font-bold tracking-tight hover:bg-[hsl(136_71%_67%/0.1)] transition-all"
                >
                  &gt; send another
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                onFocus={() => setLoadCaptcha(true)}
                className="space-y-8"
                aria-busy={status === "sending"}
              >
                {/* Name */}
                <div>
                  <label htmlFor="contact-name" className={labelClass}>
                    // name_
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={formData.name}
                    onChange={update("name")}
                    placeholder="ENTER_NAME"
                    className={inputClass}
                  />
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="contact-email" className={labelClass}>
                    // email_
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={formData.email}
                    onChange={update("email")}
                    placeholder="USER@DOMAIN.COM"
                    className={inputClass}
                  />
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="contact-message" className={labelClass}>
                    // message_
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    maxLength={5000}
                    value={formData.message}
                    onChange={update("message")}
                    placeholder="DESCRIBE_PROJECT_OR_INQUIRY"
                    rows={4}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {/* Honeypot: hidden from people, but spam bots tend to tick it. */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={botcheck}
                  onChange={(e) => setBotcheck(e.target.checked)}
                  className="hidden"
                  tabIndex={-1}
                  aria-hidden="true"
                  autoComplete="off"
                />

                {/* Spam check */}
                <div className="min-h-[78px]">
                  <HCaptcha
                    ref={captcha}
                    siteKey={HCAPTCHA_SITE_KEY}
                    load={loadCaptcha}
                    onVerify={(token) => {
                      setCaptchaToken(token);
                      setCaptchaNeeded(false);
                    }}
                    onExpire={() => setCaptchaToken("")}
                  />
                  {captchaNeeded && (
                    <p role="alert" className="mt-2 font-mono text-[11px] text-destructive">
                      // please tick "I am human" first
                    </p>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-wait text-white font-mono text-sm font-bold py-4 tracking-widest transition-all active:scale-[0.98] flex items-center justify-center gap-4"
                >
                  {status === "sending" ? "SENDING..." : "EXECUTE_SEND"}
                </button>

                {status === "failed" && error && (
                  <div role="alert" className="font-mono text-xs space-y-2 border-l-2 border-destructive pl-4">
                    <p className="text-destructive">✗ {error}.</p>
                    <p className="text-foreground">
                      Please try again, or{" "}
                      <a href={mailtoLink(formData)} className="text-terminal-cyan underline">
                        send it from your email app
                      </a>{" "}
                      to {CONTACT_EMAIL}.
                    </p>
                  </div>
                )}

                <p className="font-mono text-[11px] text-muted-foreground">
                  // Your details are only used to reply to you.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
