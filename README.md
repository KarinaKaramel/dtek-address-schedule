# dtek-address-schedule

Scheduled DTEK Monitor collector for an address-based power outage dashboard.

**Сайт:** https://karinakaramel.github.io/dtek-address-schedule/

Адрес: м. Кривий Ріг, вул. Фукса Едуарда, 29/А · Черга 12.1 · ДТЕК Дніпровські електромережі.

## Как это работает

- `.github/workflows/update.yml` — GitHub Actions примерно каждые 15 минут запускает сборщик и публикует сайт на GitHub Pages. Компьютер не нужен.
- `scripts/collect.mjs` — открывает https://www.dtek-dnem.com.ua/ua/shutdowns в браузере (Playwright), вводит адрес в форму, забирает почасовой график черги и текущий статус по адресу, сохраняет `site/data/schedule.json`.
- `site/index.html` — страница: свет есть/нет сейчас, когда включат/выключат, график на сегодня и завтра.

Если ДТЕК не ответил, остаётся последний полученный график, а на странице появляется предупреждение.

Запустить обновление вручную: вкладка **Actions → Обновление графика ДТЕК → Run workflow**.
