// Draws the contributions card for the profile README, in the style of the other cards.
// Run: GITHUB_TOKEN=... node .github/contributions.mjs <output folder>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const out = process.argv[2];
const query = '{user(login:"srxnvseid"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{weekday contributionLevel}}}}}}';
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}` },
  body: JSON.stringify({ query }),
});
const json = await res.json();
const cal = json.data?.user?.contributionsCollection.contributionCalendar;
if (!cal) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors ?? json.message)}`);

// The fonts are already inside the hero image.
const fonts = readFileSync(new URL('../assets/hero.svg', import.meta.url), 'utf8').match(/@font-face\{.*\}/g).join('\n');
const opacity = { FIRST_QUARTILE: 0.35, SECOND_QUARTILE: 0.55, THIRD_QUARTILE: 0.78, FOURTH_QUARTILE: 1 };
const total = cal.totalContributions.toLocaleString('en-US');
const title = `${total} GitHub contributions in the last year`;

function card({ w, h, x, y, step, size, text }) {
  const days = cal.weeks.flatMap((week, i) => week.contributionDays.map((d) => {
    const o = opacity[d.contributionLevel];
    return `<rect x="${(x + i * step).toFixed(1)}" y="${(y + d.weekday * step).toFixed(1)}" width="${size}" height="${size}" rx="${size / 4}" fill="${o ? '#FF3B54' : '#1E1E22'}"${o ? ` opacity="${o}"` : ''}/>`;
  })).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<style>${fonts}
.d{font-family:D,sans-serif;font-weight:700}.b{font-family:B,sans-serif;font-weight:500}</style>
<rect width="${w}" height="${h}" rx="14" fill="#050506"/>
${text}${days}
</svg>\n`;
}

mkdirSync(out, { recursive: true });
writeFileSync(`${out}/contributions.svg`, card({ w: 840, h: 100, x: 230, y: 12, step: 11, size: 9,
  text: `<text class="d" x="30" y="50" font-size="34" fill="#F6F4F0">${total}</text><g class="b" font-size="13.5" fill="#ABA9A6"><text x="30" y="72">contributions in the last year</text></g>` }));
writeFileSync(`${out}/contributions-mobile.svg`, card({ w: 400, h: 112, x: 23, y: 52, step: 6.7, size: 5.4,
  text: `<text x="23" y="34" fill="#ABA9A6"><tspan class="d" font-size="24" fill="#F6F4F0">${total}</tspan><tspan class="b" font-size="15" dx="8">contributions in the last year</tspan></text>` }));
console.log(title);
