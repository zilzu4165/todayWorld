// posts/*/post.html → _site/ 정적 블로그 빌드
// 사용법: node scripts/build-site.mjs
import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = join(ROOT, 'posts');
const OUT = join(ROOT, '_site');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function page({ title, description, body }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="description" content="${esc(description)}">
<title>${esc(title)}</title>
</head>
<body style="margin:0">
${body}
</body>
</html>`;
}

// 포스트 수집
const posts = [];
for (const e of await readdir(POSTS_DIR, { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  const m = e.name.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
  if (!m) continue;
  let html;
  try {
    html = await readFile(join(POSTS_DIR, e.name, 'post.html'), 'utf8');
  } catch {
    continue; // post.html이 아직 없는 폴더는 건너뜀
  }
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? e.name).trim();
  const body = html.replace(/<title>[\s\S]*?<\/title>\s*/i, '');
  const lede = (html.match(/<p class="lede">([\s\S]*?)<\/p>/i)?.[1] ?? '')
    .replace(/<[^>]+>/g, '')
    .trim();
  posts.push({ dir: e.name, date: m[1], title, body, lede });
}
posts.sort((a, b) => b.date.localeCompare(a.date));

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

// 개별 포스트 페이지
for (const p of posts) {
  const dir = join(OUT, 'posts', p.dir);
  await mkdir(dir, { recursive: true });
  const back = `<nav style="max-width:680px;margin:0 auto;padding:20px 20px 0"><a href="../../" style="font-size:13.5px;letter-spacing:.08em;text-decoration:none;color:inherit;opacity:.6">← 오늘의 세계</a></nav>`;
  await writeFile(join(dir, 'index.html'), page({ title: p.title, description: p.lede || p.title, body: back + '\n' + p.body }));
}

// 홈(목록) 페이지
const items = posts
  .map(
    (p) => `      <li class="item">
        <a href="posts/${p.dir}/">
          <span class="date mono">${p.date}</span>
          <span class="title">${esc(p.title)}</span>
          ${p.lede ? `<span class="lede">${esc(p.lede)}</span>` : ''}
        </a>
      </li>`
  )
  .join('\n');

const indexBody = `<style>
  :root {
    --bg: #F4F6F7; --surface: #FCFDFD; --ink: #182430; --ink-2: #4C5B69;
    --ink-3: #7C8894; --line: #DDE3E7; --accent: #A35A00;
    --shadow: 0 1px 2px rgba(24,36,48,.05), 0 8px 24px rgba(24,36,48,.06);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #10171E; --surface: #182129; --ink: #E8EDF1; --ink-2: #A5B2BD;
      --ink-3: #71808D; --line: #29343E; --accent: #E09A3E;
      --shadow: 0 1px 2px rgba(0,0,0,.3), 0 8px 24px rgba(0,0,0,.25);
    }
  }
  body {
    background: var(--bg); color: var(--ink); margin: 0; line-height: 1.7;
    font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .wrap { max-width: 680px; margin: 0 auto; padding: 64px 20px 80px; }
  .mono { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-variant-numeric: tabular-nums; }
  header h1 { font-size: 30px; font-weight: 800; letter-spacing: -0.01em; margin: 0 0 8px; }
  header h1 span { color: var(--accent); }
  header p { color: var(--ink-2); font-size: 15px; margin: 0 0 44px; }
  ul.feed { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
  .item a {
    display: block; text-decoration: none; color: inherit;
    background: var(--surface); border: 1px solid var(--line); border-radius: 12px;
    padding: 20px 22px; box-shadow: var(--shadow); transition: transform .12s ease;
  }
  .item a:hover { transform: translateY(-2px); }
  .item .date { display: block; font-size: 12.5px; letter-spacing: .08em; color: var(--ink-3); margin-bottom: 6px; }
  .item .title { display: block; font-size: 19px; font-weight: 800; letter-spacing: -0.01em; line-height: 1.45; margin-bottom: 8px; text-wrap: balance; }
  .item .lede { display: block; font-size: 14px; color: var(--ink-2); line-height: 1.65; }
  footer { margin-top: 56px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 12px; color: var(--ink-3); }
</style>
<div class="wrap">
  <header>
    <h1>오늘의 <span>세계</span></h1>
    <p>매일 하나, 세상이 시끄러운 이유를 깊게 정리합니다.</p>
  </header>
  <ul class="feed">
${items}
  </ul>
  <footer>※ 모든 글은 정보 제공 목적이며, 특정 자산에 대한 투자 권유가 아닙니다.</footer>
</div>`;

await writeFile(
  join(OUT, 'index.html'),
  page({ title: '오늘의 세계', description: '매일 하나, 세상이 시끄러운 이유를 깊게 정리하는 경제 블로그', body: indexBody })
);

console.log(`built ${posts.length} post(s) → _site/`);
