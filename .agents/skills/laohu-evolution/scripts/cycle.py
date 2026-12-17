"""Local development journal. Relative evidence paths resolve from this project."""
import argparse, hashlib, json, re, sys, os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4]
def local(name):
    p=Path(name)
    if p.is_absolute() or '..' in p.parts or not p.parts:
        raise ValueError('证据须为项目内相对路径')
    f=ROOT/p
    if f.resolve()!=f or not f.is_file():
        raise ValueError('证据缺失或重定向 '+name)
    return hashlib.sha256(f.read_bytes()).hexdigest()
def check(data):
    for key in ('goal','stage','next','id','decision','baseline'):
        if not isinstance(data.get(key),str) or not data[key].strip():
            raise ValueError('缺少 '+key)
    for key in ('protected','human','hypotheses','unknown','evidence'):
        if not isinstance(data.get(key),list) or not all(isinstance(s,str) and s.strip() for s in data[key]):
            raise ValueError('应为文本数组 '+key)
    if not data['evidence'] or data['baseline'] not in data['evidence']:
        raise ValueError('证据必须包括基准文件')
    if data['decision'] not in ('研究','试验','回退','待人评','封存候选','停机'):
        raise ValueError('未知决定')
    if data.get('decision')=='封存候选' and (not data['human'] or not data.get('approval') in data['evidence']):
        raise ValueError('封存候选须有人类验收记录和依据文件')
def main():
    a=argparse.ArgumentParser()
    a.add_argument('target')
    a.add_argument('--record',type=int,metavar='PREVIOUS_REVISION')
    args=a.parse_args()
    if not re.fullmatch(r'laohu(?:-[a-z0-9]+){0,2}',args.target):
        raise ValueError('检查目标名称')
    f=ROOT/'.cache/validation/iterations'/args.target/'history.jsonl'
    if f.resolve()!=f:
        raise ValueError('记录目录不得重定向')
    rows=[json.loads(line) for line in f.read_text().splitlines()] if f.exists() else []
    for i,r in enumerate(rows,1):
        if r.get('target')!=args.target or r.get('revision')!=i:
            raise ValueError('履历目标或序号冲突')
    if args.record is None:
        if not rows:
            print('无记录。先核对原件及可验证的旧记录。'); return
        r=rows[-1]
        check(r)
        changed=[]
        for name in r['evidence']:
            try:
                if r['hashes'][name]!=local(name):changed.append(name)
            except (ValueError,OSError):changed.append(name)
        print(json.dumps(r,ensure_ascii=False,indent=2))
        if changed:raise ValueError('证据已变，须重核后才能续接 '+str(changed))
        return
    data=json.load(sys.stdin)
    check(data)
    data.update(target=args.target,revision=len(rows)+1,hashes={s:local(s) for s in data['evidence']})
    f.parent.mkdir(parents=True,exist_ok=True)
    lock=f.with_suffix('.lock')
    with lock.open('x'):
        try:
            old=f.read_text().splitlines() if f.exists() else []
            if args.record!=len(rows) or [json.loads(x) for x in old]!=rows:
                raise ValueError('记录已更新，先重读')
            tmp=f.with_suffix('.pending')
            with tmp.open('x') as fp:
                fp.write('\n'.join(old+[json.dumps(data,ensure_ascii=False)])+'\n')
                fp.flush()
                os.fsync(fp.fileno())
            os.replace(tmp,f)
        finally:lock.unlink()
    print(args.target,data['revision'],data['decision'])
if __name__=='__main__':
    try:main()
    except (ValueError,KeyError,TypeError,OSError,AttributeError) as exc:
        sys.exit('停止续接，保留原记录。'+str(exc))
