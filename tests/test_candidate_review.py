import sys
from pathlib import Path
from unittest import TestCase

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts/discovery'))
sys.path.insert(0, str(ROOT / 'scripts/build'))
from discovery_coverage import aggregate_candidates, candidate_key, load, reviewed_candidates, priority_review
from catalog_core import read_catalog
from build_catalog import curated_benchmark
from benchmark_quality import apply_quality
from benchmark_settings import build_settings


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
        followup = load(directory / 'priority-review-20261222.json')
        self.assertEqual(len(followup['records']), 173)
        self.assertEqual(followup['groups'], {'已入库': 28, '专题参考': 143, '范围外': 2})
        merged = priority_review(review, followup)
        ledger = load(ROOT / 'maintenance/state/benchmark-review.json')['papers']
        for row in followup['records']:
            if row['paperId']:
                entry = ledger[row['paperId']]
                self.assertEqual(row['trackIds'], entry['trackIds'])
                self.assertEqual(row['results'], len(entry['resultIds']))
            else:
                self.assertIn(row['relatedPaperId'], ledger)
                self.assertFalse(row['trackIds'])
        self.assertEqual(sum(r['results'] for r in followup['records']), 769)
        for row in merged['records']:
            self.assertEqual(queue[row['key']]['status'], row['status'])
        for old, new in zip(review['records'], merged['records']):
            if old['group'] != '优先复核':
                self.assertEqual(old, new)
        with self.assertRaisesRegex(ValueError, 'coverage'):
            priority_review(review, dict(followup, records=followup['records'][:-1]))
        with self.assertRaisesRegex(ValueError, 'identity'):
            priority_review(review, dict(followup, records=followup['records'][::-1]))
        review['records'][0]['key'] = review['records'][1]['key']
        with self.assertRaisesRegex(ValueError, 'identity'):
            reviewed_candidates(ROOT, audit, review)

    def test_archived_protocols(self):
        # Exercise all reviewed protocols, including latency and diagnostic tasks
        # that are deliberately absent from the compact success-rate boards.
        _, _, tracks, results = read_catalog(ROOT)
        tracks, results = curated_benchmark(ROOT, tracks, results)
        tracks, results, _ = apply_quality(ROOT, tracks, results)
        settings = {tid: setting for setting in build_settings(tracks, results) for tid in setting['trackIds']}
        for a,b in [('roboram-rm', 'roboram-rm-recovery'), ('notevla-arena', 'notevla-arena-sub'),
                    ('atom05-wam-memory', 'atom05-wam-memory-csr'), ('loopq-one', 'loopq-two'),
                    ('democritus-memory', 'worldmemory-rm'), ('democritus-full', 'democritus-strategy'),
                    ('agent-on-guard-main', 'agent-on-guard-dev'), ('far-wam-twin', 'far-wam-twin-latency'),
                    ('free-rua-small', 'native-rua-libero'), ('spar-rua-plus', 'native-rua-plus'),
                    ('vr4wam-original', 'vr4wam-released'), ('replan-vla-length-score', 'cot-wam-calvin-score'),
                    ('mxi-roboicl-core-score', 'mxi-roboicl-open-score'), ('effectvla-single', 'effectvla-dual'),
                    ('effectvla-plus-sft', 'effectvla-plus-zero'), ('native-rua-dojo-sr', 'native-rua-dojo-score'),
                    ('spar-rua-twin', 'native-rua-twin'), ('twin-dagger-pick', 'twin-dagger-peg')]:
            self.assertNotEqual(settings[a]['id'], settings[b]['id'])
            self.assertNotEqual(settings[a]['name'], settings[b]['name'])
        self.assertEqual(settings['l1ft-twin-latency']['direction'], 'lower')
        self.assertEqual(settings['l1ft-twin-latency']['unit'], 'seconds')
