/* なっとく基礎講座 見本：1回分の終わりの部品（勉強ナビの紹介と「LINEで友だちになる」）
   ・名前もメールも聞かない。どこにも何も送らない
   ・この端末に残すのは「開いた・解き終えた・LINE のボタンを押した」の印と、どの広告から来たか、だけ */
const MH=(()=>{
  const DEMO=false,HP='';
  const CK='mihon.kazu';
  const rd=()=>{try{return JSON.parse(localStorage.getItem(CK))||{}}catch(e){return {}}};
  const wr=o=>{try{localStorage.setItem(CK,JSON.stringify(o))}catch(e){}};
  const framed=window.name==='mihon'&&window.parent!==window;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let P=null,box=null,done=false;
  // 広告ごとのリンク（例 1.html?from=ad2）。どの広告から来たかだけを覚える
  function from(){const m=location.search.match(/[?&]from=([a-z0-9]{1,12})(?:&|$)/);const o=rd();if(m&&!o.from){o.from=m[1];wr(o)}return o.from||''}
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
      <p class="nt">勉強ナビは、本編の「なっとく基礎講座」に付いています。<a href="index.html#navi" data-mh-list>見本の入口で、ためしてみる</a></p></section>`;
  function lineUrl(){const c=window.LINE_ADD||{};return [(c.ads||{})[rd().from],c.url].find(u=>typeof u==='string'&&/^https:\/\/(lin\.ee|line\.me)\/[^\s"'<>]+$/.test(u))||''}
  function line(){
    const u=lineUrl(),sg=window.LINE_ADD.main==='shigaku';
    if(!u&&!DEMO)return sg?`<h2>オンライン予備校「至學舎」</h2><p>この「なっとく基礎講座」は、至學舎の自学のためのアプリです。至學舎のお知らせを、LINEで受けとれるように準備しています。</p>`:`<h2>続きのお知らせ</h2><p>「${esc(P.n)}」のほかの回と、全科目の「なっとく基礎講座」を作っています。お知らせを、LINEで受けとれるように準備しています。</p>`;
    return `${u?'':'<div class="demo">これは見本の画面です。LINEのアカウントができるまで、ボタンを押しても開きません。</div>'}
    ${sg?`<h2>もっと学びたい人へ<br>オンライン予備校「至學舎」</h2>
    <p>至學舎は、講師のライブ授業を家から受けられる、オンラインの学び舎です。いま、開校の準備をしています。</p>
    <p>友だちになると、開校のお知らせが届きます。いま解いた「なっとく基礎講座」は、至學舎の自学のためのアプリです。続きの準備ができたときも、お知らせします。</p>`:`<h2>この続きができたら、LINEでお知らせします</h2>
    <p>「${esc(P.n)}」のほかの回と、全科目の「なっとく基礎講座」を準備しています。友だちになると、準備ができたときにお知らせが届きます。</p>
    <p>至學舎のオンライン予備校も準備中です。開講が決まった講座から、ご案内します。</p>`}
    ${u?`<a class="go" href="${esc(u)}" target="_blank" rel="noopener" data-line>LINEで友だちになる</a>${window.LINE_ADD.name?`<p class="th">LINEの画面には、アカウント名「${esc(window.LINE_ADD.name)}」が出ます。</p>`:''}<style>${window.LINE_HOW_CSS}</style>${window.LINE_HOW(u)}`:'<button class="go" type="button" data-line>LINEで友だちになる</button><p class="th" role="status" hidden>本番では、ここで LINE の友だち追加の画面が開きます。</p>'}
    <div class="use"><p><b>聞かないこと</b>　この画面では、名前もメールも聞きません。</p><p><b>送る人</b>　${esc(window.LINE_ADD.from)}</p><p><b>やめるとき</b>　LINEでブロックすると、届かなくなります。</p>${HP?`<p><a href="${HP}" target="_blank" rel="noopener">至學舎のホームページ</a></p>`:''}</div>`;
  }
  function build(){
    box=document.createElement('section');box.className='mh';box.setAttribute('aria-label','見本のおわり');
    const all=window.KAMOKU,me=all.find(x=>x.k===P.k);P.n=me.n;
    const same=all.filter(x=>x.g===me.g&&x!==me),oth=all.filter(x=>x.g!==me.g);
    const nx=[same[0],same[1]||oth[3],oth[(all.indexOf(me)*3)%oth.length]].filter((x,i,a)=>x&&a.indexOf(x)===i);
    box.innerHTML=`<div class="wait"></div>${navi()}<div class="box" hidden>${line()}</div>
      <nav class="nx" hidden aria-label="ほかの見本"><p class="lb">ほかの見本も、登録なしで解けます</p>${nx.map(x=>`<a href="${x.k}.html" data-k="${x.k}"><b>${x.n}</b>${x.q}</a>`).join('')}<a class="all" href="index.html" data-mh-list>全科目の見本を見る</a></nav>`;
    document.body.appendChild(box);
    box.addEventListener('click',e=>{if(!e.target.closest('[data-line]'))return;count('line');const t=box.querySelector('.th');if(t)t.hidden=false});
  }
  document.addEventListener('click',e=>{const a=e.target.closest('[data-mh-list],[data-k][href]');if(!a||!framed)return;e.preventDefault();/#navi/.test(a.getAttribute('href'))?parent.postMessage({mihon:'navi'},'*'):a.hasAttribute('data-mh-list')?goList():goK(a.dataset.k)});

  function start(p){
    P=p;document.documentElement.classList.add('mh-'+p.type);
    from();build();count('open');
    if(p.type==='m'){ASK.card=()=>document.createElement('span');const o=updateScore;updateScore=function(){o.apply(this,arguments);if(cur)upd()};home=fieldHome=goList;open(p.id)}
    if(p.type==='g'){const o=result;result=function(){o.apply(this,arguments);upd()};home=goList;openL(p.id)}
    if(p.type==='r'||p.type==='n'){const o=progress;progress=function(){o.apply(this,arguments);if(L)upd()};menu=goList}
    if(p.type==='r'){const l=LESSONS.find(x=>x.no===p.id);l.steps=l.steps.filter(s=>!(s.type==='info'&&/class="vmap"/.test(s.html||'')));open(p.id)}
    if(p.type==='n'){L=LESSONS.find(x=>x.no===p.id);render()}
    upd();
  }
  return {start};
})();
