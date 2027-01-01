import React, { useState } from 'react';
import { ArrowRight, Check, MapPin, Mail, Phone, Clock } from 'lucide-react';
import { PageView, SiteContent } from '../../types';
import { DEFAULT_SITE_CONTENT } from '../../data/siteDefaults';
import { SOCIAL_CHANNELS } from '../SocialIcons';

interface FooterProps {
  onNavigate: (view: PageView) => void;
  footerContent?: SiteContent['footer'];
  contactContent?: SiteContent['contact'];
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  footerContent = DEFAULT_SITE_CONTENT.footer,
  contactContent = DEFAULT_SITE_CONTENT.contact
}) => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubscribed(true);
    setTimeout(() => {
      setEmail('');
    }, 2000);
  };

  return (
    <footer className="relative w-full bg-[#0B0B0A] text-[#F3F0E9] pt-20 pb-10 px-6 md:px-12 border-t border-[#252422] select-none">
      <div className="max-w-7xl mx-auto flex flex-col justify-between">
        {/* Top Tier: Brand Wordmark & Tagline */}
        <div className="border-b border-[#252422] pb-12 md:pb-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div>
              <span className="text-xs font-mono tracking-[0.35em] text-[#A66A45] uppercase block mb-3">
                {footerContent.eyebrow}
              </span>
              <h2 className="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] tracking-[0.08em] sm:tracking-[0.1em] font-light uppercase text-[#F3F0E9] leading-none">
                ÉLANE
              </h2>
            </div>

            <div className="lg:text-right max-w-sm">
              <p className="font-serif italic text-2xl sm:text-3xl text-[#C9BDAA]">
                {footerContent.tagline}
              </p>
              <p className="text-xs text-[#77736D] mt-2 font-sans font-light leading-relaxed">
                {footerContent.description}
              </p>
            </div>
          </div>
        </div>

        {/* Middle Tier: Atelier & Contact, Social Channels, and Newsletter */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 py-12 md:py-14 border-b border-[#252422] items-start">
          {/* Contact Details & Atelier Address */}
          <div className="md:col-span-4 space-y-4">
            <span className="text-[10px] font-mono tracking-[0.3em] text-[#A66A45] uppercase block">
              ATELIER &amp; CONTACT
            </span>

            <div className="space-y-3 text-xs font-sans">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9BDAA] shrink-0 mt-0.5" />
                <div className="space-y-0.5 leading-relaxed">
                  <p className="font-serif text-[#F3F0E9] text-sm uppercase tracking-wide">
                    {contactContent.studioName}
                  </p>
                  <p className="text-[#C9BDAA]">{contactContent.addressLine1}</p>
                  <p className="text-[#77736D]">{contactContent.addressLine2}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <Mail className="w-3.5 h-3.5 text-[#C9BDAA] shrink-0" />
                <a
                  href={`mailto:${contactContent.email}`}
                  className="text-[#C9BDAA] hover:text-[#F3F0E9] font-mono text-[11px] tracking-wide transition-colors"
                >
                  {contactContent.email}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#C9BDAA] shrink-0" />
                <a
                  href={`tel:${contactContent.phone.replace(/[^+\d]/g, '')}`}
                  className="text-[#C9BDAA] hover:text-[#F3F0E9] font-mono text-[11px] tracking-wide transition-colors"
                >
                  {contactContent.phone}
                </a>
              </div>

              <div className="flex items-start gap-2.5 pt-2 border-t border-[#252422]/60">
                <Clock className="w-3.5 h-3.5 text-[#77736D] shrink-0 mt-0.5" />
                <div className="text-[11px] text-[#77736D] leading-snug">
                  <p>{contactContent.hours}</p>
                  <p className="text-[10px] mt-0.5 text-[#C9BDAA]/70">{contactContent.hoursNote}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Social Presence */}
          <div className="md:col-span-3 space-y-4">
            <span className="text-[10px] font-mono tracking-[0.3em] text-[#77736D] uppercase block">
              SOCIAL CHANNELS
            </span>
            <ul className="space-y-3 text-xs font-sans tracking-[0.16em] uppercase">
              {SOCIAL_CHANNELS.map((ch) => (
                <li key={ch.name}>
                  <a
                    href={ch.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 text-[#C9BDAA] hover:text-[#F3F0E9] transition-colors group"
                  >
                    <span className="text-[#C9BDAA] group-hover:text-[#F3F0E9] transition-transform group-hover:scale-110">
                      {ch.renderIcon('w-4 h-4')}
                    </span>
                    <span>{ch.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Subscription */}
          <div className="md:col-span-5 space-y-4">
            <span className="text-[10px] font-mono tracking-[0.3em] text-[#A66A45] uppercase block">
              {footerContent.newsletterTitle}
            </span>
            <p className="text-xs text-[#77736D] leading-relaxed max-w-md">
              {footerContent.newsletterCopy}
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <div className="relative flex-1">
                <input
                  type="email"
                  required
                  placeholder="YOUR EMAIL ADDRESS"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#161614] border border-[#252422] px-4 py-3 text-xs tracking-wider text-[#F3F0E9] placeholder-[#77736D] focus:border-[#C9BDAA] focus:outline-none transition-colors"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[10px] font-sans tracking-[0.2em] uppercase font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                {isSubscribed ? (
                  <>
                    <span>ENROLLED</span>
                    <Check className="w-3.5 h-3.5 text-[#0B0B0A]" />
                  </>
                ) : (
                  <>
                    <span>SUBSCRIBE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Tier: Copyright & Legal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#77736D] tracking-widest gap-4">
          <span>{footerContent.copyright}</span>
          <div className="flex items-center flex-wrap justify-center gap-4 sm:gap-6">
            <span className="hover:text-[#C9BDAA] cursor-pointer">PRIVACY POLICY</span>
            <span>·</span>
            <span className="hover:text-[#C9BDAA] cursor-pointer">TERMS OF SERVICE</span>
            <span>·</span>
            <span className="hover:text-[#C9BDAA] cursor-pointer">ETHICAL SOURCING</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
