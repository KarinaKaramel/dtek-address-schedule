// Забирает график отключений с сайта ДТЕК Дніпровські електромережі
// для одного адреса и сохраняет его в site/data/schedule.json.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const URL = 'https://www.dtek-dnem.com.ua/ua/shutdowns';
const ADDRESS = { city: 'Кривий Ріг', street: 'Фукса', house: '29/А' };
const FALLBACK_GROUP = 'GPV12.1'; // черга для вул. Фукса Едуарда, 29/А (проверено 08.12.2026)
const OUT = 'site/data/schedule.json';

const result = {
  ok: false,
  checkedAt: new Date().toISOString(),
  source: URL,
  address: 'м. Кривий Ріг, вул. Фукса Едуарда, 29/А',
  group: FALLBACK_GROUP,
  groupName: 'Черга 12.1',
  status: null,
  fact: null,
  timeZones: null,
  error: null,
};

const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({
    locale: 'uk-UA',
    timezoneId: 'Europe/Kyiv',
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.DisconSchedule && window.DisconSchedule.fact, null, { timeout: 60000 });

  // 1) Текущий статус по адресу — через обычную форму на странице, как это делает человек.
  try {
    const pick = async (id, text, match) => {
      await page.click(`#${id}`);
      await page.fill(`#${id}`, '');
      await page.type(`#${id}`, text, { delay: 60 });
      const item = page.locator(`#${id}autocomplete-list > div`).filter({ hasText: match }).first();
      await item.waitFor({ timeout: 15000 });
      await item.click();
      await page.waitForTimeout(1500);
    };
    await pick('city', ADDRESS.city, /Кривий Ріг/);
    await pick('street', ADDRESS.street, /Фукса\s*Едуарда/);
    await pick('house_num', '29', /^29\/А$/);
    await page.waitForTimeout(3000);
    const info = await page.evaluate(() => {
      const box = document.querySelector('#showCurOutage');
      const text = box && box.offsetParent !== null ? box.innerText : '';
      const lines = text.split('\n').map((s) => s.trim()).filter(Boolean);
      return { lines, group: window.DisconSchedule.group || null };
    });
    if (info.group) result.group = info.group;
    if (info.lines.length) result.status = info.lines;
  } catch (e) {
    console.warn('Не удалось получить текущий статус по адресу:', e.message);
  }

  // 2) Почасовой график (встроен в страницу для всех черг).
  const data = await page.evaluate(() => {
    const ds = window.DisconSchedule;
    return { fact: ds.fact, preset: ds.preset };
  });
  const days = {};
  for (const [ts, groups] of Object.entries(data.fact.data || {})) {
    if (groups[result.group]) days[ts] = groups[result.group];
  }
  if (!Object.keys(days).length) throw new Error(`В графике нет данных для ${result.group}`);
  result.groupName = (data.preset.sch_names || {})[result.group] || result.groupName;
  result.timeZones = data.preset.time_zone || null;
  result.fact = { update: data.fact.update, today: data.fact.today, days };
  result.ok = true;
} catch (e) {
  result.error = e.message;
  console.error('Ошибка:', e.message);
} finally {
  await browser.close();
}

// Если ДТЕК не ответил — оставляем прошлый график, но помечаем ошибку.
if (!result.ok) {
  try {
    const prev = JSON.parse(await fs.readFile(OUT, 'utf8'));
    if (prev.fact) {
      result.fact = prev.fact;
      result.status = prev.status;
      result.timeZones = prev.timeZones;
      result.lastSuccessAt = prev.ok ? prev.checkedAt : prev.lastSuccessAt;
    }
  } catch {}
} else {
  result.lastSuccessAt = result.checkedAt;
}

await fs.mkdir('site/data', { recursive: true });
await fs.writeFile(OUT, JSON.stringify(result, null, 2));
console.log(JSON.stringify({ ok: result.ok, group: result.group, days: Object.keys(result.fact?.days || {}), status: result.status }, null, 1));
