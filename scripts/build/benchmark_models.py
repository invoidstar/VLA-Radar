"""Join reviewed model identities to their exact paper result or official submission.

Leave missing parameter counts empty. A backbone, a complete model and a mixture
of active experts do not in general have the same number of parameters.
"""
from base64 import b64encode
from datetime import date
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
            if item.get('type') not in ('VLA', 'WAM', 'VA', '扩散策略', '模仿学习', '智能体', '大语言模型', '多模态模型'):
                raise ValueError('Missing method family for ' + report_id)
            if size and not item.get('paramsSource') or item.get('paramsEstimated') and not (size and item.get('note')):
                raise ValueError('Document the parameter estimate for ' + report_id)
            if not item.get('dateSource') or item.get('dateKind') not in ('listed','published') or date.fromisoformat(item['date']).isoformat()!=item['date']:
                raise ValueError('Missing timeline date or source for ' + report_id)
            if 'paramsReferences' in item:
                refs = item['paramsReferences']
                if not isinstance(refs, list) or not refs or not item.get('note') or any(
                        not isinstance(url, str) or not re.fullmatch(r'https://[^\s<>"\x27]+', url) for url in refs):
                    raise ValueError('Document parameter audit for ' + report_id)
            if 'paramsDetail' in item or 'paramsScope' in item:
                if not item.get('paramsReferences') or not item.get('paramsScope', '').strip():
                    raise ValueError('Missing scope or sources for ' + report_id)
            if item.get('teamNote') and not item.get('iconSource'):
                raise ValueError('Missing team icon source for ' + report_id)
            inputs = item.get('inputs', [])
            if not isinstance(inputs, list) or len(set(inputs)) != len(inputs) or any(
                    v not in {'深度','点云','触觉','目标图像','力觉','音频','力矩','腕力','双目','相机外参','物体图像'} for v in inputs):
                raise ValueError('Invalid extra inputs for ' + report_id)
            if inputs and not item.get('inputSource'):
                raise ValueError('Document additional input for ' + report_id)
            if item.get('training') not in (('C', 'C+R', None) if dataset == 'RoboTwin' else (None,)):
                raise ValueError('Invalid demonstration split for ' + report_id)
            if not item.get('source') or any(not item[k].startswith('https://') for k in
                                              ('source','teamSource','paramsSource','inputSource','dateSource','iconSource') if k in item):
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
    for entries in profiles.values():
        for key, item in entries.items():
            if item.get('teamNote') and item.get('team') not in aliases:
                raise ValueError('Missing institution icon for ' + key)
    return {'models': profiles, 'icons': icons, 'aliases': aliases}
