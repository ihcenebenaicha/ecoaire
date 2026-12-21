"""Small regression cases for data errors that can change the scientific reading."""

from unittest import TestCase, main

from jsonschema import ValidationError

from validate import read, validate


class ReleaseTests(TestCase):
    def setUp(self):
        self.db = {k: read(k) for k in read("schema")["required"]}
        self.predation = self.db["results"]["beggel"]

    def test_release(self):
        validate(self.db)

    def test_no_locator(self):
        self.db["records"]["brandner"]["E"]["locators"] = []
        with self.assertRaises(ValidationError):
            validate(self.db)

    def test_missing_sentence_source(self):
        self.db["records"]["beggel"]["O"]["parts"][0][1] = "unknown"
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_discussion_is_not_a_stated_hypothesis(self):
        self.db["records"]["brandner"]["H"]["parts"][0][1] = "resource"
        with self.assertRaisesRegex(ValueError, "hypothesis provenance"):
            validate(self.db)

    def test_result_needs_valid_question(self):
        evidence = self.db["records"]["brandner"]["E"]
        evidence["parts"][0][0] = evidence["parts"][0][0].replace("H1", "H9")
        evidence["summary"] = " ".join(entry[0] for entry in evidence["parts"])
        with self.assertRaisesRegex(ValueError, "Evidence must address"):
            validate(self.db)

    def test_wrong_printed_page(self):
        self.db["passages"]["blonska"]["refs"]["length"]["printed"] = 5
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_invalid_overlay(self):
        self.db["passages"]["brandner"]["refs"]["site"]["boxes"][0][0] = 100
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_wrong_claim_origin(self):
        self.db["comparisons"]["matrix"][0]["source"] = "brandner.known"
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_switched_baseline(self):
        self.predation["comparisons"]["trials"]["groups"][1] = "invasiveMixed"
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_bad_denominator(self):
        self.predation["groups"]["nativeMixed"]["start"] = 40
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_impossible_percentage(self):
        self.predation["conditions"]["open"]["observations"]["nativeSingle"][
            "mean"
        ] = 101
        with self.assertRaises(ValidationError):
            validate(self.db)

    def test_wrong_growth_unit(self):
        self.db["results"]["blonska"]["endpoints"]["mass"]["unit"] = "mm"
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_untested_is_distinct(self):
        self.db["comparisons"]["matrix"][4]["cells"][2][0] = "Untested"
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_duplicate_pair(self):
        pairs = self.db["comparisons"]["pairs"]
        pairs[0] = pairs[1]
        with self.assertRaises(ValueError):
            validate(self.db)


if __name__ == "__main__":
    main()
