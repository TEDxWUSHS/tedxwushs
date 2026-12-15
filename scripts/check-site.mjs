import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

// 静的サイトの整合性チェック（依存なし / Node標準機能のみ）
// 1. src/App.jsx の実ルートと public/sitemap.xml のURL集合が一致すること
// 2. 登壇者データの id / displayOrder の規約（重複なし・10刻み）
// 3. メインイベント用スピーカーデータのIDが speakers.js と talkVideoIds に一致すること

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => readFileSync(join(root, relativePath), 'utf8');

const failures = [];
const check = (condition, message) => {
  if (!condition) {
    failures.push(message);
  }
};
const duplicatesOf = (values) => values.filter((value, index) => values.indexOf(value) !== index);

// --- 1. ルートとsitemapの同期 ---
const appJsx = read('src/App.jsx');
const redirectPaths = new Set(
  [...appJsx.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<Navigate/g)].map((match) => match[1]),
);
const routePaths = [...appJsx.matchAll(/<Route\s+path="([^"]+)"/g)]
  .map((match) => match[1])
  .filter((path) => path !== '*' && !redirectPaths.has(path));

const sitemapXml = read('public/sitemap.xml');
const sitemapPaths = [...sitemapXml.matchAll(/<loc>https?:\/\/[^/\s<]+([^<\s]*)<\/loc>/g)]
  .map((match) => match[1] || '/');

check(
  routePaths.length === new Set(routePaths).size,
  `App.jsx に重複するルート定義があります: ${duplicatesOf(routePaths).join(', ')}`,
);
for (const path of routePaths) {
  check(sitemapPaths.includes(path), `sitemap.xml にルート ${path} がありません`);
}
for (const path of sitemapPaths) {
  check(routePaths.includes(path), `sitemap.xml の ${path} に対応するルートが App.jsx にありません`);
}

// --- 2. 登壇者データの規約 ---
const speakersJs = read('src/data/speakers.js');
const speakerIds = [...speakersJs.matchAll(/\bid:\s*'([^']+)'/g)].map((match) => match[1]);
const displayOrders = [...speakersJs.matchAll(/displayOrder:\s*(\d+)/g)].map((match) => Number(match[1]));

check(speakerIds.length > 0, 'speakers.js から登壇者 id を取得できませんでした');
check(
  speakerIds.length === new Set(speakerIds).size,
  `speakers.js に重複する id があります: ${[...new Set(duplicatesOf(speakerIds))].join(', ')}`,
);
check(
  speakerIds.length === displayOrders.length,
  `speakers.js の id 数 (${speakerIds.length}) と displayOrder 数 (${displayOrders.length}) が一致しません`,
);
check(
  displayOrders.every((order) => order % 10 === 0),
  `displayOrder は10刻みで指定してください: ${displayOrders.filter((order) => order % 10 !== 0).join(', ')}`,
);
check(
  displayOrders.length === new Set(displayOrders).size,
  `speakers.js に重複する displayOrder があります: ${[...new Set(duplicatesOf(displayOrders))].join(', ')}`,
);

// --- 3. メインイベント用スピーカーデータのID整合 ---
const mainEventJs = read('src/data/mainEventSpeakers.js');
const eventOrderBlock = mainEventJs.split('const talkVideoIds')[0];
const talkVideoIdsBlock = mainEventJs.split('const talkVideoIds')[1]?.split('export const')[0] ?? '';
const eventOrderIds = [...eventOrderBlock.matchAll(/\[\s*'([^']+)'/g)].map((match) => match[1]);
const talkVideoIds = [...talkVideoIdsBlock.matchAll(/'([\w-]+)':\s*'/g)].map((match) => match[1]);

check(eventOrderIds.length > 0, 'mainEventSpeakers.js の eventOrder を取得できませんでした');
for (const id of eventOrderIds) {
  check(speakerIds.includes(id), `mainEventSpeakers.js の eventOrder に speakers.js に存在しない id ${id} があります`);
  check(talkVideoIds.includes(id), `mainEventSpeakers.js の talkVideoIds に ${id} の動画IDがありません`);
}

if (failures.length > 0) {
  for (const failure of failures) {
    console.error(`FAIL: ${failure}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    `site checks passed: routes/sitemap=${routePaths.length}, speakers=${speakerIds.length}, main-event=${eventOrderIds.length}`,
  );
}
