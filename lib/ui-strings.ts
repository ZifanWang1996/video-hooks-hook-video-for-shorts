// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}

export const clipLibraryStrings = {
  title: 'Find an opening clip', search: 'Search clips', placeholder: 'Try fern or motion',
  action: 'Action', all: 'All actions', reveal: 'Reveal', impact: 'Impact', motion: 'Motion', find: 'Find clips',
  empty: 'No matching clips', clear: 'Clear filters', related: 'Related clips',
  original: 'Original framing', crop: 'Vertical crop', loading: 'Loading preview…',
  error: 'The preview could not play.', retry: 'Retry preview', format: 'Format', duration: 'Duration',
  dimensions: 'Dimensions', size: 'File size', bytes: 'bytes', cut: 'Suggested cut', source: 'Source and license',
  play: 'Play both previews', pause: 'Pause both previews', download: 'Download 9:16 MP4',
  copy: 'Copy clip link', started: 'Download requested.', copied: 'Clip link copied.',
  copyError: 'Could not copy the link. You can copy it from the address bar.',
} as const;

export const chromeStrings = { skip: 'Skip to content', menu: 'Menu', nav: 'Main navigation', credit: 'Built with ShipSite' };

export const contactStrings = {
  email: 'Reply email', message: 'What happened?', warning: 'Do not include card numbers or passwords.', send: 'Send message', pending: 'Sending…', success: 'Message received.', failure: 'We couldn’t save your message. Please try again.', rate: 'Too many messages. Please wait an hour before trying again.', library: 'Browse the clip library',
} as const;

export const innerStrings = {
  library: 'Browse the clip library', contents: 'On this page',
  fern: 'Fern fronds unfurling in a vertical crop', aurora: 'Aurora over Salzdahlum in a vertical crop',
};

export const pricingStrings = {status:'Coming soon', hold:'Themed packs are not yet available. Free clips are ready to download.', monthly:'Monthly', yearly:'Yearly', billing:'Billing period', recommended:'Recommended', faq:'Frequently asked questions', checked:'Last checked', packs:'2 packs per month, 3 clips per pack, with cut points and source notes.', plus:'6 packs per month, 3 clips per pack, including expanded themes with alternate cuts.', reset:'Allowances reset monthly and do not roll over. Downloading a previously claimed pack again does not use another allowance.'};
