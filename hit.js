// ノーツを叩いた音（ゲームとエディタで共通）。すべてその場で合成する
window.HIT_TYPES=[
 ['tap','タンッ（打撃）'],['sharp','カッ（明るく鋭い）'],['dry','カッ（乾いた）'],['dry2','カッ（乾いた・硬め）'],['dry3','カッ（乾いた・軽め）'],['clap','パンッ（手拍子）'],['kick','ドンッ（太鼓）'],['snare','タッ（スネア）'],
 ['rim','カンッ（リムショット）'],['hat','チッ（ハイハット）'],['tamb','シャン（タンバリン）'],['shaker','シャッ（シェイカー）'],
 ['wood','コッ（ウッドブロック）'],['knock','コツン（ノック）'],['cowbell','カンッ（カウベル）'],['tom','トンッ（タム）'],
 ['pop','ポンッ（ポップ）'],['drop','ポチャ（水滴）'],['bell','チーン（ベル）'],['glass','キンッ（グラス）'],
 ['chime','キラッ（チャイム）'],['coin','チャリン（コイン）'],['laser','ピュン（レーザー）'],['blip','ピッ（電子音）'],
 ['click','カッ（前の音）']
];
window.makeHit=function(ctx,type){
 const LEN={sharp:.07,dry:.05,dry2:.05,dry3:.04,kick:.24,tom:.22,bell:.45,glass:.35,chime:.35,coin:.3,tamb:.22,cowbell:.2,drop:.18,laser:.16};
 const sr=ctx.sampleRate,len=Math.floor(sr*(LEN[type]||.16)),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
 const P=[0,0,0,0,0,0];let pn=0,b1=0,b2=0,lp=0;
 const noise=()=>Math.random()*2-1;
 const osc=(k,f)=>{P[k]+=2*Math.PI*f/sr;return Math.sin(P[k])};
 const sq=(k,f)=>osc(k,f)>0?1:-1;
 const hp=()=>{const n=noise(),h=n-pn;pn=n;return h};
 const band=a=>{const n=noise();b1+=a*(n-b1);b2+=a*(b1-b2);return b1-b2};
 const E=(t,r)=>Math.exp(-t*r);
 for(let i=0;i<len;i++){const t=i/sr;let v=0;
  switch(type){
   // 乾いたカッ：響きを残さない、ごく短い帯域ノイズ＋すぐ止まる芯
   // 明るく鋭いカッ：高い帯域のアタック＋少し下がる短い高音＋ごく短い芯。残響なし
   case 'sharp':{const n=noise();b1+=.85*(n-b1);v=(n-b1)*E(t,330)*1.3+osc(0,2500-500*(1-E(t,80)))*E(t,95)*.55+osc(1,5200)*E(t,260)*.25+osc(2,950)*E(t,150)*.3;break}
   case 'dry':v=band(.55)*E(t,260)*1.6+osc(0,2900)*E(t,220)*.35+hp()*E(t,900)*.4;break;
   case 'dry2':v=band(.7)*E(t,320)*1.4+osc(0,3600)*E(t,260)*.45+osc(1,1400)*E(t,200)*.25+hp()*E(t,1200)*.5;break;
   case 'dry3':v=hp()*E(t,380)*.9+band(.8)*E(t,300)*.8;break;
   case 'tap':v=osc(0,70+110*E(t,45))*E(t,28)*.9+osc(1,1850)*E(t,70)*.32+hp()*E(t,420)*.75;break;
   case 'clap':{let e=0;for(const o of [0,.011,.022])if(t>=o)e=Math.max(e,E(t-o,140));e=Math.max(e,t>.022?E(t-.022,22)*.35:0);v=band(.35)*e*2.6;break}
   case 'kick':v=osc(0,48+140*E(t,38))*E(t,16)*1.05+hp()*E(t,600)*.5;break;
   case 'snare':v=osc(0,190+60*E(t,60))*E(t,30)*.55+band(.6)*E(t,24)*1.1;break;
   case 'rim':v=osc(0,1700)*E(t,90)*.5+osc(1,820)*E(t,70)*.45+hp()*E(t,500)*.6;break;
   case 'hat':v=hp()*E(t,55)*.9;break;
   case 'tamb':{const j=t*1e3%9<4?1:.55;v=hp()*(E(t,18)*.7)*j+osc(0,6200)*E(t,30)*.12;break}
   case 'shaker':v=band(.75)*Math.min(1,t/.012)*E(t,35)*1.2;break;
   case 'wood':v=osc(0,1050)*E(t,55)*.9+osc(1,2610)*E(t,120)*.25+hp()*E(t,900)*.3;break;
   case 'knock':{lp+=.12*(noise()-lp);v=osc(0,320+120*E(t,80))*E(t,45)*.85+lp*E(t,90)*1.4;break}
   case 'cowbell':v=(sq(0,587)+sq(1,845))*.5*E(t,22)*.6+osc(2,1200)*E(t,60)*.1;break;
   case 'tom':v=osc(0,120+90*E(t,20))*E(t,13)+hp()*E(t,500)*.3;break;
   case 'pop':v=osc(0,420+520*E(t,55))*E(t,30)*.9;break;
   case 'drop':v=osc(0,600+900*(1-E(t,30)))*E(t,28)*.8*Math.min(1,t/.003);break;
   case 'bell':v=(osc(0,1320)*.6+osc(1,1320*2.76)*.25*E(t,6)+osc(2,1320*5.4)*.12*E(t,12))*E(t,8);break;
   case 'glass':v=(osc(0,2350)*.55+osc(1,2350*2.32)*.3+osc(2,2350*4.1)*.15*E(t,20))*E(t,11)+hp()*E(t,700)*.25;break;
   case 'chime':{const f=t<.05?1568:2093;v=osc(0,f)*E(t<.05?t:t-.05,t<.05?40:10)*.7+osc(1,f*2.01)*E(t,18)*.2;break}
   case 'coin':{const f=t<.06?988:1319;v=sq(0,f)*E(t<.06?t:t-.06,t<.06?25:9)*.45;break}
   case 'laser':v=sq(0,2600*E(t,22)+180)*E(t,14)*.45;break;
   case 'blip':v=sq(0,1760)*(t<.045?1:E(t-.045,90))*.45;break;
   default:v=(osc(0,2350)*.45+osc(1,3900)*.22+noise()*E(t,300)*.7)*E(t,85);
  }
  d[i]=v*(t<.0006?t/.0006:1);
 }
 // 最大音量をそろえ、最後は自然に消す
 let m=0;for(let i=0;i<len;i++)m=Math.max(m,Math.abs(d[i]));const k=m?.92/m:1;
 const fo=Math.floor(sr*Math.min(.01,len/sr/4));for(let i=0;i<len;i++)d[i]*=k*(i>len-fo?(len-i)/fo:1);
 return b;
};
