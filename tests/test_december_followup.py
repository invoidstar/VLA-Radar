"""Keep cross-source matches and fresh decisions separate in the December audit."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIT = ROOT / 'maintenance/audits/discovery'
sys.path.insert(0, str(ROOT / 'scripts/discovery'))
import discovery_coverage as dc


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def test_followup_matches_previous_screening_once():
    previous = dc.priority_review(
        read(AUDIT / 'candidate-review-20261222.json'),
        read(AUDIT / 'priority-review-20261222.json'),
    )
    old = {row['key']: row for row in previous['records']}
    titles = {dc.norm_title(r['title']) for r in old.values()}
    new = read(AUDIT / 'candidate-review-20261227.json')
    snapshot = read(AUDIT / new['source'])
    dc.reviewed_candidates(ROOT, snapshot, new)
    reused = [r for r in new['records'] if 'priorKey' in r]
    assert len(reused) == 235
    for row in reused:
        prev = old[row['priorKey']]
        assert prev['index'] == row['priorIndex']
        assert prev['status'] == row['status'] == 'deferred'
        assert prev['key'] == row['key'] or dc.norm_title(prev['title']) == dc.norm_title(row['title'])
    fresh = [r for r in new['records'] if 'priorKey' not in r]
    assert len(fresh) == 129
    for row in fresh:
        assert row['key'] not in old
        assert dc.norm_title(row['title']) not in titles
        assert row['locator'].startswith('https://')
        assert row['reason'].strip()
        if row['status'] == 'selected':
            assert row['level'] in {'arXiv HTML', 'arXiv PDF', '原文'}
            doc = read(ROOT / 'catalog/papers' / (row['paperId'] + '.json'))
            assert dc.candidate_key(doc['paper']) == row['key']
            assert doc['note']['coverage']['level'] == 'deep'
