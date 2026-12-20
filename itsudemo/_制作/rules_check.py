"""公的な決まりの台帳（rules.json）を点検する。python3 rules_check.py [--today YYYY-MM-DD]
1) 台帳の where が、本当に lessons にある問題を指しているかを確かめる（指していなければエラー）。
2) 各決まりの 内容・出典・使っている問題の文 を並べて出す。点検する人（Claude）は、出典を開き直して 内容 と くらべる。
変わっていたら：lessons の該当の問題を直す → 出典を確かめ直す → rules.json の 内容・出典・last_checked を直し、history に {日付, 前の内容, 理由} を足す → 改訂記録.md に1行。"""
import os, json, subprocess, sys, datetime
H = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(H, 'rules.json')))
js = r"""global.LESSONS=[];const fs=require('fs'),path=require('path');
for(const f of fs.readdirSync(process.argv[1]).filter(f=>/^lesson_F\d+\.js$/.test(f)))eval(fs.readFileSync(path.join(process.argv[1],f),'utf8'));
const m={};for(const l of LESSONS)for(const s of l.steps)if(s.id)m[l.no+'/'+s.id]=String(s.q).replace(/<[^>]+>/g,'')+' → '+String(s.naru||'');console.log(JSON.stringify(m))"""
Q = json.loads(subprocess.run(['node', '-e', js, os.path.join(H, 'lessons')], capture_output=True, text=True, check=True).stdout)
bad = 0
for r in R['rules']:
    print(f"\n■ {r['id']}（最後の点検 {r['last_checked']}）\n  内容：{r['内容']}\n  出典：{r['出典']}")
    for no, sid in r['where']:
        k = f'{no}/{sid}'
        if k in Q: print(f'  使っている問題 {k}：{Q[k]}')
        else: print(f'  ！ 台帳の {k} が lessons に ない'); bad += 1
print('\n台帳のまちがい:', bad)
sys.exit(1 if bad else 0)
