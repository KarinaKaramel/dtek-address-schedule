# dtek-address-schedule

Страница с графиком отключений света для одного адреса.

**Сайт:** https://karinakaramel.github.io/dtek-address-schedule/

Адрес: м. Кривий Ріг, вул. Фукса Едуарда, 29/А · Черга 12.1 (GPV12.1) · ДТЕК Дніпровські електромережі.

## Откуда данные

Страница при каждом открытии и затем каждые 5 минут загружает
[`data/dnipro.json`](https://raw.githubusercontent.com/cr1ma/dnipro-outages/main/data/dnipro.json)
из открытого проекта [cr1ma/dnipro-outages](https://github.com/cr1ma/dnipro-outages). Этот проект забирает график
со страницы https://www.dtek-dnem.com.ua/ua/shutdowns и обновляет файл, как только ДТЕК меняет график.
Проект неофициальный, данные «как есть» — при сомнениях сверяйтесь с сайтом ДТЕК.

Компьютер и серверы не нужны: всё работает в браузере, сайт хостится на GitHub Pages.

Чтобы сменить адрес — поменять `GROUP` в `index.html` (номер черги можно узнать на сайте ДТЕК).
