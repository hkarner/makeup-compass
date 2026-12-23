# Makeup Compass

Find your direction. A free, rule-based makeup guide for people who want help navigating the makeup aisle without relying on specific products or brands.

**[Open the current Streamlit app](https://makeup-compass.streamlit.app/)**

## What it does

- Ten main questions assess skin depth, undertone, coverage preference, eye shape, dark circles, contrast, lips, and lash characteristics.
- Conditional follow-up questions refine eye shape, under-eye placement, and eyelid discoloration.
- Seven recommendation sections cover base, undereye, brows, eyes, lashes and mascara, lips, and shopping guidance.
- The guide and an optional personalized AI context file can be downloaded as plain text.
- Makeup 101 and About & Methodology explain the terminology and approach.

The app uses deterministic Python rules rather than an AI API. It does not use a database or intentionally persist quiz responses. The current Streamlit version processes answers in its application session; don't enter sensitive personal information. Recommendations are starting points for experimentation, not prescriptions.

## Run locally

Requires Python 3.11 or a compatible version.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

On Windows, activate the environment with `.venv\Scripts\activate`.

## Test the rules

No external dependencies or services are necessary for the rule-engine tests:

```bash
python -m unittest discover -s tests -v
```

The suite exercises every combination of supported inputs for each individual rule, the assembled profile, and the downloadable AI context. These tests check application behavior and output consistency; they don't validate cosmetic advice scientifically or replace browser testing.

## Project structure

```
app.py                 Main quiz and results
welcome_page.py        Landing page
logic.py               Profile dispatcher
rules/                 Seven rule modules
makeup_101.py          Reference guide
about_page.py          Methodology
skill_page.py          Downloadable AI context
assets/                Original app artwork
tests/                 Rule-engine tests
.streamlit/config.toml Theme
```

## Deployment

The current application runs on Streamlit Community Cloud using `main` and `app.py`. A future browser-only version can be developed in parallel; this repository's existing deployment should remain available until the replacement has been reviewed.

Made with 🧡 · by hk.
