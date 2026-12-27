import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from unittest import TestCase

from scripts.maintenance.capture_activity import prior_records


class ActivityDeltaTests(TestCase):
    def test_current_files_against_exact_base(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)

            def git(*cmd):
                return subprocess.run(
                    ['git', '-c', 'user.name=Test', '-c', 'user.email=test@example.org',
                     '-c', 'commit.gpgSign=false', *cmd], cwd=root, check=True,
                    capture_output=True, text=True).stdout.strip()

            def write(path, value):
                file = root / path
                file.parent.mkdir(exist_ok=True, parents=True)
                file.write_text(json.dumps(value, ensure_ascii=False), encoding='utf-8')

            git('init', '-q')
            paper, result = 'catalog/papers/p001.json', 'catalog/results/r-x.json'
            write(paper, '原文')
            write(result, 0)
            write('catalog/results/r-same.json', 50)
            git('add', 'catalog')
            git('commit', '-m', 'fixture')
            sha = git('rev-parse', 'HEAD')
            self.assertEqual(prior_records(root, sha), {})
            write(paper, '修订')
            write('catalog/papers/p002.json', '新增')
            git('add', 'catalog/papers')
            write(result, 42)
            write('catalog/results/r-y.json', 0)
            self.assertEqual(prior_records(root, sha), {
                paper: '原文', result: 0,
                'catalog/papers/p002.json': None, 'catalog/results/r-y.json': None,
            })
            with self.assertRaises(subprocess.CalledProcessError):
                prior_records(root, 'f' * 40)
