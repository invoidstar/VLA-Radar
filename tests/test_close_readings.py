"""V3.1 public close-reading regression: provenance, copyright, IDs and source links."""
from __future__ import annotations

import copy
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "build"))
from catalog_core import read_catalog
from close_readings import outputs, validate_reading

class CloseReadingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.doc=json.loads((ROOT/"catalog/close-readings/p148.json").read_text(encoding="utf-8"))
        _,cls.records,cls.tracks,_=read_catalog(ROOT)
        cls.paper_ids={x["paper"]["id"] for x in cls.records}
        cls.track_ids={x["id"] for x in cls.tracks}

    def test_report_layout_matches_units_and_version(self):
        doc = json.loads((ROOT/"catalog/close-readings/p220.json").read_text(encoding="utf8"))
        self.assertEqual(validate_reading(doc, self.paper_ids, self.track_ids),
                         {"paragraphs": 137, "figures": 17, "tables": 2})
        for group, key, bad in (("paragraphs", "P001", [[1, 4, 0, 5000, 0]]),
                                ("figures", "FIG7", [9, 66, 55, 12, 500, 20, 50])):
            broken = copy.deepcopy(doc)
            broken["reportLayout"][group][key] = bad
            with self.assertRaises(ValueError):
                validate_reading(broken, self.paper_ids, self.track_ids)

    def test_all_source_units_and_legal_boundary(self):
        counts=validate_reading(self.doc,self.paper_ids,self.track_ids)
        self.assertEqual(counts,{"paragraphs":101,"figures":6,"tables":16})
        self.assertEqual(len(self.doc["sections"]),18)
        self.assertEqual(self.doc["paperId"],"p148")
        self.assertFalse(self.doc["copyright"]["originalFullTextRepublished"])
        self.assertFalse(self.doc["copyright"]["fullTranslationRepublished"])
        self.assertFalse(self.doc["copyright"]["figuresMirrored"])
        serialized=json.dumps(self.doc)
        for unsafe in ("data:image/", "base64,", "<script", "<iframe"):
            self.assertNotIn(unsafe, serialized.lower())
        units=[u for s in self.doc["sections"] for u in s["units"]]
        self.assertEqual(len(units),123)
        anchors = {u["id"]:u["htmlAnchor"] for u in units}
        self.assertEqual(anchors["TAB3"],"S4.T3")
        self.assertEqual(anchors["P058"],"S4.SS1.p3.1")
        self.assertEqual(anchors["P101"],"A2.SS3.p1.1")
        self.assertEqual(anchors["P005"],anchors["P006"])
        self.assertEqual(len({u["id"] for u in units}),123)
        self.assertTrue(all(u["sourceUrl"].startswith("https://arxiv.org/pdf/2611.08373v1#page=") for u in units))
        # Source URL and claimed 31-page PDF bounds are structural checks only.
        # They do not certify independent paragraph-to-page textual matches.
        self.assertTrue(all(1<=u["pdfPage"]<=31 for u in units))
        self.assertTrue(all(u["sourceUrl"].endswith("#page="+str(u["pdfPage"])) for u in units))


    def test_full_leanwam_and_turbovla_readings(self):
        for pid,sections,prose,equations,figures,tables,algorithms in (
            ("p027",17,68,9,9,13,1),("p155",16,123,7,6,13,0)
        ):
            with self.subTest(paper=pid):
                doc=json.loads((ROOT/f"catalog/close-readings/{pid}.json").read_text(encoding="utf-8"))
                self.assertEqual(len(doc["sections"]),sections)
                counts=validate_reading(doc,self.paper_ids,self.track_ids)
                self.assertEqual(counts,dict(paragraphs=prose+equations+algorithms,figures=figures,tables=tables))
                anchors=[u["htmlAnchor"] for s in doc["sections"] for u in s["units"]]
                self.assertEqual(len(set(anchors)),sum(counts.values()))
                self.assertEqual({x.split(".")[-1] for x in anchors if ".E" in x},
                                 {f"E{n}" for n in range(1,equations+1)})
                self.assertEqual(anchors.count("alg1"),algorithms)

    def test_distinct_highlight_ranges(self):
        changed=copy.deepcopy(self.doc)
        units={u["id"]:u for s in changed["sections"] for u in s["units"]}
        del units["P006"]["splitBefore"]
        with self.assertRaisesRegex(ValueError,"ambiguous source location"):
            validate_reading(changed,self.paper_ids,self.track_ids)

    def test_builder_returns_lazy_shards(self):
        files,index=outputs(ROOT,self.records,self.tracks)
        self.assertEqual({x["paperId"] for x in index}, {p.stem for p in (ROOT/"catalog/close-readings").glob("p*.json")})
        sla=next(x for x in index if x["paperId"]=="p148")
        self.assertEqual(sla["units"],123)
        self.assertEqual(sla["href"],"close-reading/p148/")
        self.assertIn("data/close-readings/p148.json",files)
        self.assertIn("data/close-readings/index.json",files)
        self.assertNotIn("base64,",files["data/close-readings/p148.json"])

    def test_disallowed_full_republishing_is_blocked(self):
        changed=copy.deepcopy(self.doc)
        changed["copyright"]["originalFullTextRepublished"]=True
        with self.assertRaisesRegex(ValueError,"unlicensed redistribution"):
            validate_reading(changed,self.paper_ids,self.track_ids)

    def test_wrong_pdf_page_is_blocked(self):
        changed=copy.deepcopy(self.doc)
        changed["sections"][0]["units"][0]["pdfPage"]=99
        with self.assertRaisesRegex(ValueError,"PDF page location"):
            validate_reading(changed,self.paper_ids,self.track_ids)

    def test_unknown_result_tracks_are_blocked(self):
        changed=copy.deepcopy(self.doc)
        changed["sections"][0]["units"][0]["evidenceTracks"]=["missing-vla-track"]
        with self.assertRaisesRegex(ValueError,"unknown Benchmark track"):
            validate_reading(changed,self.paper_ids,self.track_ids)

    def test_injected_markup_is_blocked(self):
        changed=copy.deepcopy(self.doc)
        changed["sections"][0]["units"][0]["criticalNote"]="<script>alert(1)</script>"
        with self.assertRaisesRegex(ValueError,"untrusted markup"):
            validate_reading(changed,self.paper_ids,self.track_ids)

if __name__=="__main__":
    unittest.main()
