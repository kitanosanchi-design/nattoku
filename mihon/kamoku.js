/* LINE の友だち追加 URL はここだけに入れる（https://lin.ee/… か https://line.me/…）。
   main＝言葉の主役。'nattoku'（なっとくが主）か 'shigaku'（オンライン予備校 至學舎が主）。1語替えれば戻る
   url＝ふつうの URL, ads＝広告ごとの URL（LINE の「友だち追加経路」で作り分けたもの。無ければ url を使う）, from＝送る人の名前。url が空のあいだ、公開版は「準備中」 */
window.LINE_ADD={main:'nattoku',url:'https://line.me/R/ti/p/%40541nhgka',name:'至學舎',id:'@541nhgka',ads:{ad1:'',ad2:'',ad3:'',ad4:'',ad5:''},from:'至學舎世話人 北野'};
/* 見本の一覧。k＝ページ名, f＝元のアプリ（k とちがうときだけ）, n＝名前, g＝グループ, id＝見本にする回, t＝回の題, q＝一覧に出す問い, c＝問題数 */
window.KAMOKU=[
{k:'1',n:'数Ⅰ',g:'数学',id:'L2',t:'2次関数のグラフの移動',q:'x−3 なのに、なぜ右へ動く？'},
{k:'2',n:'数Ⅱ',g:'数学',id:'E4',t:'対数ってなに？',q:'2 を何乗したら 10？ その答えに名前をつける'},
{k:'a',n:'数A',g:'数学',id:'K5',t:'組合せ',q:'選ぶだけなのに、なぜ割り算が出てくる？'},
{k:'b',n:'数B',g:'数学',id:'Q3',t:'等差数列の和',q:'1 から 100 までのたし算を、一瞬で'},
{k:'c',n:'数C',g:'数学',id:'V1',t:'ベクトルは矢印',q:'矢印どうしのたし算って、何をしている？'},
{k:'chu2',f:'chu',n:'中学数学',g:'中学から',id:'P2',t:'かけ算の符号',q:'(−3)×(−4) は、なぜプラス？'},
{k:'chu',n:'中学数学',g:'中学から',id:'E2',t:'三平方の定理',q:'3つの辺に正方形をかくと、何が見える？'},
{k:'chueigo',n:'中学英語',g:'中学から',id:301,t:'「する」の文と、助っ人 do',q:'「する」は、英語ではどこへ行く？'},
{k:'eigo',n:'英語',g:'ことば',id:101,t:'品詞と語順',q:'順番を変えると、だれが何をしたかが変わる'},
{k:'gendai',n:'現代文',g:'ことば',id:'L42',t:'選択肢の見分け方と記述',q:'まちがいの選択肢には、3つの型がある'},
{k:'koten',n:'古典',g:'ことば',id:102,t:'意味がちがう単語と、主語',q:'「うつくし」の意味は、「きれいだ」？'},
{k:'nihongo',n:'日本語（留学生）',g:'ことば',id:901,t:'何をする問題？',q:'「すべて選べ」。この問題は、何をすればいい？'},
{k:'butsuri',n:'物理',g:'理科',id:301,t:'慣性の法則と運動方程式',q:'投げ上げたボール。上へ押す力は、まだある？'},
{k:'kagaku',n:'化学',g:'理科',id:401,t:'原子量と物質量（mol）',q:'なぜ「グラム」ではなく「mol」で数える？'},
{k:'seibutsu',n:'生物',g:'理科',id:201,t:'DNA の構造',q:'A が 22％なら、G は何％？'},
{k:'chigaku',n:'地学',g:'理科',id:202,t:'地震',q:'小さなゆれの長さから、震源までの距離がわかる'},
{k:'nihonshi',n:'日本史',g:'社会',id:601,t:'御恩と奉公が崩れるまで',q:'勝ったのに、なぜ御家人は不満だった？'},
{k:'sekaishi',n:'世界史',g:'社会',id:1001,t:'産業革命',q:'産業革命は、なぜイギリスで始まった？'},
{k:'chiri',n:'地理',g:'社会',id:101,t:'時差と図法',q:'ロサンゼルスの夜7時の試合。日本では何時？'},
{k:'seikei',n:'公共・政経',g:'社会',id:601,t:'18歳と契約',q:'18歳の契約。親に言わなかったら、取り消せる？'},
{k:'rinri',n:'倫理',g:'社会',id:201,t:'ソクラテス',q:'「知っているつもり」に、どう気づく？'}
];

/* 端末1つで友だち追加する方法（入口と各回の終わりで同じものを出す）。パソコンのLINEは友だち追加URLに対応していないので、ID検索を案内する */
window.LINE_HOW=function(u){const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),id=window.LINE_ADD.id,
  row=(v,n)=>`<span class="lc"><code>${e(v)}</code><button type="button" data-copy="${e(v)}" aria-label="${n}をコピー">コピー</button></span>`;
  return `<div class="how"><p><b>スマホの人</b>　ボタンを押すと、そのままLINEが開きます。QRコードは要りません。開かないときは、このURLをコピーして、SafariやChromeで開いてください。</p>${row(u,'URL')}${id?`<p><b>パソコンだけの人</b>　パソコンのLINEで「友だち追加」→「友だち検索」を開き、このIDで検索してください（年齢確認がすんだ18歳以上の人が使えます）。</p>${row(id,'ID')}`:''}</div>`};
window.LINE_HOW_CSS='.how{margin:14px 0 0;font-size:14px;line-height:1.7}.how p{margin:0 0 6px;font-size:14px}.how .lc{display:flex;align-items:center;gap:8px;margin:0 0 14px}.how code{flex:1;min-width:0;padding:10px;border-radius:8px;background:#eef5f5;color:#1c2530;font:14px/1.4 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere;-webkit-user-select:all;user-select:all}.how button{flex:none;min-width:84px;min-height:44px;padding:0 10px;border:1.5px solid #0f6e77;border-radius:10px;background:#fff;color:#0f6e77;font:inherit;font-weight:700;cursor:pointer}';
if(typeof document!=='undefined')document.addEventListener('click',async ev=>{const b=ev.target.closest&&ev.target.closest('[data-copy]');if(!b)return;let ok=false;const v=b.dataset.copy;
  try{await navigator.clipboard.writeText(v);ok=true}catch(x){const t=document.createElement('textarea');t.value=v;t.readOnly=true;t.style.cssText='position:fixed;top:0;opacity:0';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(y){}t.remove()}
  b.textContent=ok?'コピーした':'長押しで';b.setAttribute('role','status');setTimeout(()=>{b.textContent='コピー'},2500)});
