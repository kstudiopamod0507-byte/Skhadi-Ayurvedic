import { Instagram, MapPin, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/storeData';
import { PageRoute, ProductCategory, SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (cat: ProductCategory) => void;
}

const SHORT_DAY: Record<string, string> = {
  Sunday: 'Sun',
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
  Saturday: 'Sat',
};

function groupHoursForFooter(hours: SiteSettings['hours']) {
  const runs: { label: string; time: string; closed: boolean }[] = [];
  for (const row of hours) {
    const timeLabel = row.closed ? 'Closed' : row.time;
    const prev = runs[runs.length - 1];
    if (prev && prev.closed === row.closed && prev.time === timeLabel) {
      const startDay = prev.label.split(' – ')[0];
      prev.label = `${startDay} – ${SHORT_DAY[row.day] || row.day}`;
    } else {
      runs.push({
        label: SHORT_DAY[row.day] || row.day,
        time: timeLabel,
        closed: row.closed,
      });
    }
  }
  return runs;
}

export function Footer({
  settings,
  onNavigate,
  onSelectCategory,
}: FooterProps) {
  const groupedHours = groupHoursForFooter(settings.hours);

  return (
    <footer className="bg-[#1C1917] dark:bg-[#070605] text-[#EAE1D3] pt-16 pb-8 border-t border-[#2D2824] dark:border-[#24201B]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#2F2A25] dark:border-[#24201B]">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <h2 className="font-serif text-3xl font-semibold tracking-[0.22em] text-white">
              SKHADI
            </h2>
            <p className="text-sm text-[#C7BEB0] leading-relaxed max-w-sm">
              {STORE_INFO.category}. Craft-formulated in Pitakotte with pure botanicals, saffron, and cold-pressed herbal oils.
            </p>
            <div className="space-y-2.5 text-sm text-[#D8CEBE] pt-2">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4B06A] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4B06A] shrink-0" />
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors tabular-nums"
                >
                  {settings.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Instagram className="w-4 h-4 text-[#D4B06A] shrink-0" />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  {settings.instagramHandle}
                </a>
              </p>
            </div>
          </div>

          {/* Pages */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4B06A] font-semibold">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7BEB0]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Shop All
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="md:col-span-2 space-y-3.5">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4B06A] font-semibold">
              Rituals
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C7BEB0]">
              {(['Face', 'Hair', 'Body', 'Lips'] as ProductCategory[]).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    {cat === 'Lips' ? 'Lips' : `${cat} Care`}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Store Hours */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D4B06A] font-semibold">
              Boutique Hours
            </h3>
            <div className="text-xs text-[#C7BEB0] space-y-2">
              {groupedHours.map((entry) => (
                <div key={entry.label} className="flex justify-between gap-3">
                  <span>{entry.label}</span>
                  <span
                    className={`tabular-nums ${
                      entry.closed ? 'text-[#E5989B]' : 'text-white'
                    }`}
                  >
                    {entry.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9C9488]">
          <p>
            &copy; {new Date().getFullYear()} {STORE_INFO.name}. All rights reserved.
          </p>
          <p>
            {STORE_INFO.category}
          </p>
        </div>
      </div>
    </footer>
  );
}
