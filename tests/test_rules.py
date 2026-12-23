"""Regression and option-coverage checks for the existing Python rule engine."""
import itertools
import unittest

from logic import build_profile
from rules.base import get_base
from rules.brows import get_brows
from rules.eyes import get_eyes
from rules.lips import get_lips
from rules.mascara import get_mascara
from rules.store import get_store
from rules.undereye import get_undereye
from skill_page import build_skill_page

DEPTH = range(1, 6)
UNDERTONE = ("warm", "neutral-warm", "neutral", "neutral-cool", "cool")
EYE = ("deep-set", "hooded", "almond", "monolid", "downturned", "protruding")
CONTRAST = ("low", "medium", "medium-high", "high")
LIP = ("even", "two-toned", "thin", "full", "thin-two-toned", "full-two-toned")
COVERAGE = ("none", "skin-like", "light", "medium", "full")
CIRCLES = ("none", "mild", "blue-purple", "brown", "mixed")
DEEP = ("uniform", "inner", "outer")
HOOD = ("outer", "full")
LOCATION = ("inner", "full", "outer", "everywhere")
LID = ("none", "partial", "full")
CURL = ("straight", "wavy", "curly")
COLOR = ("dark", "light")
DENSITY = ("sparse", "average", "full")

class RuleTests(unittest.TestCase):
    def assert_choices(self, fn, *domains):
        for args in itertools.product(*domains):
            with self.subTest(rule=fn.__name__, args=args):
                result = fn(*args)
                self.assertIsInstance(result, str)
                self.assertTrue(result.strip())

    def test_base(self):
        self.assert_choices(get_base, DEPTH, UNDERTONE, COVERAGE)

    def test_skip_base_matches_ui(self):
        self.assertIn("Skipping base", get_base(3, "neutral", "none"))
        self.assertEqual(get_base(3, "neutral", "none"),
                         get_base(3, "neutral", "skip"))

    def test_brows(self):
        self.assert_choices(get_brows, CONTRAST)

    def test_eyes(self):
        self.assert_choices(get_eyes, EYE, UNDERTONE, CONTRAST, DEEP, HOOD, LID)

    def test_lips(self):
        self.assert_choices(get_lips, UNDERTONE, LIP)

    def test_mascara(self):
        self.assert_choices(get_mascara, EYE, CURL, COLOR, DENSITY, CIRCLES)

    def test_store(self):
        self.assert_choices(get_store, UNDERTONE)

    def test_undereye(self):
        self.assert_choices(get_undereye, CIRCLES, DEPTH, LOCATION, DEEP)

    def test_full_profile(self):
        profile = build_profile(4, "neutral-cool", "hooded", "medium-high",
                                "full-two-toned", "none", "mixed",
                                hooded_subtype="full", dark_circle_location="inner",
                                lid_discoloration="full", lash_curl="straight",
                                lash_color="light", lash_density="sparse")
        self.assertEqual(set(profile), {"base", "undereye", "brows", "eyes",
                                        "mascara", "lips", "store"})
        self.assertTrue(all(isinstance(v, str) and v.strip() for v in profile.values()))
        self.assertIn("Skipping base", profile["base"])

    def test_skill_export_with_optional_entries(self):
        result = build_skill_page(4, "neutral-cool", "hooded", "medium-high",
                                  "full-two-toned", "none", "mixed",
                                  works_for_me="Example product A",
                                  doesnt_work_for_me="Example product B",
                                  owned_products="Example product C")
        for value in ("Example product A", "Example product B", "Example product C"):
            self.assertIn(value, result)
        self.assertIn("I skip base entirely", result)

if __name__ == "__main__":
    unittest.main()
