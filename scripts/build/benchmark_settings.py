"""Build Benchmark Settings from evaluation protocol only.

A Setting answers one question: are these reports evaluating the same benchmark task
set / split / metric? Training data, optimization recipe, base model, checkpoint and
source paper are properties of result reports, never Setting identity.

Cross-paper grouping uses benchmark-aware evaluation fingerprints with conservative
guards for conditions that genuinely change evaluation (task subsets, VM/VA, camera
perturbation, deployment delay, physical scene, etc.). Canonical track/result records
remain untouched.
"""
from __future__ import annotations
import hashlib,re,unicodedata
from collections import Counter

UNKNOWN_MARKERS=(
    '未披露','未完整给出','不明确','unknown','not disclosed','not reported',
    '各方法原配置','same paper setting','paper setup','官网训练设置；个别行预算未披露',
    'reported configuration'
)
DATA_CUES=re.compile(
    r'(?:\bdemo(?:s|nstrations?)?\b|demo_clean|示范|演示|轨迹|trajectory|human300|'
    r'\brlds\b|droid|bridge(?:data)?|open.?x|oxe|robocasa|robotwin|libero|calvin|'
    r'每任务\s*\d+|\d+[,.]?\d*\s*(?:k|万)?\s*(?:条)?(?:示范|演示|demos?))',re.I)
RECIPE_CUES=re.compile(
    r'(?:batch|steps?|epochs?|warmup|\blr\b|learning rate|vit-|qwen|bert|h\d+|'
    r'action horizon|gradient|gpu|h100|h200|rtx|denois|执行\d|检查点|checkpoint|'
    r'归一化|optimizer|cosine)',re.I)

def norm(value):
    return re.sub(r'\s+',' ',unicodedata.normalize('NFKC',str(value or '')).strip().lower())

def slug(value):
    s=re.sub(r'[^a-z0-9]+','-',norm(value)).strip('-')
    return (s or 'setting')[:72]

def metric_class(value):
    n=norm(value)
    if re.search(r'\bfwt\b|forward transfer',n):return 'fwt'
    if re.search(r'\bnbt\b|backward transfer',n):return 'nbt'
    if re.search(r'\bauc\b|area under',n):return 'auc'
    if 'latency' in n or 'inference time' in n:return 'latency'
    if 'plan correctness' in n:return 'plan-correctness'
    if 'success' in n:return 'success'
    if 'score' in n:return 'score'
    return re.sub(r'[^a-z0-9]+','-',n).strip('-') or 'metric'

def metric_label(value):
    kind=metric_class(value)
    return {
        'success':'Success Rate','latency':'Latency','score':'Score','fwt':'FWT',
        'nbt':'NBT','auc':'AUC','plan-correctness':'Plan Correctness'
    }.get(kind,str(value))

def canon_col(value):
    n=norm(value).replace('avg.','average').replace('avg','average')
    return re.sub(r'[^a-z0-9]+','',n)

def canon_columns(columns):
    return tuple(canon_col(c) for c in columns)

def task_count(track):
    fields=(str(track.get('tasks','')),str(track.get('name','')))
    for text in fields:
        m=re.search(r'(?<!\d)(\d{1,3})\s*(?:tasks?|任务|skills?|skill types?|atomic tasks?)(?!\d)',text,re.I)
        if m:return int(m.group(1))
    raw=str(track.get('tasks','')).strip()
    return int(raw) if re.fullmatch(r'\d{1,3}',raw) else None

def text_of(track):
    return ' '.join(norm(track.get(k,'')) for k in ('id','name','tasks','split','protocol'))

def eval_context(track):
    text=text_of(track);dataset=track['dataset'];kind=metric_class(track['metric']);tags=[]
    # Explicit evaluation perturbations / environments. Training-only differences are intentionally absent.
    rules=[
      ('camera-shift',r'camera perturb|viewshift|view shift|camera shift|相机扰动'),
      ('delay-d0',r'\bd\s*=\s*0\b'),('delay-d1',r'\bd\s*=\s*1\b'),('delay-d4',r'\bd\s*=\s*4\b'),
      ('subset-short',r'short[- ]?duration|短时长'),('subset-medium',r'medium[- ]?duration|中时长'),('subset-long',r'long[- ]?duration|长时长'),
      ('mock-kitchen',r'mock kitchen|mock物理厨房'),('office-kitchen',r'office kitchen|office物理厨房'),
      ('camera-1d',r'1 distractor|1个干扰'),('camera-4to5d',r'4\s*[-–]?\s*5 distractor|4to5 distractor|4.?5个干扰'),
      ('enriched-language',r'gpt-?4 alternatives|扩写指令|enriched instruction'),
    ]
    for tag,pat in rules:
        if re.search(pat,text,re.I):tags.append(tag)
    if dataset=='SimplerEnv':
        split=norm(track.get('split',''))
        if re.search(r'visual matching|(?:^|[ /_-])vm(?:$|[ /_-])',split,re.I):tags.append('vm')
        if re.search(r'variant aggregation|(?:^|[ /_-])va(?:$|[ /_-])',split,re.I):tags.append('va')
    if dataset=='RoboCasa365':
        if re.search(r'target kitchens?|目标厨房',text,re.I):tags.append('target-kitchens')
        elif re.search(r'pretraining kitchens?|human300|预训练厨房',text,re.I):tags.append('pretraining-kitchens')
    if dataset=='Meta-World':
        for tag,pat in [('mt10',r'\bmt10\b'),('mt50',r'\bmt50\b'),('ml10-train',r'\bml10\b.*meta[- ]?train'),('ml10-test',r'\bml10\b.*meta[- ]?test'),('ml45-train',r'\bml45\b.*meta[- ]?train'),('ml45-test',r'\bml45\b.*meta[- ]?test')]:
            if re.search(pat,text,re.I):tags.append(tag)
        if 'r3m' in text:tags.append('r3m-five')
    if dataset=='ActionCache (real)':
        for task in ('button','close','sausage'):
            if task in norm(track['id']):tags.append('task-'+task)
    if kind=='latency':
        for tag,pat in [('jetson',r'jetson|orin'),('4090',r'4090'),('h100',r'h100'),('a100',r'a100')]:
            if re.search(pat,text,re.I):tags.append('hw-'+tag)
    return tuple(sorted(set(tags)))

def dataset_scope(track):
    ds=track['dataset'];cols=canon_columns(track['columns']);kind=metric_class(track['metric']);text=text_of(track);ctx=eval_context(track);count=task_count(track)
    if track.get('evaluationScope'):
        return str(track['evaluationScope'])
    if ds=='RoboCasa' and kind=='success' and count==5 and 'composite' in text:
        return '5-composite'
    # Major benchmarks: normalize paper-specific wording into stable evaluation questions.
    if ds=='RoboTwin':
        # A joint SR can be published without either environment score.
        # Use the explicit evaluation split, never the training description.
        mixed_mean = (cols == ('average',) and count in (12, 50) and
                      re.fullmatch(r'clean\s*(?:/|\+|&|and)\s*random(?:ized)?', norm(track.get('split'))))
        if {'clean','random'}<=set(cols) or mixed_mean:
            scope='50-clean-random'
            subset=[x for x in ctx if x.startswith('subset-') or x.startswith('delay-')]
            if subset:scope+='-'+'-'.join(subset)
            elif count==12:scope='12-clean-random'
            return scope
        if {'easy','hard'}<=set(cols):return '50-easy-hard'
        if cols==('average',):
            if 'clean' in text:return '50-clean-only'
            delays=[x for x in ctx if x.startswith('delay-')]
            return 'average-'+('-'.join(delays) if delays else str(count or 'reported'))
    if ds=='LIBERO':
        if kind in {'fwt','nbt','auc'}:return 'lifelong-'+kind
        if 'camera' in cols and 'robot' in cols and 'language' in cols:return 'plus'
        if 'semantic' in cols and 'position' in cols:return 'pro'
        if kind=='latency':return 'latency-'+'-'.join(ctx or ('reported',))
        if kind=='success':
            delays=[x for x in ctx if x.startswith('delay-')]
            if delays:return 'standard40-'+'-'.join(delays)
            scope_text=' '.join(norm(track.get(k,'')) for k in ('id','name','tasks','split'))
            if count==10 and re.search(r'long(?:-horizon)?|long horizon',scope_text,re.I):return 'long10'
            if re.search(r'3 suites|three suites|excluding long',scope_text,re.I):return 'three-suites'
            return 'standard40'
    if ds=='RoboCasa' and kind=='success':
        if count==24 or '24' in text:return '24-main'
    if ds=='RoboCasa365' and kind=='success':
        # Zeva's 5-task Atomic5 and fixed-episode multi-attempt curves
        # must not silently enter the 50-task RoboCasa365 Target50 Setting.
        # These are evaluation differences, not training-recipe differences.
        if 'atomic5' in text:
            return 'atomic5-fixed-episode' if ('fixed-episode' in text or 'fixed episode' in text) else 'atomic5'
        context=[x for x in ctx if x in {'target-kitchens','pretraining-kitchens'}]
        return '50-main'+(('-'+context[0]) if context else '')
    if ds=='RLBench' and kind=='success':
        if count==18:return '18-main'
        if count==74:return '74-single'
        if count==10:return '10-'+hashlib.sha256('|'.join(cols).encode()).hexdigest()[:8]+('-camera-shift' if 'camera-shift' in ctx else '')
    if ds=='SimplerEnv':
        mode='vm' if 'vm' in ctx else 'va' if 'va' in ctx else 'reported'
        return kind+'-'+mode+'-'+hashlib.sha256('|'.join(cols).encode()).hexdigest()[:8]
    if ds=='CALVIN':
        m=norm(track['metric'])
        if ('five-task chain' in m or 'five-instruction chain' in m or 'consecutive tasks completed' in m) and len(cols)==1:
            return 'chain-average-length'+('-enriched' if 'enriched-language' in ctx else '')
        return kind+'-'+hashlib.sha256('|'.join(cols).encode()).hexdigest()[:8]+('-enriched' if 'enriched-language' in ctx else '')
    if ds=='RoboDojo':
        return kind+'-'+hashlib.sha256('|'.join(cols).encode()).hexdigest()[:8]
    if ds=='Google Robot (real)':
        env=[x for x in ctx if x in {'mock-kitchen','office-kitchen','camera-1d','camera-4to5d'}]
        return kind+'-'+hashlib.sha256('|'.join(cols).encode()).hexdigest()[:8]+(('-'+'-'.join(env)) if env else '')
    if ds=='RoboMimic':
        if re.search(r'\bph\b|proficient-human',text,re.I):return 'ph-'+str(count or 5)
        if re.search(r'\bmh\b|multi-human',text,re.I):return 'mh-'+str(count or 4)
    if ds=='Meta-World':
        tags=[x for x in ctx if x.startswith(('mt','ml','r3m'))]
        return (tags[0] if tags else 'tasks-'+str(count or 'reported'))+'-'+kind
    if ds=='VLABench':
        n=count
        if not n:
            m=re.search(r'(?<!\d)(10|3)\s*(?:原子任务|任务)',str(track.get('name','')))
            n=int(m.group(1)) if m else None
        return kind+'-'+str(n or 'reported')
    if ds=='ActionCache (real)':
        task=next((x for x in ctx if x.startswith('task-')),'task-reported')
        return kind+'-'+task
    # Generic fallback: column schema + reliable task count + true evaluation-context guards.
    return kind+'-'+hashlib.sha256('|'.join(cols).encode()).hexdigest()[:10]+'-'+str(count or 'na')+(('-'+'-'.join(ctx)) if ctx else '')

PROFILE_SCHEMA_VERSION=1

def protocol_profile(track):
    """Return the structured evaluation-only identity used to control Setting growth.

    Hard identity fields answer the evaluation question. Training data, optimization
    recipe, base model, checkpoint choice, paper/source and author-specific reporting
    prose are deliberately excluded so they cannot create duplicate Settings.
    """
    scope=dataset_scope(track)
    metric='chain-average-length' if track['dataset']=='CALVIN' and scope.startswith('chain-average-length') else metric_class(track['metric'])
    return {
      'schemaVersion':PROFILE_SCHEMA_VERSION,
      'benchmark':track['dataset'],
      'taskScope':scope,
      'taskCount':task_count(track),
      'metric':metric,
      'unit':track['unit'],
      'direction':track['direction'],
      'columns':list(canon_columns(track['columns'])),
      'conditions':list(eval_context(track)),
    }

def profile_identity(profile):
    """Stable hard dimensions. Adding report metadata must not change this tuple."""
    return (
      profile['benchmark'],profile['taskScope'],profile['metric'],
      profile['unit'],profile['direction']
    )

def protocol_fingerprint(track):
    """Short stable fingerprint for the normalized evaluation question."""
    profile=protocol_profile(track)
    raw='|'.join(map(str,profile_identity(profile)))
    return 'ep1-'+hashlib.sha256(raw.encode()).hexdigest()[:12]

def protocol_compatibility(left,right):
    """Classify two tracks without turning every reporting difference into a Setting.

    incompatible: different hard evaluation identity;
    partial: same question but different known task/column coverage;
    exact: same normalized structured profile;
    compatible: same hard identity with only soft/reporting differences.
    """
    a,b=protocol_profile(left),protocol_profile(right)
    if profile_identity(a)!=profile_identity(b):return 'incompatible'
    if a['columns']!=b['columns']:return 'partial'
    if a['taskCount'] is not None and b['taskCount'] is not None and a['taskCount']!=b['taskCount']:return 'partial'
    if a==b:return 'exact'
    return 'compatible'

def evaluation_key(track):
    return profile_identity(protocol_profile(track))

def scope_label(track,scope):
    ds=track['dataset'];kind=metric_label(track['metric'])
    special={
      ('RoboTwin','50-clean-random'):'50 Tasks · Clean + Random',
      ('RoboTwin','jepa-wam-20'):'JEPA-WAM · 20 项子集 · Clean + Random',
      ('RoboTwin','50-clean-only'):'50 Tasks · Clean-only',
      ('RoboTwin','50-easy-hard'):'50 Tasks · Easy / Hard',
      ('LIBERO','standard40'):'Standard 40 Tasks · Four Suites',
      ('LIBERO','plus'):'LIBERO-Plus',
      ('LIBERO','pro'):'LIBERO-PRO',
      ('RoboCasa','24-main'):'24 Atomic Tasks',
      ('RoboCasa','5-composite'):'5 Composite Tasks',
      ('LIBERO','safety-24'):'24 Selected Tasks · Safety / Hazard',
      ('LIBERO','training-fractions-40'):'Training-data Fractions · Source Experiment',
      ('RoboTwin','gam-reported-50'):'GAM-specific 50-task Report',
      ('RoboCasa365','50-main-pretraining-kitchens'):'50 Tasks · Pretraining Kitchens',
      ('RoboCasa365','50-main-target-kitchens'):'50 Tasks · Target Kitchens',
      ('LIBERO','long10'):'Long-Horizon 10 Tasks',
      ('LIBERO','three-suites'):'Three Suites',
      ('CALVIN','chain-average-length'):'Five-task Chain · Average Length',
      ('CALVIN','chain-average-length-enriched'):'Five-task Chain · Enriched Instructions',
      ('RLBench','18-main'):'18 Tasks',
      ('RLBench','74-single'):'74 Tasks',
      ('CALVIN','hard-100-length'):'harD 困难子集 · 平均完成长度',
      ('CALVIN','hard-100-prefix'):'harD 困难子集 · 100 条序列',
      ('DexJoCo','dual-5'):'双臂 · 5 项',
      ('DexJoCo','single-6'):'单臂 · 6 项',
      ('LIBERO','h100-p50-eager-bs1'):'H100 · Batch 1 · P50',
      ('LIBERO','three-suites-60'):'Spatial / Object / Long · 60 回合',
      ('LIBERO-PRO','macro-1510'):'四类宏平均 · 1,510 回合',
      ('LIBERO-PRO','macro-7900'):'四类宏平均 · 7,900 回合',
      ('LIBERO-PRO','object-80'):'Object 子集 · 80 回合',
      ('LIBERO-Plus','balanced-1400'):'七类均衡 · 1,400 回合',
      ('LIBERO-Plus','original-instructions'):'原任务指令',
      ('LIBERO-Plus','plus-sft'):'专项微调 · 七类扰动',
      ('LIBERO-Plus','released-instructions'):'随包发布指令',
      ('LIBERO-Plus','seven-dimension-target-trained'):'专项训练 · 七类宏平均',
      ('LIBERO-Plus','weighted-10030'):'按回合加权 · 10,030 回合',
      ('LIBERO-Plus','zero-seven-macro'):'直接迁移 · 七类宏平均',
      ('RoboCasa365','atomic-composite-split-training'):'原子与组合 · 分组训练',
      ('RoboCasa365','composite-32-h5'):'组合任务 · 32 项',
      ('RoboDojo','54-unseen-layout-zero'):'54 项 · 留出布局',
      ('RoboDojo','core-34-one-shot'):'单例示范 · 核心 34 项',
      ('RoboDojo','open8-and-five'):'开放 8 项与五类平均',
      ('RoboDojo','shared-22'):'交集 · 22 项',
      ('RoboDojo','two-task-328'):'两项双臂 · 328 回合',
      ('RoboTwin','diagnostic-10-clean'):'10 项诊断 · Clean',
      ('RoboTwin','discrete-2b-ablation'):'离散 2B 对照',
      ('RoboTwin','h100-p50-eager-bs1'):'H100 · Batch 1 · P50',
      ('RoboTwin','held-out-five'):'跨本体留出 · 5 项',
      ('Twin-DAgger real','peg'):'插孔',
      ('Twin-DAgger real','pick'):'抓放',
      ('Twin-DAgger real','sort'):'分类',
      ('CALVIN', 'simvla2-length'):'ABC → D · 平均链长',
      ('CALVIN', 'simvla2-prefix'):'ABC → D · 连续成功',
      ('DexJoCo', 'eight-3seeds'):'八项 · 三种子均值',
      ('DexJoCo', 'eight-tasks'):'八项 · 任务明细',
      ('LIBERO', 'adapt-heads'):'Spatial · 固定骨干 40k 步',
      ('LIBERO', 'adapt-rft'):'ADAPT-M · 强化微调',
      ('LIBERO', 'adapt-sft'):'ADAPT-M · 监督微调',
      ('LIBERO', 'demo-overall'):'语义后训练 · 40 项总体',
      ('LIBERO', 'far-control'):'冻结视觉 · 400 / 700 步',
      ('LIBERO', 'far-latency'):'冻结视觉 · H100 · 端到端 P50',
      ('LIBERO', 'loopq-1bit'):'π0.5 · 一比特',
      ('LIBERO', 'loopq-2bit'):'π0.5 · 两比特',
      ('LIBERO', 'nat-hand'):'动作分词 · 人手训练',
      ('LIBERO', 'nat-long'):'动作分词 · Long',
      ('LIBERO', 'replay-50'):'按任务检索 · 每项 50 次',
      ('LIBERO-Goal-Switch', 'cas-st'):'自训练与更晚切换',
      ('LIBERO-Goal-Switch', 'cas-switch'):'途中切换 · 四个时点',
      ('LIBERO-MOR', 'mor-blur'):'运动模糊',
      ('LIBERO-MOR', 'mor-delay'):'执行延迟 · 1 / 3 / 5 步',
      ('LIBERO-MOR', 'mor-domains'):'五类干预',
      ('LIBERO-MOR', 'mor-overall'):'原始与扰动',
      ('LIBERO-MOR', 'mor-pose'):'相机位姿偏移',
      ('LIBERO-Para', 'para-systems'):'语义改写',
      ('LIBERO-Plus', 'ego-scaled'):'第一视角预训练 · 17,500 小时',
      ('LIBERO-Plus', 'geo-seven'):'深度监督 · 七种扰动',
      ('LIBERO-Plus', 'homeward-camera'):'视角恢复 · 1,599 变体',
      ('LIBERO-Plus', 'homeward-oracle'):'几何诊断 · Goal / Long',
      ('LIBERO-Plus', 'loopq-gr-two'):'GR00T · 两比特 · 相机与初态',
      ('LIBERO-Plus', 'loopq-pi-two'):'π0.5 · 两比特 · 相机与初态',
      ('ManipScope', 'manip-agents'):'代理 · 240 回合',
      ('ManipScope', 'manip-l2'):'L2 · 29 场景',
      ('ManipScope', 'manip-l3'):'L3 · 10 场景',
      ('ManipScope', 'manip-policies'):'策略 · 4,800 回合',
      ('Meta-World', 'nat-four'):'动作分词 · 选四项',
      ('RMBench', 'demo-ten'):'十项 · 每项 20 次',
      ('RMBench', 'multi-four'):'多次记忆四项',
      ('RMBench', 'official-nine'):'官方九项 · 单次与多次记忆',
      ('ReOPD real', 'hil-object'):'更换物体 · 四项',
      ('ReOPD real', 'hil-origin'):'原场景 · 四项',
      ('ReOPD real', 'hil-summary'):'原场景与泛化',
      ('RoboCasa', 'nat-four'):'动作分词 · 选四项',
      ('RoboDojo', 'aog-dev'):'开发集 · 210 回合',
      ('RoboDojo', 'aog-full'):'五类宏平均 · 2,100 回合',
      ('RoboDojo', 'aog-full-score'):'五类宏平均 · 2,100 回合',
      ('RoboDojo', 'atom-six'):'Atom · 泛化拆分',
      ('RoboDojo', 'atom-six-score'):'Atom · 泛化拆分',
      ('RoboDojo', 'ego-dojo'):'第一视角 · 6,300 回合',
      ('RoboDojo-Mirror', 'mirror-grasp'):'三项 · 桌面反射',
      ('RoboDojo-Mirror', 'mirror-progress'):'八项 · 镜面干扰',
      ('RoboDojo-Mirror', 'mirror-sim'):'八项 · 镜面干扰',
      ('RoboMemArena', 'arena26-csr'):'26 项 · 子任务',
      ('RoboMemArena', 'arena26-tsr'):'26 项 · 整任务',
      ('RoboMemArena', 'atom-csr'):'Atom · 累计阶段',
      ('RoboMemArena', 'atom-tsr'):'Atom · 整任务',
      ('RoboMimic', 'nat-four'):'动作分词 · 选四项',
      ('RoboMimic', 'recall-square'):'Square · PH / MH',
      ('RoboTwin', 'adapt-six'):'双臂六项 · 每项 100 次',
      ('RoboTwin', 'c2r-2500'):'干净训练 · 2,500 条',
      ('RoboTwin', 'c2r-ling'):'LingBot-VA · 干净训练',
      ('RoboTwin', 'clean-only'):'GC-WAM · 干净训练',
      ('RoboTwin', 'demo-clean-replay'):'干净示范检索 · 每项 10 次',
      ('RoboTwin', 'dexwac-bon'):'低于 85% 时四选一',
      ('RoboTwin', 'ego-scaled'):'第一视角预训练 · 17,500 小时',
      ('RoboTwin', 'far-full'):'冻结视觉 · 全量训练',
      ('RoboTwin', 'far-latency'):'冻结视觉 · H100 · 端到端 P50',
      ('RoboTwin', 'full-27500'):'全量训练 · 27,500 条',
      ('RoboTwin', 'morph-15'):'五种本体 · 15 项',
      ('RoboTwin', 'morph-first'):'五种本体 · 第 1–8 项',
      ('RoboTwin', 'morph-rest'):'五种本体 · 第 9–15 项',
      ('RoboTwin', 'pyrua-zero'):'零样本代理 · 245 有效回合',
      ('RoboTwin', 'reopd-twelve'):'分任务训练 · 12 项',
      ('RoboTwin', 'sgcr-clean'):'反事实增强 · 干净训练',
      ('RoboTwin', 'sgcr-factor'):'DM0.5 · 单项扰动',
      ('RoboTwin', 'simvla2-twin'):'SimVLA 2.0 · Easy / Hard',
      ('SGCR real', 'clean'):'原场景',
      ('SGCR real', 'unseen'):'新干扰物',
      ('SimplerEnv', 'bridge-loopq'):'Bridge · 840 回合',
      ('UniVTAC', 'tacinno-six'):'六项 · 视触觉',
      ('RMBench-Delta', 'rm-tsr'):'五项 · 整任务',
      ('RMBench-Delta', 'rm-recovery'):'五项 · 无空抓',
      ('RoboMemArena-Delta', 'ram-tsr'):'八项 · 整任务',
      ('RoboMemArena-Delta', 'ram-recovery'):'八项 · 无空抓',
      ('RoboRAM real', 'real-tsr'):'六项 · 整任务',
      ('RoboRAM real', 'real-recovery'):'六项 · 无空抓',
      ('RoboTwin', 'wmh-15'):'Motus · 十五项',
      ('RoboTwin', 'wmh-seven'):'Motus · 七项',
      ('RoboCasa', 'wmh-eight'):'Cosmos-Policy · 八项',
      ('LIBERO', 'gap-exposure'):'匹配观测次数 · 1.2 秒',
      ('LIBERO', 'gap-width'):'动作缺口宽度与覆盖率',
      ('RoboTwin', 'ego-gaps'):'第一视角缺标 · 十项',
    }
    base=special.get((ds,scope))
    if base:
        if ds=='CALVIN' and scope.startswith('chain-average-length'):return f'{ds} · {base}'
        return f'{ds} · {base} · {kind}'
    count=task_count(track)
    if count:return f'{ds} · {count} Tasks · {kind}'
    cols=[str(c) for c in track['columns'] if canon_col(c) not in {'average','total','overall'}]
    detail=' / '.join(cols[:3])+((' / …') if len(cols)>3 else '')
    return f'{ds} · {detail} · {kind}' if detail else f'{ds} · {kind}'

def training_identity(value):
    raw=str(value or '').strip();n=norm(raw)
    if not n or any(marker in n for marker in UNKNOWN_MARKERS):return None
    segments=[seg.strip(' ,，:：') for seg in re.split(r'[;；。]\s*',raw) if seg.strip()]
    kept=[]
    for seg in segments:
        if not DATA_CUES.search(seg):continue
        parts=[p.strip() for p in re.split(r'(?<!\d)[,，]|[,，](?!\d)|、',seg) if p.strip()];data_parts=[]
        for part in parts:
            if RECIPE_CUES.search(part) and data_parts:break
            if DATA_CUES.search(part) or not data_parts:data_parts.append(part)
        candidate='，'.join(data_parts).strip()
        if candidate and candidate not in kept:kept.append(candidate)
    return '；'.join(kept) if kept else None

def training_option(row):
    identity=training_identity(row.get('trainingData'))
    if identity:
        key='data-'+hashlib.sha256(norm(identity).encode()).hexdigest()[:12]
        return key,identity,True
    key='unknown-'+row['paperId']
    return key,'训练数据未完整披露 · '+row['paperId'],False

def build_settings(tracks,results):
    trackmap={t['id']:t for t in tracks}
    superseded={r['supersedes'] for r in results if r.get('evidence')=='checked' and r.get('supersedes')}
    accepted=[r for r in results if r.get('evidence')=='checked' and r['id'] not in superseded]
    groups={};track_order={t['id']:i for i,t in enumerate(tracks)};result_order={r['id']:i for i,r in enumerate(results)}
    for row in accepted:
        track=trackmap[row['trackId']];key=evaluation_key(track)
        groups.setdefault(key,[]).append(row)
    settings=[]
    for key,rows in groups.items():
        dataset,scope,metric,unit,direction=key
        rows=sorted(rows,key=lambda r:result_order[r['id']])
        member_tracks=sorted({r['trackId'] for r in rows},key=lambda tid:track_order[tid])
        candidates=[trackmap[tid] for tid in member_tracks];primary=candidates[0]
        primary_rows=[r for r in rows if r.get('displayTier','primary')=='primary']
        column_meta={}
        for candidate in candidates:
            for col in candidate['columns']:
                definition=candidate.get('columnSpecs',{}).get(col,{'unit':candidate['unit'],'direction':candidate['direction']})
                if col in column_meta and column_meta[col]!=definition:
                    raise ValueError('Conflicting units/directions within Setting '+str(key)+': '+col)
                column_meta[col]=definition
        columns=[]
        for t in candidates:
            for col in t['columns']:
                if col not in columns:columns.append(col)
        option_counts=Counter();option_meta={};training_by_result={}
        for row in rows:
            oid,label,known=training_option(row);training_by_result[row['id']]=oid;option_counts[oid]+=1;option_meta[oid]=(label,known)
        training_options=[{'id':oid,'label':option_meta[oid][0],'known':option_meta[oid][1],'count':option_counts[oid]} for oid in option_counts]
        split_values={norm(t['split']) for t in candidates};protocol_values={norm(t['protocol']) for t in candidates}
        digest=hashlib.sha256('|'.join(map(str,key)).encode()).hexdigest()[:12]
        settings.append({
          'id':'setting-'+slug(dataset)+'-'+slug(scope)+'-'+digest,
          'dataset':dataset,'evalId':'auto:'+scope,'name':scope_label(primary,scope),
          'tasks':primary['tasks'],
          'split':primary['split'] if len(split_values)==1 else '多来源评测描述；详见各行 Evidence',
          'metric':primary['metric'],'unit':unit,'direction':direction,'columns':columns,
          'protocol':primary['protocol'] if len(protocol_values)==1 else '同一 Evaluation Setting；来源论文的回合数、种子或报告细节可能不同，详见各行 Evidence。',
          'trackIds':member_tracks,'resultIds':[r['id'] for r in rows],
          'resultCount':len(rows),'paperCount':len({r['paperId'] for r in rows}),
          'paperIds':list(dict.fromkeys(r['paperId'] for r in rows)),
          'methodCount':len({norm(r['method']) for r in rows}),'primaryTrackId':primary['id'],
          'trainingOptions':training_options,'trainingByResult':training_by_result,
          'columnMeta':column_meta,
          'qualityKind':primary.get('qualityKind','benchmark'),
          'primaryResultCount':len(primary_rows),
          'primaryPaperCount':len({r['paperId'] for r in primary_rows}),
          'latestReportVerifiedAt':max((r.get('verifiedAt') or '' for r in rows),default='') or None,
          'methodNames':list(dict.fromkeys(r['method'] for r in rows))
        })
    settings.sort(key=lambda s:(track_order[s['primaryTrackId']],s['id']))
    return settings

# materialize evaluation-only settings

# refresh evaluation-only settings

# final evaluation-only setting refresh
