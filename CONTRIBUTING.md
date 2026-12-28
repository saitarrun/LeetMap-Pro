# Contributing to LeetMap Pro

Thanks for helping improve LeetMap Pro — a free, open-source index of company-wise LeetCode and SQL interview questions, live at https://www.leetmap-pro.com.

## Ways to contribute

- **Report a data problem**: a wrong company mapping, a stale frequency, or a broken problem link. Open a bug report with the company page URL and what looks wrong.
- **Suggest a feature**: open a feature request describing the prep workflow it would help.
- **Pick up a good first issue**: see issues labeled `good first issue` / `help wanted`.
- **Star the repo** if it helps your prep — it genuinely helps other engineers find it.

## Local setup

Prerequisites: Node.js 20.9+ and Python 3.8+ (for the dataset sync).

```bash
git clone https://github.com/saitarrun/LeetMap-Pro.git
cd LeetMap-Pro
npm install
npm run sync   # fetch latest problem data into public/data
npm run dev    # http://localhost:3000
```

Before opening a PR:

```bash
npm run lint
npm run validate:data
npm run build
```

## Claiming an issue

Comment on the issue to claim it before starting, so work isn't duplicated. Start with the [roadmap](https://github.com/saitarrun/LeetMap-Pro/issues/34) or issues labeled `good first issue`. If you get stuck, comment on the issue — questions are welcome. If you can't finish, say so on the issue so someone else can pick it up.

## Pull requests

- Keep PRs small and scoped to one change; explain the why in the description.
- Do not hand-edit generated files under `public/data/` — they are produced by `scripts/sync-data.py` (`npm run sync`) and refreshed by the daily sync workflow. Fix the generator or the source mapping instead.
- Counts quoted in docs/UI use durable floors (e.g. "660+ companies", "73+ SQL companies") verified against `public/data/companies.json` and `public/data/sql-companies.json`; update them only when the data supports a higher floor.
- LeetMap Pro is an independent educational project, not affiliated with LeetCode LLC. Do not add scraped LeetCode problem statements or paywalled content.

## License

By contributing, you agree your contributions are licensed under the MIT License (see `LICENSE`).
