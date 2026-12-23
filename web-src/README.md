# Browser-only preview

This draft is a static, self-contained port of Makeup Compass. The original Streamlit deployment remains on main; this is not a production switch.

## Run
Open `web/index.html` in a modern browser (no internet, server, account, or install required). The exact same file serves as a static website.

To rebuild after changing verified Python rule source or the browser UI, run from repo root:

```sh
python scripts/build_preview.py
python tests/test_browser_rules.py
python -m unittest discover -s tests -v
```

Python 3.11+ and Node.js are required for rebuilding and parity tests, but not to use the deployed app. The browser build extracts original quiz labels and help; deduplicates guidance fragments losslessly; embeds web-sized optimized derivatives of the original logo, welcome and about banners, creator mark, and seven section icons. All updates are in a separate preview branch.

The browser runs all recommendations and text downloads locally, with no API, login, database, persistent storage, third-party scripts or analytics. Native browser print can save the guide as PDF. AI context files are optional downloads, not a built-in AI service.

## Vercel
Use a separate eligible personal/non-commercial **Hobby** project only, with root directory `web`, framework preset **Other**, no build/install command, and output directory `.`. Do not connect or deploy production without approval. No functions or add-ons, no paid domains. Keep the Streamlit site operational until the replacement is approved. Preview indexing is disabled; remove the noindex directives and confirm URL metadata only during an approved production launch.

## Checks
- Browser rule lookup tested against 1,000 randomized complete Python profiles (7,000 exact section comparisons).
- JS DOM-harness checks cover ten questions, conditional follow-ups, seven results, text exports, selection-specific AI context, reference and methodology, and escaping.
- Full browser, download behavior, screen-reader/keyboard and mobile/desktop visual QA still require a real browser preview. Artwork requires visual approval. Existing cosmetic heuristics are not scientifically validated.
