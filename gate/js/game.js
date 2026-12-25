(()=>{
const $=s=>document.querySelector(s),app=$('#app'),LIMIT=45;
const MET=['処分なし','厳重注意','戒告','減給','停職','懲戒免職'],metIx=v=>v<=0?0:v<=2?1:v<=5?2:v<=8?3:v<=13?4:5;
const RANK=[[1500,'機密ゲート長官'],[1200,'主任検査官'],[850,'検査官'],[450,'見習い検査官'],[-1,'研修センター送り']];
/* 2つのパターン。fixedは基準をA〜Eから選ぶ。URLの #fixed-A などでも指定できる */
const MODES={tour:{name:'基準めぐり',lead:'基準がA→Eと変わる',text:'5つのゲートで基準が次々に変わる。同じ種類の情報でも正解が変わるので、思い込みが通用しない。'},fixed:{name:'基準固定',lead:'選んだ1つの基準で12問',text:'A〜Eから1つ選び、最後まで同じ基準で判定する。紛らわしい情報の線引きを、正確に見分ける力を試す。'}};
const hm=location.hash.match(/^#fixed(?:-([A-E]))?$/);
let mode=hm?'fixed':'tour',std=hm&&hm[1]||'D';
const setHash=()=>history.replaceState(null,'',mode==='fixed'?'#fixed-'+std:'#tour');
const bestKey=(m,k)=>m==='fixed'?(k==='D'?'kg-best-fixed':'kg-best-fixed-'+k):'kg-best';
const label=()=>st.mode==='fixed'?`基準固定 ${st.std}`:MODES.tour.name;
/* 基準固定で、低い区分から順に何問ずつ出すか（計12問） */
const QUOTA={A:[3,4,5],B:[3,4,5],C:[2,4,4,2],D:[1,2,4,5],E:[2,2,3,3,2]};
let st,timer,left,openedAt,mute=false,ac;
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const yen=n=>n>=1e8?(n/1e8).toFixed(n%1e8?1:0)+'億円':n>=1e4?Math.round(n/1e4).toLocaleString()+'万円':n.toLocaleString()+'円';
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
function beep(seq,type='triangle',v=.12){if(mute)return;try{ac=ac||new AudioContext();ac.resume();seq.forEach(([f,at,l])=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+l)})}catch{}}
const SND={tap:()=>beep([[660,0,.07]]),clear:()=>beep([[523,0,.15],[659,.12,.15],[784,.24,.35]]),mid:()=>beep([[392,0,.18],[349,.18,.3]]),leak:()=>beep([0,1,2].flatMap(i=>[[880,i*.4,.2],[600,i*.4+.2,.2]]),'sawtooth',.07),fan:()=>beep([[523,0,.15],[523,.15,.15],[523,.3,.15],[698,.45,.3],[880,.75,.6]])};
/* 基準Dは、保管1つとAI1つを毎回選び直す */
function build(c){
 if(c.inst!=='D')return {...c,sv:c.sv.map(s=>({...s,opts:s.opts||ODX}))};
 const pick=t=>shuf(Object.keys(SV).filter(k=>SV[k][0]===t&&!(c.skip||[]).includes(k)))[0];
 const sv=['cloud','ai'].map(t=>{const k=pick(t),a=MX[k][MX.cols.indexOf(c.col)];return{t,label:SV[k][1],ans:a,opts:ODX,why:whyB(k,c.col,a)+(c.alt?' '+c.alt:'')}});
 return {...c,sv,harm:c.harm||({my:'my',pt:'sens',p3:'pers',p2:'pers'})[c.col]||'none'};
}
function deck(){
 const of=i=>shuf(CASES.filter(c=>c.inst===i));
 if(mode==='fixed'){const d=of(std);return shuf(QUOTA[std].flatMap((k,lv)=>d.filter(c=>c.lv===lv).slice(0,k))).map(build)}
 /* 基準Dは区分4を2問、区分3と低区分を1問ずつ。ほかは2問ずつ、難度が偏らないよう区分の違う組にする */
 const d=of('D'),t=(f,n)=>d.filter(f).slice(0,n),D=shuf([...t(c=>c.lv===3,2),...t(c=>c.lv===2,1),...t(c=>c.lv<2,1)]);
 const two=i=>{const a=of(i);return[a[0],a.find(c=>c.lv!==a[0].lv)]};
 return [...two('A'),...two('B'),...two('C'),...D,...two('E')].map(build);
}
function home(){
 clearInterval(timer);
 app.innerHTML=`<section class="home"><video src="media/intro.mp4" poster="media/poster.jpg" controls playsinline preload="metadata" aria-label="オープニング動画。ラッコの検査官が、患者情報をAIに渡して漏えいを起こす"></video>
 <div><h1>機密ゲート24時</h1><p>検査場に流れてくる医療と教育の情報を、機密度で仕分ける。そのうえで、クラウドに置けるか、学習オフの生成AIに入れてよいかを判定する。</p>
 <fieldset class="modes"><legend>パターンを選ぶ</legend>${Object.entries(MODES).map(([k,m])=>`<label><input type="radio" name="mode" value="${k}" ${k===mode?'checked':''}><span><b>${m.name}</b><em>${m.lead}</em>${m.text}</span></label>`).join('')}</fieldset>
 <fieldset class="stds" ${mode==='fixed'?'':'hidden'}><legend>固定する基準を選ぶ</legend>${Object.entries(RULES).map(([k,r])=>`<label><input type="radio" name="std" value="${k}" ${k===std?'checked':''}><span><b>${k}</b>${r.tag}<small>${r.levels.length}段階</small></span></label>`).join('')}</fieldset>
 <p id="bs"></p>
 <div class="row"><button class="btn red" id="go">検査を始める（12問・約10分）</button><button class="btn alt" id="pr">練習する（時間制限なし）</button></div>
 <p class="note">入力した内容はどこにも送信されません。5つの基準A〜Eは、公開されている指針を参考に作った架空の例です。実際の業務では、必ずご自身の所属先の規程を確認してください。</p><button class="link" id="src">賠償・処分の表示の根拠</button> <a class="link" href="../">入口に戻る</a></div></section>`;
 const bs=()=>{const b=get(bestKey(mode,std));$('#bs').textContent=b?`${mode==='fixed'?'基準'+std+'固定':'基準めぐり'}の最高得点：${(+b).toLocaleString()}点`:''};bs();
 document.querySelectorAll('[name=mode]').forEach(e=>e.onchange=()=>{mode=e.value;$('.stds').hidden=mode!=='fixed';setHash();bs()});
 document.querySelectorAll('[name=std]').forEach(e=>e.onchange=()=>{std=e.value;setHash();bs()});$('#go').onclick=()=>start(false);$('#pr').onclick=()=>start(true);$('#src').onclick=showSrc;
}
function showSrc(){dlg(`<h2>賠償・処分の表示の根拠</h2><ul><li>賠償額は、ゲーム上の人数に、過去の裁判例の1人あたり認容額（慰謝料と弁護士費用）を掛けた試算です。住民台帳の流出で15,000円、エステ会社の顧客の身体情報などの流出で35,000円の例があります。患者情報では、病状の漏えいで110万円、カルテ情報の入ったPCの盗難で30万円と、1人あたりの額がずっと高い例もあります。実際の額は事案で大きく変わります。</li><li>入試、発明、業務情報の金額は、ゲーム用の仮定額です。</li><li>${JOB}大学や病院では、それぞれの就業規則が適用されます。</li><li>法人は、個人情報保護法違反で1億円以下の罰金を科されることがあります（同法184条）。</li><li>結果画面の処分は、違反の重さを足し合わせたゲーム内の演出です。</li></ul><p><a href="https://www.ppc.go.jp/all_faq_index/faq1-q11-1/">個人情報保護委員会の罰則FAQ</a>、<a href="https://www.jinji.go.jp/seisaku/kisoku/tsuuchi/12_choukai/1202000_H12shokushoku68.html">人事院の懲戒処分の指針</a>、<a href="https://www.mc-law.jp/kigyohomu/9055">裁判例の解説</a>、<a href="https://fukuzaki-law.jp/iryouhoumu/65/">患者情報の裁判例</a></p>`)}
function dlg(h){$('#bookbody').innerHTML=`<div class="book">${h}</div>`;$('#book').showModal();$('#book').scrollTop=0}
function start(practice){st={practice,mode,std,deck:deck(),i:0,score:0,dmg:0,sev:0,log:[],marks:[]};brief()}
function brief(){
 const c=st.deck[st.i],r=RULES[c.inst];
 app.innerHTML=`<section class="gatecard"><div class="brief"><svg viewBox="-4 -8 204 258" aria-hidden="true">${Art.otter(92,244,1.12,{mood:'happy',armR:[62,-120]})}</svg><div><h2>${st.mode==='fixed'?'基準固定':r.place}：${r.name}</h2><p><b>${r.tag}</b></p><p>${r.intro}</p><p><b>${st.mode==='fixed'?'12問すべて、この基準で判定します。':'この基準で判定します。'}</b>検査中に規程を開き直すと、1問につき15点減ります。</p></div></div>
 <div class="book">${r.book}</div><p></p><button class="btn red" id="ok">覚えた。検査へ</button>
 ${st.i?'':`<details><summary>採点のしかた</summary><p>1問の基本点は100点（機密度40点、保管とAIなどの判断が各30点）。全問正解なら、残り時間で最大20点を加算。「自信あり」で出すと、全問正解で＋30点、1つでも誤ると−30点。止めるべき情報を通すと、さらに−20点。</p></details>`}</section>`;
 $('#ok').onclick=ask;scrollTo(0,0);
}
const hud=()=>`<div class="hud"><span class="d">${RULES[st.deck[st.i].inst].name}</span><div class="dots" role="img" aria-label="12問中${st.i+1}問目">${st.deck.map((_,i)=>`<i class="${st.marks[i]||(i===st.i?'now':'')}"></i>`).join('')}</div><span class="d score">${st.score.toLocaleString()}点</span><button class="link" id="mu">${mute?'音を出す':'音を消す'}</button></div>`;
const bindMute=()=>{$('#mu').onclick=e=>{mute=!mute;e.target.textContent=mute?'音を出す':'音を消す'}};
function ask(){
 const c=st.deck[st.i],r=RULES[c.inst];st.peek=false;
 const f=(name,leg,o)=>`<fieldset><legend>${leg}</legend><div class="opts">${o.map(([v,l])=>`<label><input type="radio" name="${name}" value="${v}"><span>${l}</span></label>`).join('')}</div></fieldset>`;
 app.innerHTML=hud()+(st.practice?'':'<div class="clock" role="timer" aria-label="残り時間"><b></b></div>')+`<section class="machine"><div class="screen"><span class="who">${st.i+1}問目／12問</span><h2>${c.title}</h2><p>${c.detail}</p>
 <div class="scan"><svg viewBox="-200 -120 400 240" aria-hidden="true"><path d="M-1000 100h2000v30h-2000z" fill="#3a4a7a"/><g class="bag"><rect x="-130" y="-100" width="260" height="200" rx="22" fill="#f08a24" fill-opacity=".1" stroke="#f08a24" stroke-width="3"/><path d="M-36-100v-10q0-8 8-8h56q8 0 8 8v10" fill="none" stroke="#2f6fb5" stroke-width="6" opacity=".6"/>${Art.item(c.kind)}</g><rect class="beam" x="-6" y="-120" width="12" height="220" fill="#4fa36b" opacity=".35"/></svg></div></div>
 <form class="panel">${f('lv','機密度は？',r.levels.map((l,i)=>[i,l]))}${c.sv.map((s,i)=>f('s'+i,s.label,Object.entries(s.opts))).join('')}
 <button type="button" class="link" id="bk">規程を開く${st.practice?'':'（−15点）'}</button>
 <div class="submit"><button class="btn" value="0" disabled>判定する<small>増減なし</small></button><button class="btn bet" value="1" disabled>自信あり<small>全問正解＋30／誤り−30</small></button></div></form></section>`;
 bindMute();const form=$('form.panel'),btns=form.querySelectorAll('.submit .btn');
 form.onchange=()=>{SND.tap();if(new Set([...form.querySelectorAll(':checked')].map(e=>e.name)).size===3)btns.forEach(b=>b.disabled=false)};
 form.onsubmit=e=>{e.preventDefault();judge(e.submitter?.value==='1')};
 $('#bk').onclick=()=>{st.peek=true;dlg(`<h2>${r.name}</h2>${r.book}`)};
 scrollTo(0,0);clearInterval(timer);left=LIMIT;
 if(!st.practice){const end=Date.now()+LIMIT*1e3,bar=$('.clock b');timer=setInterval(()=>{left=Math.max(0,(end-Date.now())/1e3);bar.style.width=left/LIMIT*100+'%';$('.clock').classList.toggle('hot',left<10);if(!left){$('#book').open&&$('#book').close();judge(false,true)}},100)}
}
/* 判断1つの評価: ok / leak(不可を通した) / cond(条件の見落とし) / over(止めすぎ) / miss */
function grade(s,a){
 if(a==null)return'miss';if(a===s.ans)return'ok';
 if(s.opts===ODX||s.opts.x&&s.opts.o){if(s.ans==='x')return'leak';if(a==='x')return'over';return s.ans==='d'?'cond':'over'}
 if((s.risk||[]).includes(a))return s.ans==='x'?'leak':'cond';return'miss';
}
function judge(bet,timeout){
 clearInterval(timer);const c=st.deck[st.i],r=RULES[c.inst],v=n=>$(`input[name=${n}]:checked`)?.value??null;
 const lv=v('lv')===null?null:+v('lv'),ans=c.sv.map((_,i)=>v('s'+i)),gs=c.sv.map((s,i)=>grade(s,ans[i]));
 const lvok=lv===c.lv,all=lvok&&gs.every(g=>g==='ok'),leak=gs.includes('leak'),cond=gs.includes('cond');
 let p=lvok?40:lv===c.lv+1?10:0;gs.forEach(g=>p+=g==='ok'?30:g==='over'?5:0);
 if(all&&!st.practice)p+=Math.round(20*left/LIMIT);if(bet)p+=all?30:-30;if(leak)p-=20;if(st.peek&&!st.practice)p-=15;
 const h=HARM[c.harm],d=leak?(h.per?h.per*c.n:h.fix):0;
 st.score=Math.max(0,st.score+p);st.dmg+=d;st.sev+=leak?h.sev:cond?1:0;st.marks[st.i]=all?'ok':leak?'ng':'mid';
 st.log.push({c,lv,lvok,gs,all,leak,cond,ans});
 const over=gs.includes('over'),low=lv!==null&&lv<c.lv;
 const [img,ttl,msg]=all?['clear','検査合格',bet?'自信どおりの判定。':'正しく仕分けた。']:leak?['leak','漏えい発生','止めるべき情報を通してしまった。']:cond?['procedure','手続き違反','条件や確認を飛ばして使ってしまった。']:over?['stop','止めすぎ','使えるものまで止めて、仕事が滞った。']:timeout?['stop','時間切れ','検査台に情報が残ったままだ。']:['procedure','仕分けミス',low?'機密度を低く見積もった。扱いを誤る入り口になる。':'もう一度、線引きを確認しよう。'];
 (all?SND.clear:leak?SND.leak:SND.mid)();
 const mk=g=>g==='ok'?'<b class="ok">✓</b>':g==='leak'||g==='miss'?'<b class="ng">✕</b>':'<b class="mid">！</b>',ix=metIx(st.sev);
 const line=(g,l,mine,ok,why)=>`<div class="ans">${mk(g)}<div><p><b>${l}</b>　正解：<b>${ok}</b>${g==='ok'?'':`（あなた：${mine??'未回答'}）`}</p><p>${why}</p></div></div>`;
 app.innerHTML=hud()+`<section class="verdict ${leak?'leak':''}"><div class="vtop"><img src="media/${img}.gif" alt="" width="480" height="270"><div aria-live="polite"><h2>${ttl}</h2><p>${msg}</p><p class="gain d">${p>=0?'＋':'−'}${Math.abs(p)}点</p></div></div><div class="vb">
 ${leak||cond?`<div class="bill"><h3>${leak?'もし実際に漏れたら：'+h.name:'漏れていなくても、規程違反になり得ます'}</h3>${d?`<div class="d">${yen(d)}</div><p>${h.per?`${c.n.toLocaleString()}人 × ${h.per.toLocaleString()}円。`:''}${h.basis}。</p>`:''}${leak&&h.law?`<p>${h.law}</p>`:''}<p>${leak?JOB:'許可・研修・確認を省いた利用は、指導や処分の対象になる可能性があります。'}</p><p><b>ゲーム内の処分メーター</b></p><div class="meter">${MET.map((m,i)=>`<i class="${i===ix?'on':''}">${m}</i>`).join('')}</div></div>`:''}
 ${line(lvok?'ok':'miss','機密度',lv===null?null:r.levels[lv],r.levels[c.lv],c.why)}${c.sv.map((s,i)=>line(gs[i],s.label,s.opts[ans[i]],s.opts[s.ans],s.why)).join('')}
 <button class="btn red" id="nx">${st.i===11?'結果を見る':'次の情報へ'}</button></div></section>`;
 bindMute();$('#nx').onclick=()=>{const ci=c.inst;st.i++;st.i===12?result():st.deck[st.i].inst!==ci?brief():ask()};scrollTo(0,0);$('#nx').focus({preventScroll:true});
}
function result(){
 const L=st.log,ix=metIx(st.sev),rank=RANK.find(r=>st.score>=r[0])[1],lv=L.filter(l=>l.lvok).length,flat=L.flatMap(l=>l.c.sv.map((s,i)=>[s.t,l.gs[i]])),okn=flat.filter(f=>f[1]==='ok').length;
 const cnt=g=>flat.filter(f=>f[1]===g).length,low=L.filter(l=>l.lv!==null&&l.lv<l.c.lv).length;
 const lk=cnt('leak'),cd=cnt('cond'),ov=cnt('over'),mx=Math.max(lk*1.5,cd,ov);
 const type=!mx?'抜けのない判定でした。':mx===lk*1.5?'「うっかり通過」型。便利さより先に、情報の種類と使うサービスの組み合わせを確かめましょう。':mx===cd?'「条件読み飛ばし」型。可否だけでなく、許可・研修・範囲の条件まで見るのが次の一歩です。':'「止めすぎ」型。安全ですが、使ってよい場面まで止めると、無断利用を招くこともあります。';
 const best=+get(bestKey(st.mode,st.std))||0;if(!st.practice&&st.score>best)put(bestKey(st.mode,st.std),st.score);
 const img=ix===5?'dismissed':st.score>=1200&&ix<2?'fanfare':ix>=3?'leak':st.score>=850?'clear':'procedure';(img==='fanfare'?SND.fan:ix>=3?SND.leak:SND.clear)();
 const wrong=L.filter(l=>!l.all);
 app.innerHTML=`<section class="res"><img src="media/${img}.gif" alt="" width="480" height="270"><div><h1>${ix===5?'懲戒免職……':rank}</h1><div class="d big">${st.score.toLocaleString()}点</div><p>${st.practice?'練習の結果です。':st.score>best?label()+'の最高得点を更新しました。':`${label()}の最高得点は${best.toLocaleString()}点です。`}満点は1,800点。</p><p>${type}${low?`　機密度の過小評価は${low}件。`:''}</p></div></section>
 <div class="facts"><div><span>賠償の試算</span><b>${st.dmg?yen(st.dmg):'0円'}</b></div><div><span>ゲーム内の処分</span><b>${MET[ix]}</b></div><div><span>機密度の正解</span><b>${lv}／12</b></div><div><span>取扱いの正解</span><b>${okn}／${flat.length}</b></div></div>
 <div class="row"><button class="btn red" id="ag">もう一度（問題が入れ替わります）</button><button class="btn alt" id="ot">「${MODES[st.mode==='fixed'?'tour':'fixed'].name}」に挑戦</button><button class="btn alt" id="cp">結果をコピー</button><button class="link" id="hm">表紙に戻る（基準を選び直す）</button><button class="link" id="src">金額と処分の根拠</button></div>
 <section class="review"><h2>${wrong.length?'見直す情報':'全問正解。見直しはありません'}</h2><ul>${wrong.map(l=>{const r=RULES[l.c.inst];return `<li><b>${l.c.title}</b>（${r.name}：${r.levels[l.c.lv]}）<br>${l.lvok?'':l.c.why+'<br>'}${l.c.sv.filter((s,i)=>l.gs[i]!=='ok').map(s=>`${s.label}：<b>${s.opts[s.ans]}</b>。${s.why}`).join('<br>')}</li>`}).join('')}</ul>
 <p class="note">ここでの正解は、学習用に作った架空の基準によるものです。ご自身の所属先の規程と、最新の版を必ず確認してください。</p></section>`;
 $('#ag').onclick=()=>start(st.practice);$('#ot').onclick=()=>{mode=st.mode==='fixed'?'tour':'fixed';setHash();start(st.practice)};$('#hm').onclick=home;$('#src').onclick=showSrc;
 $('#cp').onclick=async e=>{const t=`機密ゲート24時【${label()}】${st.score}点（${rank}）／機密度 ${lv}/12／賠償の試算 ${st.dmg?yen(st.dmg):'0円'}／処分 ${MET[ix]}${st.practice?'／練習':''}`;try{await navigator.clipboard.writeText(t);e.target.textContent='コピーしました'}catch{dlg(`<p>${t}</p>`)}};scrollTo(0,0);
}
home();
})();
