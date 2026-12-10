// ノーツを叩いた音（ゲームとエディタで共通）。その場で合成する
// 種類: tap＝タンッ（芯のある打撃音）／clap＝パンッ（手拍子）／kick＝ドンッ（低い太鼓）／click＝カッ（前の音）
window.HIT_TYPES=[['tap','タンッ（打撃）'],['clap','パンッ（手拍子）'],['kick','ドンッ（太鼓）'],['click','カッ（前の音）']];
window.makeHit=function(ctx,type){
 const sr=ctx.sampleRate,len=Math.floor(sr*(type==='kick'?.22:.16)),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0);
 let ph=0,ph2=0,pn=0,lp=0,bp1=0,bp2=0;
 const noise=()=>Math.random()*2-1;
 for(let i=0;i<len;i++){const t=i/sr;let v=0;
  if(type==='tap'){
   // 低い芯（180→70Hzに落ちる）＋ 当たりの硬い高音 ＋ 一瞬のノイズ
   const f=70+110*Math.exp(-t*45);ph+=2*Math.PI*f/sr;
   const body=Math.sin(ph)*Math.exp(-t*28)*.9;
   ph2+=2*Math.PI*1850/sr;const ping=Math.sin(ph2)*Math.exp(-t*70)*.32;
   const n=noise(),hp=n-pn;pn=n;const snap=hp*Math.exp(-t*420)*.75;
   v=body+ping+snap;
  }else if(type==='clap'){
   // 少しずれた3回の破裂＋残響を帯域フィルタしたノイズ
   const n=noise();bp1+=.35*(n-bp1);bp2+=.35*(bp1-bp2);const band=bp1-bp2;
   let env=0;for(const o of [0,.011,.022])if(t>=o)env=Math.max(env,Math.exp(-(t-o)*140));
   env=Math.max(env,t>.022?Math.exp(-(t-.022)*22)*.35:0);
   v=band*env*2.6;
  }else if(type==='kick'){
   const f=48+140*Math.exp(-t*38);ph+=2*Math.PI*f/sr;
   const n=noise(),hp=n-pn;pn=n;
   v=Math.sin(ph)*Math.exp(-t*16)*1.05+hp*Math.exp(-t*600)*.5;
  }else{
   const e=Math.exp(-t*85);v=(Math.sin(2*Math.PI*2350*t)*.45+Math.sin(2*Math.PI*3900*t)*.22+noise()*Math.exp(-t*300)*.7)*e;
  }
  d[i]=v*(t<.0006?t/.0006:1);
 }
 // 最大音量をそろえる
 let m=0;for(let i=0;i<len;i++)m=Math.max(m,Math.abs(d[i]));const k=m?.92/m:1;for(let i=0;i<len;i++)d[i]*=k;
 return b;
};
