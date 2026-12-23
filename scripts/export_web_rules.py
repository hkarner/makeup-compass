"""Export the existing rule engine to compact, deterministic browser-readable data.

Run from repository root: python scripts/export_web_rules.py /tmp/makeup-rules.json
This is migration groundwork, not the web app. The Python engine remains authoritative.
"""
import argparse
import itertools
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from logic import build_profile

OPTIONS = {
    "depth": [1, 2, 3, 4, 5],
    "undertone": ["warm", "neutral-warm", "neutral", "neutral-cool", "cool"],
    "coverage": ["none", "skin-like", "light", "medium", "full"],
    "eye_shape": ["deep-set", "hooded", "almond", "monolid", "downturned", "protruding"],
    "dark_circles": ["none", "mild", "blue-purple", "brown", "mixed"],
    "contrast": ["low", "medium", "medium-high", "high"],
    "lip_type": ["even", "two-toned", "thin", "full", "thin-two-toned", "full-two-toned"],
    "lash_curl": ["straight", "wavy", "curly"],
    "lash_color": ["dark", "light"],
    "lash_density": ["sparse", "average", "full"],
    "deep_set_subtype": ["uniform", "inner", "outer"],
    "hooded_subtype": ["outer", "full"],
    "dark_circle_location": ["inner", "full", "outer", "everywhere"],
    "lid_discoloration": ["none", "partial", "full"],
}
DEFAULT = {
    "depth": 3, "coverage": "light", "contrast": "medium",
    "lash_curl": "wavy", "lash_density": "average",
    "dark_circle_location": "everywhere",
    **{k: v[0] for k, v in OPTIONS.items() if k not in (
        "depth", "coverage", "contrast", "lash_curl", "lash_density", "dark_circle_location"
    )}
}
DEPENDENCIES = {
    "base": ["depth", "undertone", "coverage"],
    "undereye": ["dark_circles", "depth", "dark_circle_location", "deep_set_subtype"],
    "brows": ["contrast"],
    "eyes": ["eye_shape", "undertone", "contrast", "deep_set_subtype",
             "hooded_subtype", "lid_discoloration"],
    "mascara": ["eye_shape", "lash_curl", "lash_color", "lash_density", "dark_circles"],
    "lips": ["undertone", "lip_type"],
    "store": ["undertone"],
}

def export_rules():
    tables = {}
    for section, fields in DEPENDENCIES.items():
        texts, seen, lookup = [], {}, {}
        for combination in itertools.product(*(OPTIONS[f] for f in fields)):
            inputs = DEFAULT | dict(zip(fields, combination))
            content = build_profile(**inputs)[section]
            if content not in seen:
                seen[content] = len(texts)
                texts.append(content)
            lookup["|".join(map(str, combination))] = seen[content]
        tables[section] = {"fields": fields, "texts": texts, "lookup": lookup}
    return {"schemaVersion": 1, "options": OPTIONS, "defaults": DEFAULT, "sections": tables}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(export_rules(), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Wrote {args.output} ({args.output.stat().st_size:,} bytes)")

if __name__ == "__main__":
    main()
