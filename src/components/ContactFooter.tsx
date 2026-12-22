import { useState } from "react";
import { useSiteData } from "@/contexts/SiteDataContext";
import { Phone, Mail, MapPin, Linkedin, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import SectionWatermark from "@/components/SectionWatermark";
import The24mCredit from "@/components/The24mCredit";
import logo from "@/assets/logo-ragid-new.png";
import footerLogo from "@/assets/logo-ragid-new.png";

const inputClass =
  "w-full rounded-2xl bg-card border border-white/10 px-5 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50";

const ContactFooter = () => {
  const siteData = useSiteData();
  const { contact, footer, header } = siteData;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/.netlify/functions/send-contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (res.ok) {
        setStatus("success");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      {/* Contact */}
      <section id="contact" className="section-spacing relative overflow-hidden">
        <SectionWatermark text="יצירת קשר" />
        <div className="container-narrow relative z-10">
          <div className="flex flex-col md:flex-row gap-10 md:gap-16 items-stretch mt-10">
            {/* CTA text - left side */}
            <div className="hidden md:flex flex-1 items-center justify-center">
              <div className="text-right space-y-4">
                <h3 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-foreground leading-[1.3]">
                  יש לכם מתקן שחייב
                  <br />
                  לעבוד בלי הפסקה?
                </h3>
                <p className="text-xl lg:text-2xl text-primary font-semibold">דברו איתנו</p>
              </div>
            </div>

            {/* Form - right side */}
            <div className="w-full md:max-w-md">
              {status === "success" ? (
                <div className="rounded-2xl bg-primary/10 border border-primary/30 px-6 py-8 text-center text-foreground">
                  <p className="text-xl font-semibold text-primary mb-2">תודה!</p>
                  <p className="text-foreground/80">פנייתך התקבלה. נחזור אליך בהקדם.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <input
                    type="text"
                    placeholder="שם"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="email"
                    placeholder="מייל *"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                  <textarea
                    rows={4}
                    placeholder="פרטי הפניה"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={`${inputClass} resize-none`}
                  />
                  <label className="flex items-start gap-3 cursor-pointer text-sm text-foreground/70 leading-relaxed">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="mt-1 h-4 w-4 rounded border-white/20 accent-primary shrink-0"
                    />
                    <span>
                      אני מאשר/ת כי קראתי את{" "}
                      <Link to="/privacy-policy" className="text-primary underline hover:brightness-110">
                        מדיניות הפרטיות
                      </Link>{" "}
                      של החברה, מסכים/ה לעיבוד המידע בהתאם לה ומסכים/ה לקבל מהחברה מידע ועדכונים שיווקיים באמצעי תקשורת שונים.
                    </span>
                  </label>
                  {status === "error" && (
                    <p className="text-sm text-red-400">אירעה שגיאה. אנא נסה שוב.</p>
                  )}
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110 transition-all disabled:opacity-60"
                  >
                    {status === "loading" ? "שולח..." : contact.buttonText}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary py-14">
        <div className="container-narrow">
          <div className="grid md:grid-cols-2 gap-10 text-secondary-foreground">
            <div>
              <img src={footerLogo} alt="Ragid" className="h-20 mb-4" />
              <ul className="space-y-2 text-sm">
                {header.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="opacity-80 hover:opacity-100 transition-opacity">{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4">{footer.col3Title}</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2 opacity-80">
                  <Phone size={16} />
                  <a href={`tel:${footer.phone}`} className="hover:opacity-100 transition-opacity">{footer.phone}</a>
                </li>
                <li className="flex items-center gap-2 opacity-80">
                  <Mail size={16} />
                  <a href={`mailto:${footer.email}`} className="hover:opacity-100 transition-opacity">{footer.email}</a>
                </li>
                <li className="flex items-center gap-2 opacity-80">
                  <MapPin size={16} /> {footer.address}
                </li>
              </ul>
              <div className="flex gap-3 mt-5">
                <a
                  href={footer.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-secondary-foreground/20 transition-colors"
                >
                  <Linkedin size={16} />
                </a>
                <a
                  href={footer.pharmaWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 h-9 px-3 rounded-full bg-secondary-foreground/10 hover:bg-secondary-foreground/20 transition-colors text-sm"
                >
                  <Globe size={16} />
                  <span>לאתר רגיד פארמה</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom row: copyright · THE 24/M GROUP credit · privacy policy.
              From sm up a 3-column grid keeps the credit truly centred
              between the two (RTL: copyright at the right, privacy at the
              left). Below sm: three centred rows in the same order. */}
          <div className="mt-10 pt-6 border-t border-white/20 flex flex-col items-center gap-3 text-sm text-secondary-foreground/70 sm:grid sm:grid-cols-[1fr_auto_1fr]">
            <span className="sm:justify-self-start">{footer.copyright}</span>
            <The24mCredit />
            <Link to="/privacy-policy" className="hover:text-secondary-foreground transition-colors sm:justify-self-end">
              מדיניות פרטיות
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
};

export default ContactFooter;
