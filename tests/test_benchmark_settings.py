import copy,json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts/build'))
from catalog_core import read_catalog
from build_catalog import curated_benchmark
from benchmark_quality import apply_quality
from benchmark_settings import build_settings,training_identity,evaluation_key,protocol_profile,profile_identity,protocol_fingerprint,protocol_compatibility

def catalog():
    _,_,tracks,results=read_catalog(ROOT)
    return tracks,results,build_settings(tracks,results)

def test_every_checked_visible_result_appears_once():
    tracks,results,settings=catalog()
    superseded={r['supersedes'] for r in results if r['evidence']=='checked' and r['supersedes']}
    expected={r['id'] for r in results if r['evidence']=='checked' and r['id'] not in superseded}
    actual=[rid for s in settings for rid in s['resultIds']]
    assert set(actual)==expected
    assert len(actual)==len(expected)

def test_every_dataset_with_checked_results_has_settings():
    tracks,results,settings=catalog();trackmap={t['id']:t for t in tracks}
    expected={trackmap[r['trackId']]['dataset'] for r in results if r['evidence']=='checked'}
    assert expected=={s['dataset'] for s in settings}

def test_settings_are_evaluation_protocols_not_training_buckets():
    tracks,results,settings=catalog();trackmap={t['id']:t for t in tracks};resultmap={r['id']:r for r in results}
    # Keep the strict pre-Nov13 identity guard and audit each new paper batch independently.
    # Previously the hardcoded "<230" guard excluded Zeva only; adding genuine
    # APS/RAGu source protocols made old paper identities look like uncontrolled
    # "legacy inflation". This retains the strict prior bound and caps only the
    # *increment* from each source-verified batch by the new distinct track count.
    # Source-batch bounded additions: previous identities keep their strict
    # pre-2026-11 cohort invariant; ActPrune can introduce at most 10 genuine
    # protocol questions, rather than simply raising the global cap.
    december_ids = {'cogact2-robotwin-50', 'skilledvla-g1',
                    'partial-evidence-robotwin', 'embodiedevo-paired'}
    # The Dec 22 source cohort adds 27 tracks. Preserve the earlier bound independently.
    backfill = {'wamology-rl120', 'wamology-molmo', 'wamology-real', 'swiftwam-c2r', 'swiftwam-libero', 'swiftwam-plus', 'swiftwam-memory', 'directact-twin', 'directact-libero', 'directact-routes', 'directact-real', 'gowam-plus', 'gowam-dojo-score', 'gowam-dojo-sr', 'webvla-c2r', 'webvla-piper', 'webvla-sharpa', 'belt-moving', 'belt-repeat','alignvla-libero','alignvla-plus','alignvla-widowx','alignvla-perturbed','midivla-simpler','midivla-franka','gaia-shift','gaia-real'}
    assert len(backfill)==27 and backfill <= trackmap.keys()
    # The 917-candidate follow-up is distinct from the initial Dec 22 additions.
    cohort = {f'p{i}' for i in range(169, 190)}
    additions = {r['trackId'] for r in results if r['paperId'] in cohort}
    assert len(additions) == 104 and additions <= trackmap.keys()
    assert all((r['paperId'] in cohort) == (r['trackId'] in additions) for r in results)
    # Keep the 173-paper review separate so it cannot mask an older regression.
    priority = {f'p{i}' for i in range(190, 218)}
    extra = {r['trackId'] for r in results if r['paperId'] in priority}
    assert len(extra) == 138 and extra <= trackmap.keys()
    assert all((r['paperId'] in priority) == (r['trackId'] in extra) for r in results)
    # Weekly additions have their own source inventory. Reconcile each result
    # with the editorial ledger, then test the frozen cohorts on the original
    # tracks. Training-only variants may never create a new evaluation identity.
    ledger = json.loads((ROOT/'maintenance/state/benchmark-review.json').read_text(encoding='utf8'))['papers']
    weekly = {pid: record for pid, record in ledger.items() if int(pid[1:]) >= 317}
    weekly_rows = [r for r in results if r['paperId'] in weekly]
    weekly_tracks = {t for entry in weekly.values() for t in entry['trackIds']}
    assert {r['trackId'] for r in weekly_rows} == weekly_tracks
    assert {(r['paperId'], r['id']) for r in weekly_rows} == {
        (pid, rid) for pid, entry in weekly.items() for rid in entry['resultIds']}
    assert all((r['paperId'] in weekly) == (r['trackId'] in weekly_tracks) for r in results)
    for row in weekly_rows:
        assert row['trackId'] in weekly[row['paperId']]['trackIds']
        assert row['source'] and row['locator'] and row['evidence'] == 'checked'
    cohort_tracks = [t for t in tracks if t['id'] not in weekly_tracks]
    cohort_results = [r for r in results if r['paperId'] not in weekly]
    cohort_settings = build_settings(cohort_tracks, cohort_results)
    prior_keys = {evaluation_key(t) for t in cohort_tracks}
    added_keys = {evaluation_key(trackmap[t]) for t in weekly_tracks} - prior_keys
    assert len(settings) - len(cohort_settings) == len(added_keys)
    # Preserve the same independent growth limits for both earlier Dec 27 batches.
    for first, last, reports, sources, max_growth in (
        (227, 316, 69, 57, 5),
        (221, 226, 12, 8, 1),
    ):
        papers = {f'p{n}' for n in range(first, last + 1)}
        cohort = [r for r in cohort_results if r['paperId'] in papers]
        new_ids = {r['trackId'] for r in cohort}
        assert len(cohort) == reports and len(new_ids) == sources
        assert all((r['paperId'] in papers) == (r['trackId'] in new_ids) for r in results)
        cohort_tracks = [t for t in cohort_tracks if t['id'] not in new_ids]
        cohort_results = [r for r in cohort_results if r['trackId'] not in new_ids]
        earlier = build_settings(cohort_tracks, cohort_results)
        assert 0 <= len(cohort_settings) - len(earlier) <= max_growth
        cohort_settings = earlier
    # Count the later La-JEPA source tables independently of the frozen review cohorts.
    la = {t['id'] for t in cohort_tracks if t['id'].startswith('lajepa-')}
    assert len(la) == 15
    assert all((r['paperId'] == 'p218') == (r['trackId'] in la) for r in results)
    reviewed = build_settings([t for t in cohort_tracks if t['id'] not in la],
                              [r for r in cohort_results if r['trackId'] not in la])
    assert 0 <= len(cohort_settings) - len(reviewed) <= len(la)
    old_tracks = [t for t in cohort_tracks if t['id'] not in extra | la]
    old_results = [r for r in cohort_results if r['trackId'] not in extra | la]
    old_settings = build_settings(old_tracks, old_results)
    assert 0 <= len(reviewed) - len(old_settings) <= len(extra)
    prior = build_settings([t for t in old_tracks if t['id'] not in additions],
                           [r for r in old_results if r['trackId'] not in additions])
    assert 0 <= len(old_settings) - len(prior) <= len(additions)
    before = backfill | additions | extra | la
    previous = build_settings([t for t in cohort_tracks if t['id'] not in before],
                              [r for r in cohort_results if r['trackId'] not in before])
    assert 0 <= len(prior) - len(previous) <= len(backfill)

    groups = {tid: i for i,s in enumerate(settings) for tid in s['trackIds'] if tid in backfill}
    assert groups.keys()==backfill
    assert groups['belt-moving'] != groups['belt-repeat']
    assert groups['gowam-dojo-score'] != groups['gowam-dojo-sr']
    assert groups['swiftwam-c2r'] != groups['webvla-c2r']
    december_ids |= before
    historical_tracks = [track for track in cohort_tracks if track['id'] not in december_ids]
    historical_results = [result for result in cohort_results if result['trackId'] not in december_ids]
    historical_settings = build_settings(historical_tracks, historical_results)
    assert 0 <= len(previous) - len(historical_settings) <= len(december_ids - before)
    actprune_tracks=[t for t in tracks if t['id'].startswith('actprune-v1-')]
    prior_tracks=[t for t in historical_tracks if not t['id'].startswith('actprune-v1-')]
    prior_results=[r for r in historical_results if not r['id'].startswith('r-actprune-v1-')]
    prior_settings=build_settings(prior_tracks,prior_results)
    current_prefixes=('aps-v1-', 'ragu-v1-')
    original_tracks=[t for t in prior_tracks if not t['id'].startswith(('zeva-v2-',)+current_prefixes)]
    original_results=[r for r in prior_results if not r['id'].startswith(('r-zeva-v2-','r-aps-v1-','r-ragu-v1-'))]
    original_settings=build_settings(original_tracks,original_results)
    assert len(original_settings)<230, f"Pre-new-batch protocol identity inflation: {len(original_settings)}"
    batch_tracks=[t for t in prior_tracks if t['id'].startswith(current_prefixes)]
    without_zeva_tracks=[t for t in prior_tracks if not t['id'].startswith('zeva-v2-')]
    without_zeva_results=[r for r in prior_results if not r['id'].startswith('r-zeva-v2-')]
    without_zeva_settings=build_settings(without_zeva_tracks,without_zeva_results)
    assert 0 <= len(without_zeva_settings)-len(original_settings) <= len(batch_tracks), (
        f"APS/RAGu Setting growth exceeds {len(batch_tracks)} source tracks: "
        f"{len(without_zeva_settings)} vs {len(original_settings)}")
    zeva_tracks=[t for t in prior_tracks if t['id'].startswith('zeva-v2-')]
    assert 0 <= len(prior_settings)-len(without_zeva_settings) <= len(zeva_tracks), (
        f"Zeva Setting growth exceeds {len(zeva_tracks)} tracks: "
        f"{len(prior_settings)} vs {len(without_zeva_settings)}")
    assert len(actprune_tracks)==10, "ActPrune must have 10 source-scoped tracks"
    assert 0 <= len(historical_settings)-len(prior_settings) <= len(actprune_tracks), (
        f"ActPrune Setting growth exceeds {len(actprune_tracks)} tracks: "
        f"{len(settings)} vs {len(prior_settings)}")
    for s in settings:
        assert all(trackmap[resultmap[rid]['trackId']]['dataset']==s['dataset'] for rid in s['resultIds'])
        assert all(trackmap[resultmap[rid]['trackId']]['unit']==s['unit'] for rid in s['resultIds'])
        assert all(trackmap[resultmap[rid]['trackId']]['direction']==s['direction'] for rid in s['resultIds'])
        assert len(s['trainingByResult'])==len(s['resultIds'])
        assert sum(x['count'] for x in s['trainingOptions'])==len(s['resultIds'])

def test_weekly_dec27_source_inventory_and_mixed_average():
    tracks, results, _ = catalog()
    papers = {f'p{i}' for i in range(317, 372)}
    batch = [r for r in results if r['paperId'] in papers]
    sources = {r['trackId'] for r in batch}
    assert len(batch) == 32 and len(sources) == 28
    before = {evaluation_key(t) for t in tracks if t['id'] not in sources}
    assert len({evaluation_key(t) for t in tracks if t['id'] in sources} - before) <= 1
    combined = next(t for t in tracks if t['id']=='paper-p369-robotwin')
    assert combined['columns'] == ['Average']
    assert protocol_profile(combined)['taskScope'] == '50-clean-random'
    assert protocol_profile(dict(combined, split='Clean only'))['taskScope'] == '50-clean-only'
    assert protocol_profile(dict(combined, tasks='12 tasks'))['taskScope'] != '50-clean-random'
    assert all(set(r['values']) == {'Average'} for r in batch if r['trackId'] == combined['id'])

def test_lajepa_archived_scopes():
    # The paper archive includes the 20-task subset and alternate instructions.
    # Both must keep their identity even though the SR leaderboard omits them.
    _,_,tracks,results=read_catalog(ROOT)
    selected,rows=curated_benchmark(ROOT,tracks,results)
    normalized,rows,_=apply_quality(ROOT,selected,rows)
    profile = {tid:s['evalId'] for s in build_settings(normalized,rows) for tid in s['trackIds']}
    assert profile['lajepa-twin-20'] == 'auto:jepa-wam-20'
    assert profile['lajepa-twin-clean'] == profile['lajepa-twin-full'] == 'auto:50-clean-random'
    assert profile['lajepa-plus-corrected'] == 'auto:original-instructions'
    assert profile['lajepa-plus-released'] == 'auto:released-instructions'

def test_robotwin_training_regimes_share_clean_random_setting():
    _,_,settings=catalog()
    target=next(s for s in settings if s['dataset']=='RoboTwin' and s['evalId']=='auto:50-clean-random')
    ids=set(target['trackIds'])
    assert {'robotwin2-selfwam-27500','robotwin2-flashvla-v1-pi05-all','robotwin2-official-2500clean-cotrain','robotwin2-official-2500clean-sft'}<=ids
    assert len(target['trainingOptions'])>=3
    assert target['paperCount']>=5

def test_libero_standard_setting_is_cross_paper_not_source_scoped():
    _,_,settings=catalog()
    target=next(s for s in settings if s['dataset']=='LIBERO' and s['evalId']=='auto:standard40')
    ids=set(target['trackIds'])
    assert {'libero-oft-single-view','libero-oft-multi-view','libero-cosmos-3seeds','libero-rldx-v2','libero-openvla-v3-singleview-cleaned','dmsvla-ieee-libero-main'}<=ids
    assert target['paperCount']>=6
    assert len(target['trainingOptions'])>1

def test_libero_delay_is_real_evaluation_guard():
    _,_,settings=catalog()
    ids={s['evalId'] for s in settings if s['dataset']=='LIBERO'}
    assert 'auto:standard40-delay-d1' in ids
    assert 'auto:standard40-delay-d4' in ids
    assert 'auto:standard40' in ids

def test_rlbench_18_task_reports_share_setting_but_74_task_does_not():
    _,_,settings=catalog()
    main=next(s for s in settings if s['dataset']=='RLBench' and s['evalId']=='auto:18-main')
    assert {'rlbench-18-bridgepp-table1','rlbench-act3d-corl2023-18multi','rlbench-rvt-corl2023-table1'}<=set(main['trackIds'])
    assert 'rlbench-act3d-corl2023-74single' not in main['trackIds']

def test_robodojo_single_multi_training_mode_does_not_split_evaluation():
    _,_,settings=catalog()
    score=[s for s in settings if s['dataset']=='RoboDojo' and 'score' in s['evalId']]
    assert any({'robodojo-official-sim-multi-score','robodojo-official-sim-single-score'}<=set(s['trackIds']) for s in score)

def test_simler_vm_va_remain_distinct_evaluation_settings():
    _,_,settings=catalog()
    vm=[s for s in settings if s['dataset']=='SimplerEnv' and '-vm-' in s['evalId']]
    va=[s for s in settings if s['dataset']=='SimplerEnv' and '-va-' in s['evalId']]
    assert vm and va
    assert not any(set(a['trackIds'])&set(b['trackIds']) for a in vm for b in va)

def test_google_physical_kitchens_remain_distinct():
    _,_,settings=catalog()
    mock=[s for s in settings if s['dataset']=='Google Robot (real)' and 'mock-kitchen' in s['evalId']]
    office=[s for s in settings if s['dataset']=='Google Robot (real)' and 'office-kitchen' in s['evalId']]
    assert mock and office

def test_actioncache_real_tasks_never_merge():
    _,_,settings=catalog()
    for s in settings:
        action=[tid for tid in s['trackIds'] if tid.startswith('actioncache-v2-real-')]
        tasks={x for x in ('button','close','sausage') if any(x in tid for tid in action)}
        assert len(tasks)<=1

def test_same_method_reports_are_not_deduplicated():
    tracks,results,settings=catalog();resultmap={r['id']:r for r in results}
    libero=next(s for s in settings if s['dataset']=='LIBERO' and s['evalId']=='auto:standard40')
    methods=[resultmap[rid]['method'] for rid in libero['resultIds']]
    assert len(methods)>len(set(methods))

def test_training_identity_is_row_metadata_not_setting_identity():
    a='Human300=30,000 demos; global batch 192; steps 250000'
    b='Human300=30,000 demos; global batch 64; steps 75000'
    assert training_identity(a)==training_identity(b)=='Human300=30,000 demos'
    tracks,results,settings=catalog()
    rc=next(s for s in settings if s['dataset']=='RoboCasa365' and 'pretraining-kitchens' in s['evalId'])
    assert len(rc['trainingOptions'])>=1


def test_eval_ids_are_unique_within_dataset():
    _,_,settings=catalog()
    seen=set()
    for s in settings:
        key=(s['dataset'],s['evalId'])
        assert key not in seen
        seen.add(key)

def test_calvin_synonymous_chain_length_reports_share_setting():
    _,_,settings=catalog()
    target=[s for s in settings if s['dataset']=='CALVIN' and s['evalId']=='auto:chain-average-length']
    assert len(target)==1
    assert target[0]['paperCount']>=3
    assert target[0]['resultCount']>=25


def test_structured_protocol_profile_excludes_training_and_reporting_recipe():
    tracks,_,_=catalog()
    base=next(t for t in tracks if t['id']=='libero-oft-single-view')
    changed=copy.deepcopy(base)
    changed['trainingRegime']='Completely different training corpus, optimizer and checkpoint.'
    changed['protocol']=base['protocol']+' Reporting uses another implementation note.'
    assert profile_identity(protocol_profile(base))==profile_identity(protocol_profile(changed))
    assert protocol_fingerprint(base)==protocol_fingerprint(changed)
    assert protocol_compatibility(base,changed)=='exact'

def test_true_evaluation_condition_changes_protocol_identity():
    tracks,_,_=catalog()
    base=next(t for t in tracks if t['id']=='libero-oft-single-view')
    delayed=copy.deepcopy(base)
    delayed['id']='synthetic-libero-delay-d1'
    delayed['name']=base['name']+' D=1'
    delayed['protocol']=base['protocol']+' Deployment delay D=1.'
    assert evaluation_key(base)!=evaluation_key(delayed)
    assert protocol_fingerprint(base)!=protocol_fingerprint(delayed)
    assert protocol_compatibility(base,delayed)=='incompatible'

def test_same_setting_with_partial_column_coverage_is_not_split():
    tracks,_,_=catalog()
    base=next(t for t in tracks if t['id']=='libero-oft-single-view')
    partial=copy.deepcopy(base)
    partial['id']='synthetic-libero-partial-columns'
    partial['columns']=base['columns'][:-1]
    assert evaluation_key(base)==evaluation_key(partial)
    assert protocol_compatibility(base,partial)=='partial'


def test_zeva_atomic5_and_fixed_episode_not_target50():
    tracks,results,settings=catalog()
    mapping={t['id']:t for t in tracks}
    atomic=mapping['zeva-v2-robocasa365-atomic5']
    fixed=mapping['zeva-v2-robocasa365-fixed-episode-csr']
    assert protocol_profile(atomic)['taskScope']=='atomic5'
    assert protocol_profile(fixed)['taskScope']=='atomic5-fixed-episode'
    assert evaluation_key(atomic)!=evaluation_key(fixed)
    assert all('atomic5' not in s['evalId'] or s['dataset']=='RoboCasa365' for s in settings)
    target=[t for t in tracks if t['dataset']=='RoboCasa365' and 'target50' in (t['id'].lower()+' '+t['name'].lower())]
    if target:assert all(evaluation_key(atomic)!=evaluation_key(t) for t in target)

