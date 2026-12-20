import { renderToStaticMarkup } from 'react-dom/server';
import { softBreaks } from './Toast';

const html = (text: string) => renderToStaticMarkup(<>{softBreaks(text)}</>);
const DOMAIN = (text: string) => `<span class="inline-block max-w-full">${text}</span>`;

/** Where a toast message may break (spec 0001, "Changed in v0.8.2"). */
describe('softBreaks', () => {
  it('breaks a host name only before its last two labels, which keep their punctuation', () => {
    expect(html('automated.wavingeye.com pausiert.')).toBe(`automated.<wbr/>${DOMAIN('wavingeye.com')} pausiert.`);
    expect(html('a.b.example.com.')).toBe(`a.<wbr/>b.<wbr/>${DOMAIN('example.com.')}`);
    expect(html('chatbotview-vorschau.wavingeye.com pausiert.')).toBe(
      `chatbotview-vorschau.<wbr/>${DOMAIN('wavingeye.com')} pausiert.`,
    );
  });

  it('keeps a two label host whole', () => {
    expect(html('Gespeichert auf wavingeye.com, fertig')).toBe(`Gespeichert auf ${DOMAIN('wavingeye.com,')} fertig`);
  });

  it('breaks another long token after dots, hyphens and slashes inside it', () => {
    expect(html('Datei /srv/backups/automated-2026.tar fehlt')).toBe(
      'Datei /<wbr/>srv/<wbr/>backups/<wbr/>automated-<wbr/>2026.<wbr/>tar fehlt',
    );
  });

  it('leaves ordinary words and short tokens alone', () => {
    const sentence = 'Version 3.5 wurde z. B. für alle Webseiten übernommen.';
    expect(html(sentence)).toBe(sentence);
  });
});
