"""Join reviewed model identities to their exact paper result or official submission.

Leave missing parameter counts empty. A backbone, a complete model and a mixture
of active experts do not in general have the same number of parameters.
"""
from base64 import b64encode
import json
import math
from pathlib import Path
import re


def _read(path):
    return json.loads(path.read_text(encoding='utf8'))


def model_index(root, config, official):
    catalog = Path(root) / 'catalog'
    profiles = _read(catalog / 'benchmark-models.json')
    selected = {key: spec['dataset'] for spec in config['boards']
                for key in [*spec['records'], *spec.get('componentReports', [])]}
    if set(profiles['paper']) != set(selected):
        raise ValueError('Check model metadata against the selected paper records')
    groups = {'paper': selected}
    for info in official.values():
        key = info['id']
        groups[key] = dict.fromkeys(info['modelNames'], info['benchmark'])
        if set(profiles[key]) != set(groups[key]):
            raise ValueError('Update model metadata for ' + key)

    for group, entries in groups.items():
        for report_id, dataset in entries.items():
            item = profiles[group][report_id]
            if group == 'paper' and not item.get('team', '').strip():
                raise ValueError('Missing author team for ' + report_id)
            if group == 'robotwin2' and item.get('training') != 'C':
                raise ValueError('Check official RoboTwin demonstration protocol for ' + report_id)
            size = item.get('paramsB')
            if size is not None and (type(size) not in (int, float) or not math.isfinite(size) or size <= 0):
                raise ValueError('Invalid parameter count for ' + report_id)
            if item.get('type') not in ('VLA', 'WAM', '其他'):
                raise ValueError('Missing method family for ' + report_id)
            if item.get('training') not in (('C', 'C+R', None) if dataset == 'RoboTwin' else (None,)):
                raise ValueError('Invalid demonstration split for ' + report_id)
            if not item.get('source') or any(not item[k].startswith('https://') for k in
                                              ('source','teamSource','paramsSource') if k in item):
                raise ValueError('Missing model source for ' + report_id)

    directory = catalog / 'team-icons'
    icons, aliases = {}, {}
    for filename, icon in _read(directory / 'index.json').items():
        if not re.fullmatch(r'[a-z0-9-]+\.(?:png|ico|jpg)', filename) or not icon['source'].startswith('https://'):
            raise ValueError('Invalid team icon metadata')
        content = (directory / filename).read_bytes()
        mime, signature = {
            'png': ('image/png', b'\x89PNG\r\n\x1a\n'),
            'ico': ('image/x-icon', b'\0\0\1\0'),
            'jpg': ('image/jpeg', b'\xff\xd8')
        }[filename.split('.')[-1]]
        if not content.startswith(signature):
            raise ValueError('Expected a static team icon')
        icons[filename] = 'data:' + mime + ';base64,' + b64encode(content).decode('ascii')
        for name in icon['teams']:
            if name in aliases:
                raise ValueError('Ambiguous institution label ' + name)
            aliases[name] = filename
    return {'models': profiles, 'icons': icons, 'aliases': aliases}
