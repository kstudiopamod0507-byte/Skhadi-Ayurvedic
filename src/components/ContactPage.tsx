import { FormEvent, useState } from 'react';
import { Clock, ExternalLink, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SiteSettings } from '../types';
import {
  buildWhatsAppContactUrl,
  resolveMapEmbedUrl,
  resolveMapExternalUrl,
} from '../utils/storage';

interface ContactPageProps {
  embeddedOnHome?: boolean;
  settings: SiteSettings;
}

export function ContactPage({ embeddedOnHome = false, settings }: ContactPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const mapEmbedSrc = resolveMapEmbedUrl(settings.mapUrl, settings.address);
  const mapExternalHref = resolveMapExternalUrl(settings.mapUrl, settings.address);

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    const url = buildWhatsAppContactUrl(name, phone, message, settings.whatsappNumber);
    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmittedNotice(true);
    setName('');
    setPhone('');
    setMessage('');
    window.setTimeout(() => setSubmittedNotice(false), 3000);
  };

  return (
    <section className="py-16 sm:py-22 bg-[#FAF8F4] dark:bg-[#0C0B09]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left: Store Details + Hours + Map */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#8F6B29] dark:text-[#D4B06A] font-medium mb-2">
                Visit Our Boutique
              </p>
              {embeddedOnHome ? (
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-7">
                  Skhadi Ayurvedic — Pitakotte
                </h2>
              ) : (
                <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-7">
                  Contact &amp; Visit Us
                </h1>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-6 bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#8F6B29] dark:text-[#D4B06A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold mb-1">
                        Address
                      </p>
                      <p className="text-sm text-[#1C1917] dark:text-[#FAF8F4] leading-relaxed">
                        {settings.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-3.5 border-t border-[#F2ECE1] dark:border-[#2B2620]">
                    <Phone className="w-5 h-5 text-[#8F6B29] dark:text-[#D4B06A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold mb-1">
                        Phone &amp; WhatsApp
                      </p>
                      <a
                        href={`https://wa.me/${settings.whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-[#1C1917] dark:text-[#FAF8F4] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] transition-colors tabular-nums"
                      >
                        {settings.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-3.5 border-t border-[#F2ECE1] dark:border-[#2B2620]">
                    <Instagram className="w-5 h-5 text-[#8F6B29] dark:text-[#D4B06A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold mb-1">
                        Instagram
                      </p>
                      <a
                        href={settings.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-[#1C1917] dark:text-[#FAF8F4] hover:text-[#8F6B29] dark:hover:text-[#D4B06A] transition-colors"
                      >
                        {settings.instagramHandle}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Opening Hours Table */}
                <div className="p-6 bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl">
                  <div className="flex items-center gap-2 mb-3.5">
                    <Clock className="w-4 h-4 text-[#8F6B29] dark:text-[#D4B06A]" />
                    <h3 className="text-xs uppercase tracking-wider text-[#78716C] dark:text-[#A39A8E] font-semibold">
                      Opening Hours
                    </h3>
                  </div>
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-[#F2ECE1] dark:divide-[#2B2620]">
                      {settings.hours.map((row) => (
                        <tr key={row.day}>
                          <td className="py-1.5 text-[#1C1917] dark:text-[#FAF8F4] font-medium">
                            {row.day}
                          </td>
                          <td
                            className={`py-1.5 text-right tabular-nums ${
                              row.closed
                                ? 'text-[#9F2B2B] dark:text-[#F87171] font-medium'
                                : 'text-[#57534E] dark:text-[#B5ADA1]'
                            }`}
                          >
                            {row.closed ? 'Closed' : row.time}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Google Map Embed */}
            <div className="space-y-2.5">
              <div className="border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl overflow-hidden bg-white dark:bg-[#171512] h-72 sm:h-80">
                <iframe
                  title="Skhadi Ayurvedic Location Map"
                  src={mapEmbedSrc}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="flex justify-end">
                <a
                  href={mapExternalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8F6B29] dark:text-[#D4B06A] hover:underline underline-offset-4"
                >
                  <span>Open Location in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Contact Form -> Sends to WhatsApp */}
          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-[#171512] border border-[#EAE1D3] dark:border-[#2B2620] rounded-xl p-6 sm:p-8 sticky top-28">
              <p className="text-xs uppercase tracking-[0.22em] text-[#8F6B29] dark:text-[#D4B06A] font-medium mb-2">
                Direct Consultation
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#1C1917] dark:text-[#FAF8F4] mb-2">
                Message Us on WhatsApp
              </h2>
              <p className="text-sm text-[#57534E] dark:text-[#B5ADA1] leading-relaxed mb-6">
                Ask about skin types, bulk orders, or store pickup. Your message opens directly in WhatsApp.
              </p>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor={embeddedOnHome ? 'home-contact-name' : 'contact-name'}
                    className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id={embeddedOnHome ? 'home-contact-name' : 'contact-name'}
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nethmi Silva"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-lg text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor={embeddedOnHome ? 'home-contact-phone' : 'contact-phone'}
                    className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id={embeddedOnHome ? 'home-contact-phone' : 'contact-phone'}
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 7X XXX XXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-lg text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor={embeddedOnHome ? 'home-contact-msg' : 'contact-msg'}
                    className="block text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A39A8E] font-medium mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id={embeddedOnHome ? 'home-contact-msg' : 'contact-msg'}
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us which Ayurvedic products or skin concerns you are inquiring about..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] dark:bg-[#1D1A16] border border-[#D8CEBE] dark:border-[#342E27] rounded-lg text-[#1C1917] dark:text-[#FAF8F4] placeholder:text-[#8C847B] focus:outline-none focus:border-[#B0883E] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Message via WhatsApp</span>
                </button>

                {submittedNotice && (
                  <p className="text-xs text-[#15803D] dark:text-[#4ADE80] font-medium text-center">
                    Opening WhatsApp with your message...
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
