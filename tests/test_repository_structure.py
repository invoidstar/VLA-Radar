from pathlib import Path
import hashlib,re,tempfile

ROOT=Path(__file__).resolve().parents[1]

def test_repository_layers_are_explicit():
    assert (ROOT/'site/index.html').is_file()
    assert (ROOT/'site/js/core').is_dir()
    assert (ROOT/'site/js/features').is_dir()
    assert (ROOT/'site/styles/features').is_dir()
    assert (ROOT/'scripts/build').is_dir()
    assert (ROOT/'scripts/validate').is_dir()
    assert (ROOT/'scripts/browser').is_dir()
    assert (ROOT/'scripts/maintenance').is_dir()
    assert (ROOT/'scripts/discovery').is_dir()
    assert (ROOT/'scripts/migrations').is_dir()
    assert (ROOT/'maintenance/policies').is_dir()
    assert (ROOT/'maintenance/state').is_dir()
    assert (ROOT/'maintenance/audits').is_dir()
    assert (ROOT/'maintenance/docs').is_dir()

def test_root_is_not_a_frontend_source_dump():
    forbidden=['index.html','app.js','styles.css','research.js','research.css','experience.js','experience.css','tools.js','tools.css','sidebar.js','sidebar.css','runtime.js','dates.js','search-core.js','search-client.js','search-worker.js','validate.py']
    assert not [name for name in forbidden if (ROOT/name).exists()]

def test_operational_directories_are_not_flat_dumps():
    assert not list((ROOT/'scripts').glob('*.py'))
    assert not list((ROOT/'scripts').glob('*.cjs'))
    top_files={p.name for p in (ROOT/'maintenance').iterdir() if p.is_file()}
    assert top_files=={'README.md'}

def test_current_automation_uses_structured_site_paths():
    batch=(ROOT/'.github/workflows/content-batch.yml').read_text()
    assert 'site/js/features/research/research.js' in batch
    assert 'site/styles/features/research.css' in batch
    assert ' CHANGELOG.md research.js research.css ' not in batch
    upgrader=(ROOT/'scripts/migrations/upgrade_batch_ui.py').read_text()
    assert "R/'site/js/features/research/research.js'" in upgrader
    assert "R/'site/styles/features/research.css'" in upgrader
    assert "R/'research.js'" not in upgrader
    assert "R/'research.css'" not in upgrader


def test_public_asset_urls_are_stable():
    from scripts.build.stage_site import PUBLIC_FILES,stage
    expected={
        'index.html','favicon.svg','styles.css','sidebar.css','research.css','experience.css','tools.css',
        'app.js','research.js','benchmark-settings.js','dates.js','runtime.js','math.js','search-core.js','search-client.js','search-worker.js',
        'benchmark-figures.js','sidebar.js','experience-loader.js','experience-core.js','experience.js',
        'tools-loader.js','tools-core.js','tools.js',
        'close-reading-list.css','close-reading-list.js','close-reading/reader.css','close-reading/reader.js'
    }
    assert set(PUBLIC_FILES.values())==expected
    index=(ROOT/'site/index.html').read_text()
    for name in ['styles.css','sidebar.css','research.css','experience.css','app.js','research.js','benchmark-settings.js','runtime.js','search-client.js','experience-loader.js','tools-loader.js','close-reading-list.css','close-reading-list.js']:
        assert name in index
    assert 'src="js/' not in index
    assert 'href="styles/' not in index


def test_staged_assets_use_content_hash_cache_busting():
    from scripts.build.stage_site import stage
    source=(ROOT/'site/index.html').read_text()
    assert '?v=' not in source
    with tempfile.TemporaryDirectory() as td:
        out=stage(Path(td)/'public')
        index=(out/'index.html').read_text()
        for name in ['styles.css','research.css','experience.css','app.js','research.js','math.js','experience-loader.js','tools-loader.js','close-reading-list.css','close-reading-list.js']:
            digest=hashlib.sha256((out/name).read_bytes()).hexdigest()[:12]
            assert f'{name}?v={digest}' in index,name
        for loader,refs in {'benchmark-settings.js':['benchmark-figures.js'],'experience-loader.js':['experience-core.js','experience.js'],'tools-loader.js':['tools.css','tools-core.js','tools.js']}.items():
            text=(out/loader).read_text()
            for name in refs:
                digest=hashlib.sha256((out/name).read_bytes()).hexdigest()[:12]
                assert f'{name}?v={digest}' in text,(loader,name)
        assert not re.search(r'\\?v=(?:final|maintenance|leaderboard|math|settings|news)-',index)


def test_paper_close_reading_staged_route_is_hash_pinned():
    from scripts.build.stage_site import stage
    with tempfile.TemporaryDirectory() as td:
        out=stage(Path(td)/'vla-reading-site')
        chapter=out/'close-reading'/'p148'/'index.html'
        assert chapter.is_file()
        html=chapter.read_text(encoding='utf-8')
        for name in ('reader.css','reader.js'):
            digest=hashlib.sha256((out/'close-reading'/name).read_bytes()).hexdigest()[:12]
            assert f'../{name}?v={digest}' in html,name
        edition=out/'data'/'close-readings'/'p148.json'
        assert edition.is_file() and edition.stat().st_size < 300_000
        assert (out/'data'/'close-readings'/'index.json').is_file()
        # Run the production assertions against the same staged pages before merge.
        from unittest.mock import patch
        from urllib.parse import urlsplit
        from scripts.validate import production_smoke
        def staged_page(url):
            path=out/urlsplit(url).path.lstrip('/')
            if path.is_dir():
                path=path/'index.html'
            return path.read_text(encoding='utf-8')
        with patch.object(production_smoke,'fetch',side_effect=staged_page):
            production_smoke.main('https://example.invalid/')
