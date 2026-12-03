'use client';

import Shape, { type ShapeName } from '@/components/Shape';
import ScrollWords, { type Token } from '@/components/fx/ScrollWords';
import { usePick } from '@/components/i18n/LangProvider';

const inline: [ShapeName, string][] = [
  ['bowtie', 'text-blue'], ['circle', 'text-pink'], ['triangle', 'text-coral'], ['steps', 'text-purple'], ['book', 'text-green'], ['arch', 'text-yellow'],
];

/** The homepage statement: words light up on scroll, with colourful shapes sprinkled between them. */
export default function IntroWords({ text, textHi }: { text: string; textHi?: string }) {
  const value = usePick()(text, textHi);
  const words = value.split(/\s+/).filter(Boolean);
  const every = Math.max(3, Math.floor(words.length / (inline.length + 1)));
  const tokens: Token[] = [];
  let s = 0;
  words.forEach((w, i) => {
    tokens.push(w);
    if ((i + 1) % every === 0 && i < words.length - 2 && s < inline.length) {
      const [name, color] = inline[s++];
      tokens.push(<Shape key={`s${i}`} name={name} className={`inline-block h-[0.82em] w-[0.82em] -translate-y-[0.06em] align-middle ${color}`} />);
    }
  });
  return (
    <ScrollWords
      key={value}
      label={value}
      tokens={tokens}
      className="max-w-[1100px] text-[1.8rem] font-normal leading-[1.4] tracking-[-0.015em] text-ink sm:text-[2.4rem] lg:text-[3rem]"
    />
  );
}
