"""Regression checks for the one-board-per-dataset publishing boundary."""
import copy
import json
import unittest
from pathlib import Path
from scripts.build.sr_boards import project, components

ROOT = Path(__file__).resolve().parents[1]


class SRBoardTests(unittest.TestCase):
    def setUp(self):
        self.config = {"schemaVersion": 1, "boards": [
            dict(dataset="RoboTwin", scope="50", breakdown=["Clean", "Random"],
                 records={"one":"Average", "two":"Average", "three":"Average"})
        ]}
        self.tracks = [dict(id="source", dataset="RoboTwin", direction="higher", unit="percent")]
        self.rows = [dict(id=key, method=key, paperId=key, trackId="source", supersedes="",
                          sourceClass="paper-reported", evidence="checked", attribution="author-reported",
                          displayTier="primary", values={"Average":score,"Randomized":0})
                     for key, score in [("one",90),("two",90),("three",0),("ablation",100)]]

    def build(self):
        return project(self.config,self.tracks,self.rows)

    def test_no_unreviewed_promotion_or_fake_values(self):
        _,rows=self.build()[0]
        self.assertEqual([r["rank"] for r in rows],[1,1,3])
        self.assertEqual(rows[-1]["values"],{"SR":0,"Clean":None,"Random":0})
        self.assertNotIn("ablation",{r["id"] for r in rows})

    def test_rejects_missing_or_ineligible_results(self):
        for patch in ({"values":{"Clean":100,"Randomized":100}},{"values":{"Average":101}},
                      {"values":{"Average":None}},{"evidence":"candidate"},{"displayTier":"sweep"},
                      {"attribution":"reported-baseline"},{"sourceClass":"official-snapshot"},
                      {"method":"THREE"},{"supersedes":"three"}):
            with self.subTest(patch=patch):
                rows=copy.deepcopy(self.rows)
                rows[0].update(patch)
                with self.assertRaises(ValueError):
                    project(self.config,self.tracks,rows)

    def test_december_comparison_protocols(self):
        def read(name):
            return json.loads((ROOT / name).read_text(encoding="utf-8"))
        index = read(read("data/library.json")["boardIndexUrl"])
        boards = {s["dataset"]: read(s["resultUrl"]) for s in index["settings"]}
        rows = {r["id"]: r for b in boards.values() for r in b["results"]}
        for rid, score in {
            "r-w-wam-libero": 97.3, "r-q-vla-libero": 96.25,
            "r-w-wam-robotwin": 91.91, "r-q-vla-robotwin": 89.06,
            "r-origin0-robotwin": 73.69, "r-origin0-robodojo": 21.75,
        }.items():
            self.assertEqual(rows[rid]["values"]["SR"], score)
        wrp = "r-wrp-v1-robotwin"
        self.assertNotIn(wrp, rows)
        components = {r["id"]: r for r in boards["RoboTwin"]["components"]}
        self.assertEqual(components[wrp]["values"], {"SR": None, "Clean": 93.5, "Random": 74.8})
        models = read("catalog/benchmark-models.json")["paper"]
        for rid in (wrp, "r-origin0-robotwin"):
            self.assertEqual(models[rid]["training"], "C")
        for rid in ("r-w-wam-robotwin", "r-q-vla-robotwin"):
            self.assertEqual(models[rid]["training"], "C+R")

    def test_environment_reports_never_create_totals(self):
        spec = self.config['boards'][0]
        spec['componentReports'] = ['only']
        extra = {**self.rows[0], 'id':'only', 'method':'main', 'values':{'Easy':90,'Hard':0}}
        def partial():
            return components(self.config, self.tracks, self.rows+[extra], self.build())
        self.assertEqual(partial()['sr-robotwin'][0]['values'], {'SR':None,'Clean':90,'Random':0})
        for patch in ({'displayTier':'sweep'}, {'attribution':'reported-baseline'}, {'method':'one'},
                      {'values':{'Clean':90}}, {'values':{'Clean':90, 'Easy':89,'Hard':0}}):
            extra = {**self.rows[0], 'id':'only', 'method':'main', 'values':{'Easy':90,'Hard':0}, **patch}
            with self.assertRaises(ValueError):
                partial()

    def test_rejects_extra_boards_and_incompatible_sources(self):
        original=self.config["boards"][0]
        for n in (0,2,11):
            self.config["boards"]=[original]*n
            with self.assertRaises(ValueError):
                self.build()
        self.config["boards"]=[original]
        for patch in ({"unit":"seconds"},{"dataset":"LIBERO"},{"direction":"lower"}):
            with self.assertRaises(ValueError):
                project(self.config,[{**self.tracks[0],**patch}],self.rows)

    def test_model_profiles_keep_sources_and_input_roles_separate(self):
        library = json.loads((ROOT/'data/library.json').read_text(encoding='utf8'))
        index = json.loads((ROOT/library['boardIndexUrl']).read_text(encoding='utf8'))
        meta = json.loads((ROOT/index['modelIndexUrl']).read_text(encoding='utf8'))
        twin = meta['models']['robotwin2']
        self.assertEqual({p['training'] for p in twin.values()}, {'C'})
        self.assertEqual(twin['π0']['team'], 'Physical Intelligence')
        self.assertEqual(meta['aliases'][twin['PICA-WAM']['team']], 'sjtu.png')
        for submissions in meta['models'].values():
            for profile in submissions.values():
                self.assertNotEqual(profile['type'],'其他')
                self.assertIn(profile['dateKind'],('published','listed'))
                self.assertTrue(profile['dateSource'].startswith('https://'))
                if profile.get('paramsEstimated'):
                    self.assertTrue(profile['paramsB'] and profile['note'] and profile['paramsSource'])
        self.assertIn(meta['aliases'][twin['π0']['team']], meta['icons'])
        rows = meta['models']['paper']
        self.assertEqual(rows['r-lajepa-twin-full-8']['training'], 'C+R')
        self.assertTrue(all(r['team'] and r['source'] for r in rows.values()))
        self.assertTrue(all('paramsSource' in r for r in rows.values() if r.get('paramsB')))
        self.assertTrue(all(icon.startswith('data:image/') for icon in meta['icons'].values()))

    def test_public_reading_links_resolve_only_to_retained_evidence(self):
        boards=json.loads((ROOT/"data/leaderboards.json").read_text(encoding="utf8"))
        selected={(r["paperId"],r["trackId"]) for r in boards["results"]}
        for path in (ROOT/"data/close-readings").glob("p*.json"):
            doc=json.loads(path.read_text(encoding="utf8"))
            for section in doc["sections"]:
                for unit in section["units"]:
                    for track in unit["evidenceTracks"]:
                        self.assertIn((doc["paperId"],track),selected)
