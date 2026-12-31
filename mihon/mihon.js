/* なっとく基礎講座 見本：1回分の終わりの部品。どこにも何も送らない。解き終えた印だけを、この端末に残す */
const MH=(()=>{
  const CK='mihon.kazu';
  const rd=()=>{try{return JSON.parse(localStorage.getItem(CK))||{}}catch(e){return {}}};
  const wr=o=>{try{localStorage.setItem(CK,JSON.stringify(o))}catch(e){}};
  const framed=window.name==='mihon'&&window.parent!==window;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let P=null,box=null,done=false;
  function count(ev){const o=rd();o.n=o.n||{};o.n[P.k]=o.n[P.k]||{};if(o.n[P.k][ev])return;o.n[P.k][ev]=1;wr(o)}
  function goList(){if(framed)parent.postMessage({mihon:'list'},'*');else location.href='index.html'}
  function goK(k){if(framed)parent.postMessage({mihon:'open',k},'*');else location.href=k+'.html'}

  function stat(){
    if(P.type==='m'){const s=stats(cur);return {d:s.done,n:s.total}}
    if(P.type==='r'){const s=window.stat(L);return {d:s.solved,n:s.all}}
    if(P.type==='n'){const s=window.stat(L);return {d:s.d,n:s.n}}
    const l=CUR,a=(S[l.id]||{}).ans||{};let n=0,d=0;l.steps.forEach((s,i)=>{if(!s.o)return;n++;const x=a[l.id+'_'+i];if(x&&x.ok)d++});return {d,n};
  }
  function upd(){
    if(!box)return;const s=stat();
    if(s.d<s.n){if(!done)box.querySelector('.wait').textContent=`あと ${s.n-s.d} 問で、この見本はおわり。`;return}
    if(done)return;done=true;count('done');
    box.querySelector('.wait').hidden=true;box.querySelector('.navi').hidden=false;box.querySelector('.box').hidden=false;box.querySelector('.nx').hidden=false;
  }
  // 本編に付いている「勉強ナビ」の紹介。画面は本物を写したもの（中の予定は例）
  const navi=()=>`<section class="navi" hidden aria-labelledby="mh-nv"><p class="ey">1回分、解き終えました</p><h2 id="mh-nv">次は、何をやる？<br>それを決める手伝いをするのが「勉強ナビ」です</h2>
      <div class="nvg"><figure><img src="navi.webp" width="720" height="1023" alt="勉強ナビの画面。今日やることとして、中学数学の第2回と、学校のワーク4〜6ページが並んでいる"><figcaption>画面の例</figcaption></figure>
      <ul><li><b>今日やることが出る</b>やる科目と、いつまでかを入れると、日ごとに分けます。学校のワークも入れられます。</li>
      <li><b>くずれても、組み直せる</b>できない日があったら、ボタン1つで、残りを配り直します。</li>
      <li><b>復習も出てくる</b>解いた結果に合わせて、忘れかけたころに出します。</li>
      <li><b>手伝いは、少しずつへらせる</b>3段階あります。目指すのは、自分で勉強できるようになることです。</li></ul></div>
      <p class="nt">勉強ナビは、本編の「なっとく基礎講座」に付いています。この見本では使えません。</p></section>`;
  function build(){
    box=document.createElement('section');box.className='mh';box.setAttribute('aria-label','見本のおわり');
    const all=window.KAMOKU,me=all.find(x=>x.k===P.k);P.n=me.n;
    const same=all.filter(x=>x.g===me.g&&x!==me),oth=all.filter(x=>x.g!==me.g);
    const nx=[same[0],same[1]||oth[3],oth[(all.indexOf(me)*3)%oth.length]].filter((x,i,a)=>x&&a.indexOf(x)===i);
    box.innerHTML=`<div class="wait"></div>${navi()}<div class="box" hidden><h2>続きのお知らせ</h2><p>続きのお知らせを受けとる登録は、いま準備中です。</p></div>
      <nav class="nx" hidden aria-label="ほかの見本"><p class="lb">ほかの見本も、登録なしで解けます</p>${nx.map(x=>`<a href="${x.k}.html" data-k="${x.k}"><b>${x.n}</b>${x.q}</a>`).join('')}<a class="all" href="index.html" data-mh-list>全科目の見本を見る</a></nav>`;
    document.body.appendChild(box);
  }
  document.addEventListener('click',e=>{const a=e.target.closest('[data-mh-list],[data-k][href]');if(!a||!framed)return;e.preventDefault();a.hasAttribute('data-mh-list')?goList():goK(a.dataset.k)});

  function start(p){
    P=p;document.documentElement.classList.add('mh-'+p.type);build();count('open');
    if(p.type==='m'){ASK.card=()=>document.createElement('span');const o=updateScore;updateScore=function(){o.apply(this,arguments);if(cur)upd()};home=fieldHome=goList;open(p.id)}
    if(p.type==='g'){const o=result;result=function(){o.apply(this,arguments);upd()};home=goList;openL(p.id)}
    if(p.type==='r'||p.type==='n'){const o=progress;progress=function(){o.apply(this,arguments);if(L)upd()};menu=goList}
    if(p.type==='r'){const l=LESSONS.find(x=>x.no===p.id);l.steps=l.steps.filter(s=>!(s.type==='info'&&/class="vmap"/.test(s.html||'')));open(p.id)}
    if(p.type==='n'){L=LESSONS.find(x=>x.no===p.id);render()}
    upd();
  }
  return {start};
})();
