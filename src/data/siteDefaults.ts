import { FaqItem, SiteContent } from '../types';
import {
  heroImg,
  jacketImg,
  trouserImg,
  hoodieImg,
  overshirtImg,
  teeImg,
  lookbookImg,
  craftImg,
  campaignMotionImg,
  atelierJhbImg,
  redTeeImg,
  trenchCoatImg,
  plaidBlazerImg,
  laceBlouseImg,
  knitCardiganImg
} from './products';

export interface AssetPreset {
  id: string;
  label: string;
  src: string;
}

export const ASSET_PRESETS: AssetPreset[] = [
  { id: 'hero', label: 'Hero Movement', src: heroImg },
  { id: 'jacket', label: 'Structured Jacket', src: jacketImg },
  { id: 'trouser', label: 'Wide Trouser', src: trouserImg },
  { id: 'hoodie', label: 'Signature Hoodie', src: hoodieImg },
  { id: 'overshirt', label: 'Utility Overshirt', src: overshirtImg },
  { id: 'tee', label: 'Signature Tee', src: teeImg },
  { id: 'lookbook', label: 'Editorial Form', src: lookbookImg },
  { id: 'craft', label: 'Textile Craft', src: craftImg },
  { id: 'campaign', label: 'Campaign Motion', src: campaignMotionImg },
  { id: 'atelier', label: 'Atelier JHB', src: atelierJhbImg },
  { id: 'red-tee', label: 'Terracotta Tee', src: redTeeImg },
  { id: 'trench', label: 'Trench Coat', src: trenchCoatImg },
  { id: 'blazer', label: 'Plaid Blazer', src: plaidBlazerImg },
  { id: 'lace', label: 'Lace Blouse', src: laceBlouseImg },
  { id: 'knit', label: 'Knit Cardigan', src: knitCardiganImg }
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-01',
    category: 'SIZING & FIT',
    question: 'HOW DO ÉLANE GARMENTS FIT, AND HOW SHOULD I SELECT MY SIZE?',
    answer:
      'ÉLANE pieces are engineered with an architectural, relaxed silhouette that allows natural fluid drape and unrestricted body movement. Outerwear and hoodies feature intentional drop shoulders and roomy cuts, while trousers sit high on the waist with generous leg sweeps. We recommend selecting your true standard size for the intended editorial drape, or sizing down one step if you prefer a closer, traditional fit. Detailed garment measurements are provided on every product dossier.'
  },
  {
    id: 'faq-02',
    category: 'ORDERS & SHIPPING',
    question: 'WHAT ARE YOUR SHIPPING TIMELINES AND GLOBAL DELIVERY DESTINATIONS?',
    answer:
      'We provide complimentary express courier delivery across South Africa on all orders above R2,500, delivered within 2–4 business days. International orders are fulfilled globally via DHL Express with carbon-neutral transit within 3–5 business days. All shipments are fully insured, tracked in real-time, and hand-packed in our signature archival garment boxes with custom garment dust bags.'
  },
  {
    id: 'faq-03',
    category: 'MATERIALS & CARE',
    question: 'WHERE ARE YOUR TEXTILES SOURCED AND HOW ARE GARMENTS CONSTRUCTED?',
    answer:
      'Every material in the collection is chosen for tactile weight, drape integrity, and ethical pedigree. Our virgin tropical wool and cashmere blends are woven in northern Italy, while our heavyweight 480gsm French terry and 280gsm organic jerseys are spun from GOTS-certified African cotton and finished in Johannesburg. Each garment is assembled in limited batches with reinforced bar-tacks, clean blind hems, and internal bound seams.'
  },
  {
    id: 'faq-04',
    category: 'MATERIALS & CARE',
    question: 'HOW DO I BEST CARE FOR MY ÉLANE SILHOUETTES FOR LIFETIME LONGEVITY?',
    answer:
      'For heavyweight cotton fleece and jerseys: wash cold inside out on a gentle wool/silk cycle (30°C maximum) using mild liquid detergent, reshape damp, and dry flat away from direct sunlight to preserve fibre density. For double-faced wool coats, blazers, and virgin wool trousers: specialist eco dry clean only, and hang on wide contoured cedar hangers to maintain shoulder architecture.'
  },
  {
    id: 'faq-05',
    category: 'ORDERS & SHIPPING',
    question: 'WHAT IS YOUR RETURN POLICY AND HOW DO EXCHANGES WORK?',
    answer:
      'We offer a 14-day return and exchange window from the date of delivery for all unworn garments in their pristine original condition with tags and archival dust bags intact. Complimentary return pickups are arranged by our concierge for domestic orders. For sizing exchanges, we dispatch the replacement piece as soon as the initial courier collection is booked.'
  },
  {
    id: 'faq-06',
    category: 'ATELIER & SERVICES',
    question: 'CAN I BOOK A PRIVATE FITTING OR ATELIER CONSULTATION IN JOHANNESBURG?',
    answer:
      'Yes. Our private studio at 44 Stanley Avenue in Johannesburg welcomes clients by private appointment from Monday to Saturday (10:00 – 18:00 SAST). Appointments include a dedicated wardrobe stylist, tactile fabric viewing, full collection trial, and complimentary in-house hem or sleeve tailored adjustments.'
  },
  {
    id: 'faq-07',
    category: 'ATELIER & SERVICES',
    question: 'DO YOU PROVIDE BESPOKE HEMMING OR CUSTOM SIZING ADJUSTMENTS?',
    answer:
      'Complimentary hem adjustments are available for all tailored trousers upon request at our Johannesburg atelier or via concierge consultation before global dispatch. Simply contact our concierge with your desired inseam measurement immediately after placing your order.'
  }
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  announcement: {
    enabled: false,
    text: 'Complimentary insured express delivery across South Africa on orders over R2,500.'
  },
  hero: {
    topLeft: 'FORM FOLLOWS MOVEMENT',
    topCenter: '',
    topRight: 'ATELIER JOHANNESBURG · CAPE TOWN',
    kicker: 'CONTEMPORARY LUXURY LABEL',
    brand: 'ÉLANE',
    headline: 'WEAR THE MOVEMENT.',
    subheadline:
      'Contemporary clothing designed around movement, form and individuality. Architecture tailored for the human body in transit.',
    primaryCta: 'EXPLORE COLLECTION',
    secondaryCta: 'DISCOVER ÉLANE',
    statusLabel: 'COLLECTION 01 IN STOCK',
    scrollLabel: ''
  },
  marquee: {
    words: [
      'FORM',
      'MOVEMENT',
      'INDIVIDUALITY',
      'STRUCTURE',
      'TEXTURE',
      'SIMPLICITY',
      'ÉLANE',
      'ELEGANCE'
    ]
  },
  newForm: {
    label: '01 · THE AESTHETIC THESIS',
    title: 'THE NEW FORM',
    subtitle: 'DESIGNED FOR MOVEMENT. DEFINED BY FORM.',
    overlayLine1: 'FORM',
    overlayLine2: 'FOLLOWS',
    overlayLine3: 'MOVEMENT',
    footnoteLeft: 'STRUCTURED SILHOUETTE',
    footnoteRight: 'OBSIDIAN COLLECTION',
    image: jacketImg
  },
  philosophy: {
    label: '02 · BRAND PHILOSOPHY',
    headline: 'WE BELIEVE CLOTHING SHOULD MOVE WITH YOU.',
    bodyPrimary:
      'ÉLANE explores the relationship between movement, structure and everyday expression. Each piece is designed with an uncompromising focus on silhouette, texture and simplicity.',
    bodySecondary:
      'We reject rigid, constraining tailoring in favour of anatomical drape. By selecting natural organic fibres with subtle tension memory, our garments accommodate your daily stride from dawn atelier sessions to late evening city transits.',
    ctaLabel: 'EXPLORE BRAND ARCHIVE & STORY',
    pillars: [
      {
        title: '01. ANATOMICAL FORM',
        description:
          'Pattern cutting engineered around natural joint articulation and fluid drape.'
      },
      {
        title: '02. TACTILE PURITY',
        description:
          'Double-faced wools, compact organic cottons, and un-dyed virgin merino fleece.'
      },
      {
        title: '03. QUIET LONGEVITY',
        description:
          'Designed to become enduring elements of your perpetual daily uniform.'
      }
    ]
  },
  campaign: {
    label: 'CAMPAIGN 01 · MOTION',
    director: 'DIRECTED BY ÉLANE STUDIOS',
    kicker: 'A CINEMATIC FASHION CAMPAIGN',
    headline: 'NOTHING STAYS STILL.',
    subheadline: 'NEITHER SHOULD YOU.',
    description:
      'Captured across the brutalist concrete structures of Johannesburg under highveld winter illumination. Form, volume, and momentum captured in pure monochrome.',
    ctaLabel: 'VIEW CAMPAIGN DOSSIER',
    metaLeft: 'CINEMATOGRAPHY: 35MM MONOCHROME',
    metaCenter: 'SOUNDSCAPE: 120BPM MINIMAL AMBIENCE',
    metaRight: 'ARCHIVE EDITION 2026',
    image: campaignMotionImg
  },
  about: {
    monographLabel: 'STUDIO MONOGRAPH · 2026',
    kicker: 'ABOUT ÉLANE',
    headline: 'ÉLANE IS A STUDY IN MOVEMENT, FORM AND INDIVIDUALITY.',
    quote: '"Clothing should never compete with the human wearing it."',
    originHeading: 'ORIGIN & INTENT',
    originPrimary:
      'Founded in Johannesburg, ÉLANE was conceived as an antidote to transient trend turnover and restrictive tailoring. We observed that contemporary life demands non-stop movement — between creative workspaces, international travel, and quiet repose.',
    originSecondary:
      'Each garment begins not with surface decoration, but with an anatomical silhouette study: how the shoulder drops, how the trousers sweep during a step, and how heavy natural fibres breathe in fluctuating temperatures.',
    image: campaignMotionImg,
    ctaHeading: 'EXPERIENCE COLLECTION 01',
    ctaSub: 'Discover the debut archive now available for acquisition worldwide.',
    ctaButton: 'ENTER SHOP ARCHIVE'
  },
  contact: {
    eyebrow: 'CORRESPONDENCE',
    headline: "LET'S TALK.",
    subtitle:
      'Direct your inquiries regarding bespoke fitting appointments, retail distribution, private orders, or editorial loans.',
    studioName: 'ÉLANE STUDIO',
    addressLine1: '44 Stanley Avenue, Braamfontein Werf',
    addressLine2: 'Johannesburg, 2092, South Africa',
    email: 'concierge@elane-atelier.com',
    phone: '+27 (0)11 482 1928',
    hours: 'MON – SAT: 10:00 – 18:00 SAST',
    hoursNote: 'BY PRIVATE APPOINTMENT'
  },
  footer: {
    eyebrow: 'CONTEMPORARY FASHION LABEL',
    tagline: 'WEAR THE MOVEMENT.',
    description:
      'Obsidian tailoring, organic textiles, and anatomical silhouettes engineered for perpetual motion.',
    newsletterTitle: 'JOIN THE ÉLANE JOURNAL',
    newsletterCopy:
      'Receive private previews of upcoming drops, lookbook dossiers, and architectural design essays directly to your correspondence inbox.',
    copyright: '© 2026 ÉLANE. ALL RIGHTS RESERVED.'
  },
  sectionVisibility: {
    marquee: true,
    newForm: true,
    philosophy: true,
    newArrivals: true,
    essentials: true,
    categories: true,
    campaign: true,
    lookbook: true,
    journal: true,
    faq: true
  }
};
