from __future__ import annotations
import argparse, hashlib, json, re, shutil, tempfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
PUBLIC_FILES={
    'site/index.html':'index.html',
    'site/favicon.svg':'favicon.svg',
    'site/styles/base.css':'styles.css',
    'site/styles/components/sidebar.css':'sidebar.css',
    'site/styles/features/research.css':'research.css',
    'site/styles/features/experience.css':'experience.css',
    'site/styles/features/tools.css':'tools.css',
    'site/styles/features/close-reading-list.css':'close-reading-list.css',
    'site/styles/features/close-reading-reader.css':'close-reading/reader.css',
    'site/js/features/library/app.js':'app.js',
    'site/js/features/research/research.js':'research.js',
    'site/js/features/research/benchmark-figures.js':'benchmark-figures.js',
    'site/js/features/research/benchmark-settings.js':'benchmark-settings.js',
    'site/js/core/dates.js':'dates.js',
    'site/js/core/runtime.js':'runtime.js',
    'site/js/core/math.js':'math.js',
    'site/js/core/search-core.js':'search-core.js',
    'site/js/core/search-client.js':'search-client.js',
    'site/js/core/search-worker.js':'search-worker.js',
    'site/js/components/sidebar.js':'sidebar.js',
    'site/js/features/experience/experience-loader.js':'experience-loader.js',
    'site/js/features/experience/experience-core.js':'experience-core.js',
    'site/js/features/experience/experience.js':'experience.js',
    'site/js/features/tools/tools-loader.js':'tools-loader.js',
    'site/js/features/tools/tools-core.js':'tools-core.js',
    'site/js/features/tools/tools.js':'tools.js',
    'site/js/features/close-reading/list.js':'close-reading-list.js',
    'site/js/features/close-reading/reader.js':'close-reading/reader.js',
}

LAZY_REFERENCES={
    'benchmark-settings.js':['benchmark-figures.js'],
    'experience-loader.js':['experience-core.js','experience.js'],
    'tools-loader.js':['tools.css','tools-core.js','tools.js'],
}

def _digest(path:Path)->str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]

def _stamp(text:str,name:str,digest:str)->str:
    pattern=re.compile(r"""(?P<q>['"])""" + re.escape(name) + r"""(?:\?v=[^'"]*)?(?P=q)""")
    return pattern.sub(lambda m:f'{m.group("q")}{name}?v={digest}{m.group("q")}',text)

def _stamp_lazy_assets(output:Path)->None:
    for loader,names in LAZY_REFERENCES.items():
        path=output/loader;text=path.read_text(encoding='utf-8')
        for name in names:text=_stamp(text,name,_digest(output/name))
        path.write_text(text,encoding='utf-8',newline='\n')

def _stamp_index_assets(output:Path)->None:
    path=output/'index.html';text=path.read_text(encoding='utf-8')
    for name in sorted({dst for dst in PUBLIC_FILES.values() if dst.endswith(('.js','.css'))}):
        text=_stamp(text,name,_digest(output/name))
    path.write_text(text,encoding='utf-8',newline='\n')

def stage(output:Path)->Path:
    output=output if output.is_absolute() else ROOT/output
    source=ROOT/'site'
    if output.resolve() in {source.resolve(),(ROOT/'data').resolve()}:raise ValueError('refusing destructive output path')
    if output.exists():
        if output.is_symlink() or (any(output.iterdir()) and not (output/'.nojekyll').is_file()):
            raise ValueError('Refusing to replace an unmanaged directory')
        shutil.rmtree(output)
    output.mkdir(parents=True)
    for src,dst in PUBLIC_FILES.items():
        source_file=ROOT/src
        if not source_file.is_file():raise FileNotFoundError(source_file)
        (output/dst).parent.mkdir(parents=True,exist_ok=True)
        (output/dst).write_text(source_file.read_text(encoding='utf-8'), encoding='utf-8', newline='\n')
    reader=output/'close-reading'
    for filename in ('pdf.min.js','pdf.worker.min.js','LICENSE.txt','NOTICE.txt'):
        (reader/'pdfjs').mkdir(exist_ok=True)
        shutil.copyfile(ROOT/'site/js/vendor/pdfjs'/filename,reader/'pdfjs'/filename)
    module=ROOT/'site/js/features/close-reading/report.js'
    (reader/'report.js').write_text(module.read_text(encoding='utf-8'),encoding='utf-8',newline='\n')
    entry=reader/'reader.js'
    entry.write_text(_stamp(entry.read_text(encoding='utf-8'),'../report.js',_digest(reader/'report.js')),encoding='utf-8',newline='\n')
    for record in (ROOT/'data').rglob('*.json'):
        dest=output/record.relative_to(ROOT)
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_text(record.read_text(encoding='utf-8'),encoding='utf-8',newline='\n')
    # Stage dedicated paper URLs from validated generated metadata, not from raw untrusted URLs.
    index=json.loads((output/'data/close-readings/index.json').read_text(encoding='utf-8'))
    template=(ROOT/'site/close-reading/index.html').read_text(encoding='utf-8')
    for edition in index['papers']:
        pid=edition['paperId']
        if not re.fullmatch(r'p\d{3,}',pid):raise ValueError('Unsafe close-reading paper ID')
        html=template
        for asset in ('reader.css','reader.js'):
            html=_stamp(html,'../'+asset,_digest(output/'close-reading'/asset))
        target=output/'close-reading'/pid/'index.html'
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_text(html,encoding='utf-8',newline='\n')
    _stamp_lazy_assets(output)
    _stamp_index_assets(output)
    (output/'.nojekyll').touch()
    return output

def check_publication():
    # The only files published from main are the generated Pages tree.
    def contents(path):
        return {f.relative_to(path): hashlib.sha256(f.read_bytes()).digest()
                for f in path.rglob('*') if f.is_file()}
    with tempfile.TemporaryDirectory() as tmp:
        expected=contents(stage(Path(tmp)/'pages'))
        actual=contents(ROOT/'docs')
        stale=[str(f) for f in expected.keys() | actual.keys() if expected.get(f)!=actual.get(f)]
        if stale:
            raise ValueError('Rebuild docs with stage_site.py --output docs: '+', '.join(sorted(stale)[:8]))
        print(f'PASS: {len(expected)} public files match main/docs.')

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    group=ap.add_mutually_exclusive_group(required=True)
    group.add_argument('--output',type=Path)
    group.add_argument('--check',action='store_true')
    a=ap.parse_args()
    if a.check:check_publication()
    else:print(stage(a.output))
