/* 絵はすべてこのゲーム用に描いたオリジナルSVG。動画・GIF（tools/scenes.html）も同じ部品を使う */
const Art=(()=>{
const N='#1f2e5a',O='#f08a24',G='#4fa36b',B='#2f6fb5',R='#d7263d',Y='#ffc928',C='#f6e7d2',F='#7a5a45',D='#573d2f';
/* ラッコの検査官。x,y=足元中央, s=倍率 */
function otter(x,y,s=1,o={}){
  const m=o.mood||'ok',L=o.armL||[-62,-52],Rr=o.armR||[62,-52],bl=o.blink,tilt=o.tilt||0;
  const eye=bl?`<path d="M-24-150q7 6 14 0M10-150q7 6 14 0" stroke="${N}" stroke-width="4" fill="none"/>`:
   m==='shock'?`<circle cx="-18" cy="-151" r="10" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="18" cy="-151" r="10" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="-18" cy="-151" r="3" fill="${N}"/><circle cx="18" cy="-151" r="3" fill="${N}"/>`:
   m==='sad'?`<path d="M-27-156l16-6M27-156l-16-6" stroke="${N}" stroke-width="4"/><circle cx="-18" cy="-147" r="5" fill="${N}"/><circle cx="18" cy="-147" r="5" fill="${N}"/><path d="M22-140q7 12 0 15q-7-3 0-15" fill="#7cc4ea"/>`:
   m==='happy'?`<path d="M-26-147q8-11 16 0M10-147q8-11 16 0" stroke="${N}" stroke-width="5" fill="none"/>`:
   `<circle cx="-18" cy="-150" r="6" fill="${N}"/><circle cx="18" cy="-150" r="6" fill="${N}"/><circle cx="-16" cy="-152" r="2" fill="#fff"/><circle cx="20" cy="-152" r="2" fill="#fff"/>`;
  const mouth=m==='shock'?`<ellipse cx="0" cy="-119" rx="7" ry="9" fill="${D}"/>`:m==='sad'?`<path d="M-9-116q9-8 18 0" stroke="${D}" stroke-width="3" fill="none"/>`:`<path d="M-11-124q6 8 11 0q6 8 11 0" stroke="${D}" stroke-width="3" fill="none"/>`;
  const cap=o.cap===false?'':`<g transform="rotate(-4 0 -185)"><path d="M-48-184q0-34 48-36q48 2 48 36z" fill="${N}"/><path d="M-52-186h104q2 12-14 13h-76q-16-1-14-13" fill="#101a3a"/><path d="M-9-206h18v11l-9 7l-9-7z" fill="${Y}"/></g>`;
  const arm=(sx,p)=>`<path d="M${sx}-88Q${(sx+p[0])/2+(sx<0?-10:10)} ${(-88+p[1])/2+12} ${p[0]} ${p[1]}" stroke="${N}" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="${p[0]}" cy="${p[1]}" r="12" fill="${F}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(${tilt})" stroke-linecap="round" stroke-linejoin="round">
  <path d="M30-22q48 6 56-20" stroke="${F}" stroke-width="20" fill="none"/>
  <ellipse cx="-22" cy="-5" rx="22" ry="9" fill="${D}"/><ellipse cx="22" cy="-5" rx="22" ry="9" fill="${D}"/>
  <path d="M-46-10Q-54-104 0-106Q54-104 46-10Q0 4-46-10" fill="${o.cap===false?F:N}"/>
  ${o.cap===false?`<ellipse cx="0" cy="-50" rx="28" ry="38" fill="${C}"/>`:`<path d="M-13-102L0-84L13-102" fill="#fff"/><path d="M0-86l-6 8l6 34l6-34z" fill="${R}"/><path d="M20-74l10 4v9l-10 7l-10-7v-9z" fill="${Y}"/><path d="M-45-30h90v10h-91z" fill="#101a3a"/>`}
  <circle cx="-45" cy="-172" r="13" fill="${F}"/><circle cx="45" cy="-172" r="13" fill="${F}"/>
  <ellipse cx="0" cy="-144" rx="56" ry="50" fill="${F}"/><ellipse cx="0" cy="-133" rx="45" ry="36" fill="${C}"/>
  ${eye}<ellipse cx="0" cy="-134" rx="10" ry="7" fill="${D}"/>${mouth}
  <path d="M-30-128l-24-5M-30-121l-24 4M30-128l24-5M30-121l24 4" stroke="${D}" stroke-width="2"/>
  <circle cx="-34" cy="-130" r="6" fill="#f3a78c" opacity=".7"/><circle cx="34" cy="-130" r="6" fill="#f3a78c" opacity=".7"/>
  ${cap}${arm(-38,L)}${arm(38,Rr)}${o.extra||''}</g>`;
}
const cloud=(x,y,s=1,col='#fff',face='')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 40a34 34 0 0 1 4-68a48 48 0 0 1 88-18a40 40 0 0 1 62 34a27 27 0 0 1 2 52z" fill="${col}" stroke="${N}" stroke-width="5" stroke-linejoin="round"/>${face}</g>`;
const paper=(x,y,r=0,s=1,c=O)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-26-34h38l14 14v54h-52z" fill="#fff" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="M-15-8h30M-15 4h30M-15 16h20" stroke="${c}" stroke-width="5"/></g>`;
/* 手荷物X線風の持ち物。半透明の重なりで素材を描く */
const P=(d,c,o=.55)=>`<path d="${d}" fill="${c}" fill-opacity="${o}" stroke="${c}" stroke-width="3"/>`;
const sheet=(x=0,r=0)=>`<g transform="translate(${x} 0) rotate(${r})">${P('M-52-68h80l24 24v112h-104z',O,.28)}</g>`;
const lines=(n,y=-20,w=60)=>Array.from({length:n},(_,i)=>`<path d="M-34 ${y+i*17}h${i%3==2?w*.6:w}" stroke="${B}" stroke-width="5" opacity=".75"/>`).join('');
const man=(x,y,c=B)=>`<circle cx="${x}" cy="${y}" r="9" fill="${c}" opacity=".7"/><path d="M${x-15} ${y+27}q0-16 15-16t15 16z" fill="${c}" opacity=".7"/>`;
const items={
 chart:()=>sheet(14,7)+sheet()+P('M-22-80h44v20h-44z',B,.7)+P('M-8-46h16v16h16v16h-16v16h-16v-16h-16v-16h16z',G,.75)+lines(3,24),
 names:()=>sheet(-12,-6)+sheet()+[-40,-4,32].map(y=>man(-28,y)+`<path d="M0 ${y+8}h36" stroke="${G}" stroke-width="6" opacity=".7"/>`).join(''),
 idcard:()=>P('M-84-50h168v100h-168z',O,.3)+P('M-84-50h168v20h-168z',B,.6)+man(-46,-8,G)+lines(1,-10,0)+`<path d="M-8-8h72M-8 10h50" stroke="${B}" stroke-width="6" opacity=".7"/><text x="-8" y="38" font-size="22" font-weight="700" fill="${N}" opacity=".75">●●●● ●●●●</text>`,
 health:()=>sheet(10,6)+sheet()+P('M0 8C-60-30-26-66 0-38C26-66 60-30 0 8z',O,.65)+`<path d="M-42 38h20l8-16l14 32l12-24l6 8h24" stroke="${B}" stroke-width="5" fill="none"/>`,
 exam:()=>sheet(-14,-8)+sheet()+`<text x="-36" y="-26" font-size="28" font-weight="800" fill="${N}" opacity=".75">問1</text>`+lines(4,-8)+`<g transform="rotate(38) translate(50 -30)">${P('M-8-60h16v96l-8 20l-8-20z',G,.6)}</g>`,
 score:()=>sheet(12,6)+sheet()+[[-34,30],[-10,52],[14,20],[38,64]].map(a=>P(`M${a[0]-8} 48v-${a[1]}h16v${a[1]}z`,a[0]%4?G:B,.65)).join('')+`<text x="-38" y="-30" font-size="26" font-weight="800" fill="${N}" opacity=".7">優良可</text>`,
 idea:()=>P('M-24 30Q-58-6-40-40Q-22-72 0-72T40-40Q58-6 24 30z',O,.45)+P('M-24 34h48v14h-48zM-18 52h36v12h-36z',B,.7)+`<path d="M-14 28L-18-16L0 0L18-16L14 28" stroke="${G}" stroke-width="6" fill="none"/>`,
 thesis:()=>P('M-92-56q46-16 92 6v104q-46-22-92-6z',O,.35)+P('M92-56q-46-16-92 6v104q46-22 92-6z',G,.3)+[-30,-10,10].map(y=>`<path d="M-76 ${y}q30-7 60 3M16 ${y+3}q30-10 60-3" stroke="${B}" stroke-width="5" fill="none" opacity=".7"/>`).join(''),
 phone:()=>P('M-46-76h92v152h-92z',B,.35)+P('M-36-60h72v110h-72z',O,.28)+[-46,-16,14].map(y=>man(-20,y,G)+`<path d="M4 ${y+8}h24" stroke="${N}" stroke-width="5" opacity=".6"/>`).join(''),
 memo:()=>sheet(-10,-8)+sheet(8,5)+lines(5,-30)+P('M10-88q18 0 18 18v40h-12v-40q0-6-6-6z',B,.7),
 stats:()=>P('M-88-60h176v110h-176z',B,.25)+P('M-20 50h40v18h-40z',B,.6)+[[-64,40],[-34,64],[-4,28],[26,76],[56,52]].map((a,i)=>P(`M${a[0]} 40v-${a[1]}h20v${a[1]}z`,i%2?G:O,.65)).join(''),
 web:()=>P('M-92-62h184v124h-184z',G,.25)+P('M-92-62h184v24h-184z',B,.6)+P('M-76-22h64v66h-64z',O,.45)+`<path d="M6-14h68M6 6h68M6 26h44" stroke="${B}" stroke-width="6" opacity=".7"/>`,
};
const item=k=>(items[k]||items.memo)();
return {otter,cloud,paper,item,N,O,G,B,R,Y,C,F,D};
})();
