import sys
from pathlib import Path
from unittest import TestCase

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts/discovery'))
from discovery_coverage import aggregate_candidates, candidate_key, load, reviewed_candidates


class ReviewTests(TestCase):
    def test_snapshot(self):
        directory = ROOT / 'maintenance/audits/discovery'
        review = load(directory / 'candidate-review-20261222.json')
        audit = load(directory / review['source'])
        orig = audit['candidates']
        rows = reviewed_candidates(ROOT, audit, review)
        self.assertEqual([candidate_key(r) for r in rows], [candidate_key(r) for r in orig])
        self.assertEqual(len(review['records']), 917)
        self.assertEqual(sum(r['status'] == 'deferred' for r in orig), 917)
        self.assertEqual(sum(r['status'] == 'deferred' for r in rows), 819)
        self.assertEqual(sum(r['status'] == 'selected' for r in rows), 30)
        self.assertEqual(sum(r['status'] == 'duplicate' for r in rows), 5)
        self.assertEqual(sum(r['status'] == 'excluded' for r in rows), 76)
        self.assertTrue(all(a == b for a,b in zip(orig, rows) if a['status'] != 'deferred'))
        queue = aggregate_candidates(ROOT, [(directory / review['source'], audit, {})])
        for row in review['records']:
            self.assertEqual(queue[row['key']]['status'], row['status'])
        review['records'][0]['key'] = review['records'][1]['key']
        with self.assertRaisesRegex(ValueError, 'identity'):
            reviewed_candidates(ROOT, audit, review)

    def test_display_protocols(self):
        board = load(ROOT / 'data/leaderboards.json')
        settings = {tid: setting for setting in board['settings'] for tid in setting['trackIds']}
        for a,b in [('free-rua-small', 'native-rua-libero'), ('spar-rua-plus', 'native-rua-plus'),
                    ('vr4wam-original', 'vr4wam-released'), ('replan-vla-length-score', 'cot-wam-calvin-score'),
                    ('mxi-roboicl-core-score', 'mxi-roboicl-open-score'), ('effectvla-single', 'effectvla-dual'),
                    ('effectvla-plus-sft', 'effectvla-plus-zero'), ('native-rua-dojo-sr', 'native-rua-dojo-score'),
                    ('spar-rua-twin', 'native-rua-twin'), ('twin-dagger-pick', 'twin-dagger-peg')]:
            self.assertNotEqual(settings[a]['id'], settings[b]['id'])
            self.assertNotEqual(settings[a]['name'], settings[b]['name'])
        self.assertEqual(settings['l1ft-twin-latency']['direction'], 'lower')
        self.assertEqual(settings['l1ft-twin-latency']['unit'], 'seconds')
