import React, { useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { PageView, SiteContent } from '../../types';
import { DEFAULT_SITE_CONTENT } from '../../data/siteDefaults';
import { TextField, TextAreaField, ImagePicker, ToggleRow } from './AdminField';

type PageKey =
  | 'hero'
  | 'announcement'
  | 'newForm'
  | 'philosophy'
  | 'campaign'
  | 'marquee'
  | 'about'
  | 'contact'
  | 'footer';

const PAGE_SECTIONS: { id: PageKey; label: string; previewView: PageView }[] = [
  { id: 'hero', label: 'Hero', previewView: 'home' },
  { id: 'announcement', label: 'Banner', previewView: 'home' },
  { id: 'marquee', label: 'Marquee', previewView: 'home' },
  { id: 'newForm', label: 'New Form', previewView: 'home' },
  { id: 'philosophy', label: 'Philosophy', previewView: 'home' },
  { id: 'campaign', label: 'Campaign', previewView: 'campaign' },
  { id: 'about', label: 'About', previewView: 'about' },
  { id: 'contact', label: 'Contact', previewView: 'contact' },
  { id: 'footer', label: 'Footer', previewView: 'home' }
];

interface PagesTabProps {
  content: SiteContent;
  onUpdate: (next: SiteContent, area: string, summary: string) => void;
  onPreviewView: (view: PageView) => void;
}

export const PagesTab: React.FC<PagesTabProps> = ({
  content,
  onUpdate,
  onPreviewView
}) => {
  const [activePage, setActivePage] = useState<PageKey>('hero');
  const currentMeta = PAGE_SECTIONS.find((p) => p.id === activePage) || PAGE_SECTIONS[0];

  const updateSection = <K extends keyof SiteContent>(
    key: K,
    patch: Partial<SiteContent[K]>,
    summary: string
  ) => {
    onUpdate(
      {
        ...content,
        [key]: {
          ...(content[key] as Record<string, unknown>),
          ...(patch as Record<string, unknown>)
        }
      },
      currentMeta.label,
      summary
    );
  };

  const resetSection = () => {
    onUpdate(
      {
        ...content,
        [activePage]: DEFAULT_SITE_CONTENT[activePage]
      },
      currentMeta.label,
      `Reset ${currentMeta.label} copy to defaults`
    );
  };

  return (
    <div className="space-y-6">
      {/* Section Selector Bar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#252422] pb-4">
        {PAGE_SECTIONS.map((sec) => {
          const isActive = activePage === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => setActivePage(sec.id)}
              className={`px-3.5 py-2 text-[11px] font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap border ${
                isActive
                  ? 'bg-[#F3F0E9] text-[#0B0B0A] border-[#F3F0E9] font-semibold'
                  : 'bg-[#121210] text-[#77736D] border-[#252422] hover:text-[#F3F0E9] hover:border-[#77736D]'
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Editor Panel */}
      <div className="bg-[#121210] border border-[#252422]">
        <div className="px-5 sm:px-6 py-4 border-b border-[#252422] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl uppercase tracking-wide text-[#F3F0E9]">
              {currentMeta.label} Content
            </h2>
            <p className="text-xs text-[#77736D] mt-0.5">
              Changes apply live across the site during this session.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={resetSection}
              className="px-3 py-2 border border-[#252422] hover:border-[#77736D] text-[11px] font-mono uppercase tracking-wider text-[#77736D] hover:text-[#F3F0E9] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Section</span>
            </button>
            <button
              onClick={() => onPreviewView(currentMeta.previewView)}
              className="px-3.5 py-2 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Preview</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {activePage === 'hero' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextField
                  label="Top Left Kicker"
                  value={content.hero.topLeft}
                  onChange={(v) => updateSection('hero', { topLeft: v }, 'Updated hero top left kicker')}
                />
                <TextField
                  label="Top Center Kicker"
                  value={content.hero.topCenter}
                  onChange={(v) => updateSection('hero', { topCenter: v }, 'Updated hero top center kicker')}
                />
                <TextField
                  label="Top Right Kicker"
                  value={content.hero.topRight}
                  onChange={(v) => updateSection('hero', { topRight: v }, 'Updated hero top right kicker')}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Subtitle Label"
                  value={content.hero.kicker}
                  onChange={(v) => updateSection('hero', { kicker: v }, 'Updated hero subtitle label')}
                />
                <TextField
                  label="Brand Display Wordmark"
                  value={content.hero.brand}
                  onChange={(v) => updateSection('hero', { brand: v }, 'Updated hero brand wordmark')}
                />
              </div>
              <TextField
                label="Main Headline"
                value={content.hero.headline}
                onChange={(v) => updateSection('hero', { headline: v }, 'Updated hero headline')}
              />
              <TextAreaField
                label="Supporting Description"
                rows={3}
                value={content.hero.subheadline}
                onChange={(v) => updateSection('hero', { subheadline: v }, 'Updated hero description')}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <TextField
                  label="Primary Button"
                  value={content.hero.primaryCta}
                  onChange={(v) => updateSection('hero', { primaryCta: v }, 'Updated hero primary button')}
                />
                <TextField
                  label="Secondary Button"
                  value={content.hero.secondaryCta}
                  onChange={(v) => updateSection('hero', { secondaryCta: v }, 'Updated hero secondary button')}
                />
                <TextField
                  label="Bottom Status Note"
                  value={content.hero.statusLabel}
                  onChange={(v) => updateSection('hero', { statusLabel: v }, 'Updated hero status note')}
                />
                <TextField
                  label="Scroll Prompt"
                  value={content.hero.scrollLabel}
                  onChange={(v) => updateSection('hero', { scrollLabel: v }, 'Updated hero scroll prompt')}
                />
              </div>
            </>
          )}

          {activePage === 'announcement' && (
            <div className="space-y-5 max-w-2xl">
              <ToggleRow
                label="Show Top Announcement Bar"
                description="Displays a slim announcement strip above the storefront header."
                checked={content.announcement.enabled}
                onChange={(next) =>
                  updateSection(
                    'announcement',
                    { enabled: next },
                    next ? 'Enabled announcement banner' : 'Hidden announcement banner'
                  )
                }
              />
              <TextField
                label="Banner Message"
                value={content.announcement.text}
                onChange={(v) => updateSection('announcement', { text: v }, 'Updated announcement banner text')}
                placeholder="Enter a short shipping, launch, or atelier announcement"
              />
              {content.announcement.text && (
                <div className="pt-2">
                  <p className="text-[11px] font-mono text-[#77736D] uppercase tracking-wider mb-2">
                    Live Preview
                  </p>
                  <div className="w-full bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-sans tracking-[0.16em] uppercase text-center py-2 px-4">
                    {content.announcement.text}
                  </div>
                </div>
              )}
            </div>
          )}

          {activePage === 'marquee' && (
            <div className="space-y-4 max-w-2xl">
              <TextAreaField
                label="Marquee Words (comma separated)"
                rows={3}
                value={content.marquee.words.join(', ')}
                onChange={(v) => {
                  const words = v
                    .split(',')
                    .map((w) => w.trim())
                    .filter(Boolean);
                  updateSection('marquee', { words }, 'Updated marquee words');
                }}
                helper="Separate each word with a comma. Changes update the scrolling ribbon immediately."
              />
              <div className="p-4 bg-[#0B0B0A] border border-[#252422] flex flex-wrap gap-x-4 gap-y-2 items-center">
                {content.marquee.words.map((word, idx) => (
                  <span key={`${word}-${idx}`} className="font-serif text-lg uppercase tracking-[0.18em] text-[#F3F0E9]">
                    {word}
                    {idx < content.marquee.words.length - 1 && (
                      <span className="ml-4 text-[#C9BDAA]">·</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {activePage === 'newForm' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextField
                  label="Section Label"
                  value={content.newForm.label}
                  onChange={(v) => updateSection('newForm', { label: v }, 'Updated New Form label')}
                />
                <TextField
                  label="Heading"
                  value={content.newForm.title}
                  onChange={(v) => updateSection('newForm', { title: v }, 'Updated New Form heading')}
                />
                <TextField
                  label="Right Subtitle"
                  value={content.newForm.subtitle}
                  onChange={(v) => updateSection('newForm', { subtitle: v }, 'Updated New Form subtitle')}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <TextField
                  label="Overlay Line 1"
                  value={content.newForm.overlayLine1}
                  onChange={(v) => updateSection('newForm', { overlayLine1: v }, 'Updated New Form overlay text')}
                />
                <TextField
                  label="Overlay Line 2 (Italic)"
                  value={content.newForm.overlayLine2}
                  onChange={(v) => updateSection('newForm', { overlayLine2: v }, 'Updated New Form overlay text')}
                />
                <TextField
                  label="Overlay Line 3"
                  value={content.newForm.overlayLine3}
                  onChange={(v) => updateSection('newForm', { overlayLine3: v }, 'Updated New Form overlay text')}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  label="Footnote Left"
                  value={content.newForm.footnoteLeft}
                  onChange={(v) => updateSection('newForm', { footnoteLeft: v }, 'Updated New Form footnote')}
                />
                <TextField
                  label="Footnote Right"
                  value={content.newForm.footnoteRight}
                  onChange={(v) => updateSection('newForm', { footnoteRight: v }, 'Updated New Form footnote')}
                />
              </div>
              <ImagePicker
                label="Section Image"
                value={content.newForm.image}
                onChange={(v) => updateSection('newForm', { image: v }, 'Updated New Form image')}
              />
            </>
          )}

          {activePage === 'philosophy' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Section Label"
                  value={content.philosophy.label}
                  onChange={(v) => updateSection('philosophy', { label: v }, 'Updated Philosophy label')}
                />
                <TextField
                  label="Button Label"
                  value={content.philosophy.ctaLabel}
                  onChange={(v) => updateSection('philosophy', { ctaLabel: v }, 'Updated Philosophy CTA')}
                />
              </div>
              <TextField
                label="Statement Headline"
                value={content.philosophy.headline}
                onChange={(v) => updateSection('philosophy', { headline: v }, 'Updated Philosophy headline')}
              />
              <TextAreaField
                label="Primary Paragraph"
                rows={3}
                value={content.philosophy.bodyPrimary}
                onChange={(v) => updateSection('philosophy', { bodyPrimary: v }, 'Updated Philosophy copy')}
              />
              <TextAreaField
                label="Secondary Paragraph"
                rows={3}
                value={content.philosophy.bodySecondary}
                onChange={(v) => updateSection('philosophy', { bodySecondary: v }, 'Updated Philosophy secondary copy')}
              />
              <div className="pt-3 border-t border-[#252422] space-y-4">
                <p className="text-xs font-mono uppercase tracking-wider text-[#A66A45]">
                  Design Pillars
                </p>
                {content.philosophy.pillars.map((pillar, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-3 border-b border-[#252422]/60 last:border-b-0">
                    <TextField
                      label={`Pillar ${idx + 1} Title`}
                      value={pillar.title}
                      onChange={(v) => {
                        const pillars = content.philosophy.pillars.map((p, i) =>
                          i === idx ? { ...p, title: v } : p
                        );
                        updateSection('philosophy', { pillars }, `Updated pillar ${idx + 1}`);
                      }}
                    />
                    <div className="md:col-span-2">
                      <TextField
                        label={`Pillar ${idx + 1} Description`}
                        value={pillar.description}
                        onChange={(v) => {
                          const pillars = content.philosophy.pillars.map((p, i) =>
                            i === idx ? { ...p, description: v } : p
                          );
                          updateSection('philosophy', { pillars }, `Updated pillar ${idx + 1}`);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activePage === 'campaign' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextField
                  label="Campaign Label"
                  value={content.campaign.label}
                  onChange={(v) => updateSection('campaign', { label: v }, 'Updated campaign label')}
                />
                <TextField
                  label="Director Credit"
                  value={content.campaign.director}
                  onChange={(v) => updateSection('campaign', { director: v }, 'Updated campaign credit')}
                />
                <TextField
                  label="Center Kicker"
                  value={content.campaign.kicker}
                  onChange={(v) => updateSection('campaign', { kicker: v }, 'Updated campaign kicker')}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Main Headline"
                  value={content.campaign.headline}
                  onChange={(v) => updateSection('campaign', { headline: v }, 'Updated campaign headline')}
                />
                <TextField
                  label="Italic Subheadline"
                  value={content.campaign.subheadline}
                  onChange={(v) => updateSection('campaign', { subheadline: v }, 'Updated campaign subheadline')}
                />
              </div>
              <TextAreaField
                label="Campaign Description"
                rows={3}
                value={content.campaign.description}
                onChange={(v) => updateSection('campaign', { description: v }, 'Updated campaign description')}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <TextField
                  label="Button Label"
                  value={content.campaign.ctaLabel}
                  onChange={(v) => updateSection('campaign', { ctaLabel: v }, 'Updated campaign button')}
                />
                <TextField
                  label="Meta Left"
                  value={content.campaign.metaLeft}
                  onChange={(v) => updateSection('campaign', { metaLeft: v }, 'Updated campaign metadata')}
                />
                <TextField
                  label="Meta Center"
                  value={content.campaign.metaCenter}
                  onChange={(v) => updateSection('campaign', { metaCenter: v }, 'Updated campaign metadata')}
                />
                <TextField
                  label="Meta Right"
                  value={content.campaign.metaRight}
                  onChange={(v) => updateSection('campaign', { metaRight: v }, 'Updated campaign metadata')}
                />
              </div>
              <ImagePicker
                label="Campaign Background Image"
                value={content.campaign.image}
                onChange={(v) => updateSection('campaign', { image: v }, 'Updated campaign image')}
              />
            </>
          )}

          {activePage === 'about' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Monograph Header"
                  value={content.about.monographLabel}
                  onChange={(v) => updateSection('about', { monographLabel: v }, 'Updated About header')}
                />
                <TextField
                  label="Section Kicker"
                  value={content.about.kicker}
                  onChange={(v) => updateSection('about', { kicker: v }, 'Updated About kicker')}
                />
              </div>
              <TextField
                label="Headline"
                value={content.about.headline}
                onChange={(v) => updateSection('about', { headline: v }, 'Updated About headline')}
              />
              <TextField
                label="Pull Quote"
                value={content.about.quote}
                onChange={(v) => updateSection('about', { quote: v }, 'Updated About quote')}
              />
              <TextField
                label="Story Heading"
                value={content.about.originHeading}
                onChange={(v) => updateSection('about', { originHeading: v }, 'Updated About story heading')}
              />
              <TextAreaField
                label="Story Paragraph 1"
                rows={3}
                value={content.about.originPrimary}
                onChange={(v) => updateSection('about', { originPrimary: v }, 'Updated About story')}
              />
              <TextAreaField
                label="Story Paragraph 2"
                rows={3}
                value={content.about.originSecondary}
                onChange={(v) => updateSection('about', { originSecondary: v }, 'Updated About story')}
              />
              <ImagePicker
                label="Studio Feature Image"
                value={content.about.image}
                onChange={(v) => updateSection('about', { image: v }, 'Updated About image')}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#252422]">
                <TextField
                  label="Closing CTA Heading"
                  value={content.about.ctaHeading}
                  onChange={(v) => updateSection('about', { ctaHeading: v }, 'Updated About CTA')}
                />
                <TextField
                  label="Closing CTA Subtext"
                  value={content.about.ctaSub}
                  onChange={(v) => updateSection('about', { ctaSub: v }, 'Updated About CTA')}
                />
                <TextField
                  label="Closing Button Label"
                  value={content.about.ctaButton}
                  onChange={(v) => updateSection('about', { ctaButton: v }, 'Updated About CTA button')}
                />
              </div>
            </>
          )}

          {activePage === 'contact' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Eyebrow Label"
                  value={content.contact.eyebrow}
                  onChange={(v) => updateSection('contact', { eyebrow: v }, 'Updated Contact eyebrow')}
                />
                <TextField
                  label="Headline"
                  value={content.contact.headline}
                  onChange={(v) => updateSection('contact', { headline: v }, 'Updated Contact headline')}
                />
              </div>
              <TextAreaField
                label="Subtitle"
                rows={2}
                value={content.contact.subtitle}
                onChange={(v) => updateSection('contact', { subtitle: v }, 'Updated Contact subtitle')}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <TextField
                  label="Studio Name"
                  value={content.contact.studioName}
                  onChange={(v) => updateSection('contact', { studioName: v }, 'Updated studio name')}
                />
                <TextField
                  label="Address Line 1"
                  value={content.contact.addressLine1}
                  onChange={(v) => updateSection('contact', { addressLine1: v }, 'Updated studio address')}
                />
                <TextField
                  label="Address Line 2"
                  value={content.contact.addressLine2}
                  onChange={(v) => updateSection('contact', { addressLine2: v }, 'Updated studio address')}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <TextField
                  label="Email"
                  type="email"
                  value={content.contact.email}
                  onChange={(v) => updateSection('contact', { email: v }, 'Updated contact email')}
                />
                <TextField
                  label="Phone"
                  type="tel"
                  value={content.contact.phone}
                  onChange={(v) => updateSection('contact', { phone: v }, 'Updated contact phone')}
                />
                <TextField
                  label="Hours"
                  value={content.contact.hours}
                  onChange={(v) => updateSection('contact', { hours: v }, 'Updated studio hours')}
                />
                <TextField
                  label="Hours Note"
                  value={content.contact.hoursNote}
                  onChange={(v) => updateSection('contact', { hoursNote: v }, 'Updated studio hours note')}
                />
              </div>
              <p className="text-[11px] text-[#77736D]">
                Updates to address, email, phone, and hours also reflect immediately in the site footer.
              </p>
            </>
          )}

          {activePage === 'footer' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Brand Eyebrow"
                  value={content.footer.eyebrow}
                  onChange={(v) => updateSection('footer', { eyebrow: v }, 'Updated footer eyebrow')}
                />
                <TextField
                  label="Tagline"
                  value={content.footer.tagline}
                  onChange={(v) => updateSection('footer', { tagline: v }, 'Updated footer tagline')}
                />
              </div>
              <TextAreaField
                label="Brand Summary"
                rows={2}
                value={content.footer.description}
                onChange={(v) => updateSection('footer', { description: v }, 'Updated footer description')}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Newsletter Heading"
                  value={content.footer.newsletterTitle}
                  onChange={(v) => updateSection('footer', { newsletterTitle: v }, 'Updated newsletter heading')}
                />
                <TextField
                  label="Copyright Line"
                  value={content.footer.copyright}
                  onChange={(v) => updateSection('footer', { copyright: v }, 'Updated copyright line')}
                />
              </div>
              <TextAreaField
                label="Newsletter Description"
                rows={2}
                value={content.footer.newsletterCopy}
                onChange={(v) => updateSection('footer', { newsletterCopy: v }, 'Updated newsletter copy')}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
