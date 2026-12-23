import { Fragment } from 'react';

/** Render approved prose without injecting HTML. */
export function CopyText({ text }: { text: string }) {
  return text.split(/(\[[^\]\n]+\]\((?:https?:\/\/[^\s)]+|\/(?!\/)[^\s)]*|#[^\s)]+)\)|\*\*[^*\n]+\*\*|source checked [A-Z][a-z]+ \d{1,2}, \d{4})/g).map((part, index) => {
    const checked = /^source checked (.+)$/.exec(part);
    if (checked) {
      const date = new Date(`${checked[1]} UTC`);
      if (Number.isFinite(date.getTime())) return <Fragment key={index}>source checked <time dateTime={date.toISOString().slice(0, 10)}>{checked[1]}</time></Fragment>;
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2,-2)}</strong>;
    return link ? <a key={index} href={link[2]}>{link[1]}</a> : <Fragment key={index}>{part}</Fragment>;
  });
}
