"""Offline checks for index failures and pagination in a requested GPT search."""
from pathlib import Path
import sys
from unittest import TestCase
from unittest.mock import Mock
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts/discovery'))
from academic_index import collect

DATES = ('2026-12-08', '2026-12-27')


def openalex(page, total, *ids):
    return dict(meta=dict(page=page, count=total),
                results=[dict(id=i, display_name="Work "+i) for i in ids])


def scholar(token, *ids):
    return dict(token=token, total=2, data=[dict(paperId=i, title="Article "+i) for i in ids])


class AcademicIndexTests(TestCase):
    def test_complete_match_stops(self):
        request = Mock(side_effect=[openalex(1, 2, 'a'), openalex(2, 2, 'b')])
        result, = collect(*DATES, request=request)
        self.assertEqual(result['status'], 'success')
        self.assertEqual(len(result['records']), 2)
        self.assertIn('page=2&', result['queries'][1])
        self.assertIn('2026-12-08', result['queries'][1])

    def test_rate_limit_uses_independent_provider(self):
        request = Mock(side_effect=[HTTPError('', 429, 'limited', {}, None),
                                    scholar('t+1', 'a'), scholar(None, 'b')])
        a, b = collect(*DATES, request=request)
        self.assertEqual(a['status'], 'blocked')
        self.assertEqual(len(a['queries']), 1)
        self.assertEqual(b['status'], 'success')
        self.assertIn('token=t%2B1', b['queries'][1])

    def test_partial_pages_never_count_as_complete(self):
        for last in (openalex(2, 2, 'a'), openalex(2, 3, 'b'), OSError('DNS'), openalex(2, 2)):
            with self.subTest(last=last):
                req = Mock(side_effect=[openalex(1, 2, 'a'), last, scholar(None, 'b')])
                a, b = collect(*DATES, request=req)
                self.assertEqual([a['status'], b['status']], ['partial', 'partial'])
                self.assertEqual([x['id'] for x in a['records']], ['a'])

    def test_page_cap_and_repeated_cursor(self):
        req = Mock(side_effect=[openalex(1, 3, 'a'), openalex(2, 3, 'b'),
                                scholar('same', 'a'), scholar('same', 'b')])
        a, b = collect(*DATES, request=req, page_limit=2)
        self.assertEqual([a['status'], b['status']], ['partial', 'partial'])
        self.assertIn('Page limit', a['error'])
        self.assertIn('repeated', b['error'])

    def test_valid_zero_and_invalid_dates(self):
        result, = collect(*DATES, request=lambda _: openalex(1, 0))
        self.assertEqual(result['status'], 'success')
        self.assertEqual(result['records'], [])
        with self.assertRaises(ValueError):
            collect(*reversed(DATES), request=Mock())
