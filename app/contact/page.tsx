import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import EnquiryForm from '@/components/site/EnquiryForm';
import Reveal from '@/components/Reveal';
import { settings } from '@/lib/content';
import { school } from '@/lib/site-data';
import { seo } from '@/lib/seo';

export const metadata: Metadata = seo({
  title: 'Contact Us — Gyan Niketan School, Patna',
  description: `Contact ${settings.name}, Patna for admissions, fees and general enquiries: address at Gola Road (Danapur Cantt.), phone ${settings.phone}, email and office hours.`,
  path: '/contact',
});

export default function ContactPage() {
  const items = [
    { icon: MapPin, title: 'Address', lines: [settings.address], href: settings.mapUrl },
    { icon: Phone, title: 'Phone', lines: [settings.phone, settings.phoneAlt].filter(Boolean), href: school.phoneHref },
    { icon: Mail, title: 'Email', lines: [settings.email], href: `mailto:${settings.email}` },
    ...(settings.whatsapp ? [{ icon: MessageCircle, title: 'WhatsApp', lines: ['Chat with the school office'], href: `https://wa.me/${settings.whatsapp}` }] : []),
  ];
  return (
    <>
      <PageHero
        title="Contact Us"
        titleKey="nav.contact"
        eyebrow="Get in touch"
        intro="Questions about admissions, fees, facilities or anything else? Our team is ready to help."
        bg="bg-blue"
        shapes={[
          ['clover', 'text-yellow'],
          ['circle', 'text-pink'],
        ]}
      />
      <section className="mx-auto grid max-w-[1400px] gap-16 px-6 py-14 sm:py-20 sm:px-12 md:py-28 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <ul className="space-y-8">
            {items.map((c, i) => (
              <Reveal as="li" key={c.title} delay={i * 0.06} x={-20} y={0} className="flex gap-5">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-mist text-blue">
                    <c.icon size={22} />
                  </span>
                  <div>
                    <h2 className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink">{c.title}</h2>
                    <a
                      href={c.href}
                      {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="mt-1 block text-[1.15rem] font-medium leading-snug text-navy hover:text-blue"
                    >
                      {c.lines.join(' · ')}
                    </a>
                  </div>
              </Reveal>
            ))}
            <li className="flex gap-5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-mist text-blue">
                <Clock size={22} />
              </span>
              <div>
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink">Timings</h2>
                <dl className="mt-2 space-y-1 text-[15px] text-navy">
                  {settings.timings.map((t) => (
                    <div key={t.label} className="flex flex-wrap gap-x-3">
                      <dt className="font-semibold">{t.label}</dt>
                      <dd className="text-ink">{t.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          </ul>
          <div className="mt-12 overflow-hidden">
            <iframe
              title={`${settings.name} location`}
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3597.3964065906!2d85.0478316!3d25.6198848!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ed58e0b63b79b9%3A0x4b6157ec94db80ef!2sGyan+Niketan+School!5e0!3m2!1sen!2sin!4v1699999999999"
              width="100%"
              height="300"
              className="block border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
        <div className="bg-mist p-8 md:p-12">
          <h2 className="text-[2.2rem] font-semibold tracking-[-0.03em] text-navy sm:text-[2.8rem]">Send us a message</h2>
          <p className="mb-10 mt-3 text-[15px] text-ink">We usually reply within one working day.</p>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
