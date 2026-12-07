# MarketFlow — Marketing Dashboard

A marketing dashboard for a fictional coffee brand: KPIs, charts, campaigns and a content calendar. It is a concept project for my portfolio, combining my marketing work with front-end development. **All analytics are generated dummy data.**

![Screenshot](docs/desktop-01-overview.png)

**Live demo:** [https://rizkan-jpeg.github.io/marketflow/](https://rizkan-jpeg.github.io/marketflow/)

## Features

- KPI cards with sparklines and period-over-period change; 7 / 30 / 90-day range
- Charts: traffic & conversions (dual axis), traffic sources, engagement by channel
- Content calendar: month view, add / edit / delete posts, channel filters (`localStorage`)
- Campaign cards with budget progress; top-content table from published posts

| Feature | Mobile |
|---|---|
| ![desktop-02-calendar](docs/desktop-02-calendar.png) | <img src="docs/mobile-01-overview.png" width="240" alt="Mobile view"> |

## Tech stack

HTML · CSS · vanilla JavaScript · Chart.js 4 (CDN) · Google Fonts (Geist, Geist Mono). There is no framework, no build step and no backend.

## Run locally

```bash
git clone https://github.com/rizkan-jpeg/marketflow.git
cd marketflow
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works.

## Notes

- Concept / portfolio project. The brand, people and data are fictional.
- Built with the help of an AI coding assistant. I set the direction, then reviewed and tested the result.

## License

Code: MIT.
