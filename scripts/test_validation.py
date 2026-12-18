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

    def test_switched_baseline(self):
        self.predation["comparisons"]["trials"]["groups"][1] = "invasiveMixed"
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_bad_denominator(self):
        self.predation["groups"]["nativeMixed"]["start"] = 40
        with self.assertRaises(ValueError):
            validate(self.db)

    def test_impossible_percentage(self):
        self.predation["conditions"]["open"]["observations"]["nativeSingle"]["mean"] = 101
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
