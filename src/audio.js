/* ===== sound: adaptive gamelan score, nature, effects, character voices ===== */
const SLEN=[0,2,5,7,9],PENT=[0,2,4,7,9],MIN=[0,3,5,7,10];
const I=[0,4,7],V=[-5,-1,2],vi=[-3,0,4],IV=[-7,-3,0],i_=[0,3,7],VI=[-4,0,3],VII=[-2,2,5],iv=[-7,-4,0];
/* the SEGARA melody: heard in the menu, at rest, at the farewell and in full at the end */
const TUNE=['7-----6-5---3---','6-------3-------','5-----6-7---9---','9---8-7-5-------','7-----8-9---8---','6---7-6-3-------','5---4-5-7---5---','4---5---5-------'],REST='................';
/* one character = one sixteenth. ch: chords by bar. arp: chord tones 0-5. mel: scale steps. bass: 0 root, 1 fifth, 2 octave */
const THEMES={
 menu:{b:82,r:146.8,s:PENT,ch:[I,V,vi,IV],pad:.05,arp:['0.1.2.3.4.3.2.1.'],mel:[...TUNE],bass:['0.......0...1...'],drum:['x.......o.......'],shake:.5,gong:4},
 serene:{b:72,r:174.6,s:PENT,ch:[I,V,vi,IV],pad:.055,arp:['0...2...3...2...'],mel:[...Array(4).fill(REST),...TUNE],bass:['0...............'],gong:4},
 village:{b:96,r:164.8,s:PENT,ch:[vi,IV,I,V],pad:.045,arp:['0.2.3.2.4.3.2.1.'],mel:['7---5---4---5---',REST,'5---7---8-7-5---',REST,'7---9---8---7---',REST,'5---6---7---6---','6---------------'],bass:['0.....0.1.......'],drum:['x..t..o.x.t.o...'],shake:.7,hot:{arp:['3434454534344545'],drum:['x.t.x.t.x.t.x.t.']}},
 day:{b:112,r:196,s:PENT,ch:[I,IV,I,V],pad:.03,arp:['0.23..3.4.3.2.1.'],mel:['7-.7-.8-7---5---','9---8-7-5-------','7-.7-.8-9---8---','6---8---6-------','7-.7-.8-7---5---','9-.9-.a-9---7---','8---7---5---3---','6---5---3-------',REST,REST,REST,REST],bass:['0..0..1.0...2...'],drum:['x..to.t.x.t.o.t.'],shake:1},
 dusk:{b:88,r:164.8,s:PENT,ch:[vi,IV,I,V],pad:.05,arp:['0...2.3...4.3...'],mel:['7-------5---4---','5-------........','8-------7---5---','6-------........'],bass:['0.......1.......'],drum:['x.......o...t...'],shake:.4,gong:8},
 race:{b:148,r:196,s:PENT,ch:[vi,IV,I,V],pad:.028,arp:['0232343202323432'],mel:['9---7---9-a-9-7-','9-------7---....','8---7---8-9-8-7-','6-------8---....','9---7---9-a-c---','c---a---9-------','8---9-8-7---5---','6---8---b-------'],bass:['0.0.0.2.0.0.1.2.'],drum:['x...o.t.x.x.o.t.'],shake:1,hot:{drum:['x.t.x.t.x.t.xtxt'],arp:['3535454535354545']}},
 chase:{b:132,r:220,s:PENT,ch:[I,I,IV,V],pad:0,pluck:['0.2.3...2.0.....','2.3.4...3.2.....','0.2.3.4.5...3...','4.3.2.1.0.......'],mel:[REST,REST,REST,REST,'7.7.8.7.5...3...','5.5.7.5.3.......','9.9.a.9.7...5...','8.7.6.5.6.......'],bass:['0...1...0...1...'],drum:['x...o...x...o.t.'],shake:1},
 stealth:{b:84,r:110,s:MIN,ch:[i_,i_,VI,VII],pad:.075,arp:['0.....2.....1...',REST],bass:['0.......0.......'],drum:['x..x............'],gong:4,hot:{drum:['x.x.x.x.x.x.x.x.'],arp:['0.2.1.2.0.2.3.2.'],bass:['0.0.0.0.0.0.0.0.']}},
 farewell:{b:60,r:146.8,s:PENT,ch:[vi,IV,I,V],pad:.075,arp:[REST,REST,REST,REST,'0...2...3...2...'],mel:['5-----6-7---9---','9---8-7-5-------','7-----6-5---3---','6-------3-------','5---4-5-7---5---','4---5---5-------','7-----8-9---8---','6-------3-------'],gong:4},
 nyale:{b:108,r:174.6,s:PENT,ch:[I,vi,IV,V],pad:.045,arp:['0234543202345432'],mel:Array(4).fill(REST),bass:['0.......1...0...'],drum:['x.......o.......'],shake:.5,mid:{mel:[...TUNE.slice(0,1),'5-----6-7---5---','9---8-7-5-------','6---8---6-------'],drum:['..t...t...t.t...']},hot:{arp:['5.4.5.4.5.4.5.4.'],drum:['....x.......x.x.']}},
 finale:{b:80,r:174.6,s:PENT,ch:[I,V,vi,IV],pad:.075,arp:['0.2.3.4.5.4.3.2.'],mel:[...TUNE],mel2:1,bass:['0.....1.2...1...'],drum:['x...t...o...t.t.'],shake:.7,gong:4}};
class Sound{
 constructor(ac,film=false){this.ac=ac;this.film=film;const g=(v,to)=>{const n=ac.createGain();n.gain.value=v;if(to)n.connect(to);return n};
  const cp=ac.createDynamicsCompressor();cp.threshold.value=-15;cp.ratio.value=3.500;cp.attack.value=.004;cp.release.value=.2;this.out=g(1,cp);cp.connect(ac.destination);
  this.lp=ac.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.lp.connect(this.out);this.musV=g(.8,this.lp);this.duck=g(1,this.musV);this.mus=g(1,this.duck);this.sfxV=g(.9,this.out);this.sfx=g(1,this.sfxV);this.amb=g(1,this.sfxV);
  const sr=ac.sampleRate,nb=this.noise=ac.createBuffer(1,sr*3,sr),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=ac.createBuffer(2,sr*(film?4:2.200),sr);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let s=0;for(let i=0;i<q.length;i++){const t=i/sr;s+=((Math.random()*2-1)-s)*(.75*Math.exp(-t*1.600)+.06);q[i]=s*Math.exp(-t*(film?1.450:2.700))*(t<.012?t/.012:1)}}
  this.rev=ac.createConvolver();this.rev.buffer=ir;const rg=g(.5,this.out);this.rev.connect(rg);this.send=g(film?.42:.33,this.rev);this.duck.connect(this.send);const sv=g(.13,this.rev);this.sfx.connect(sv);
  this.heat=0;this.live=0;this.decks=[];this.cache={}}
 /* --- instruments --- */
 osc(type,f,t,l,to,det=0){const o=this.ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+l);this.live++;o.onended=()=>{this.live--;o.disconnect()};return o}
 env(t,a,v,l,to){const g=this.ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+l);g.connect(to);return g}
 pan(p,to){const n=this.ac.createStereoPanner();n.pan.value=p<-1?-1:p>1?1:p;n.connect(to);return n}
 hit(t,v,l,f,type,to,q=1,f2){v*=type=='bandpass'?4.200:type=='lowpass'?Math.min(8,2.400*Math.sqrt(1000/Math.min(f,f2||f))):1;const s=this.ac.createBufferSource(),b=this.ac.createBiquadFilter(),g=this.env(t,.002,v,l,to);s.buffer=this.noise;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+l);s.connect(b).connect(g);s.start(t,Math.random()*2);s.stop(t+l+.02);this.live++;s.onended=()=>{this.live--;s.disconnect()}}
 metal(f,v,t,l,to){const o=f>900?.7:1;for(const[m,a,q,d]of[[1,1,1,-2],[1,.5,.95,4],[2,.16,.5,0],[3,.05,.25,0],[2.760,.035,.12,0]])if(f*m<9000)this.osc('sine',f*m,t,l*q+.02,this.env(t,.004,v*a*o,l*q,to),d)}
 gong(f,v,t,to,l=4.500){for(const[m,a,q]of[[1,1,1],[1.012,.6,.9],[2.020,.36,.55],[2.980,.2,.36],[4.150,.1,.2]]){const o=this.osc('sine',f*m*1.015,t,l*q+.02,this.env(t,.012,v*a,l*q,to));o.frequency.exponentialRampToValueAtTime(f*m,t+.35)}}
 flute(f,v,t,l,to){const g=this.ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(this.film?Math.min(.14,l*.4):.07));g.gain.setValueAtTime(v,t+Math.max(this.film?.15:.08,l-.1));g.gain.linearRampToValueAtTime(.0001,t+l+.06);g.connect(to);const vb=this.ac.createOscillator(),vg=this.ac.createGain();vb.frequency.value=5.300;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.011,t+Math.min(l,.5));vb.connect(vg);vb.start(t);vb.stop(t+l+.1);for(const[m,a]of[[1,1],[2,.22],[3,.07]]){const q=this.ac.createGain();q.gain.value=a;q.connect(g);const o=this.osc('sine',f*m*.985,t,l+.08,q);o.frequency.linearRampToValueAtTime(f*m,t+.07);vg.connect(o.frequency)}this.hit(t,v*.1,Math.min(l,.35),f*2,'bandpass',to,3)}
 kick(v,t,to,f=62){const o=this.osc('sine',f*2.600,t,.42,this.env(t,.002,v,.4,to));o.frequency.exponentialRampToValueAtTime(f,t+.07);this.hit(t,v*.25,.03,1500,'lowpass',to)}
 dung(v,t,to,f=135){const o=this.osc('triangle',f*1.500,t,.26,this.env(t,.002,v,.24,to));o.frequency.exponentialRampToValueAtTime(f,t+.05);this.hit(t,v*.2,.04,2200,'bandpass',to)}
 tak(v,t,to){this.hit(t,v*.45,.055,2900,'bandpass',to,1.600);this.osc('triangle',540,t,.05,this.env(t,.001,v*.4,.045,to))}
 pluck(f,v,t,l,to){const q=this.ac.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(f*7,t);q.frequency.exponentialRampToValueAtTime(f*1.500,t+l*.6);q.connect(to);this.osc('triangle',f,t,l+.02,this.env(t,.006,v*1.300,l,q));this.osc('sine',f*2,t,l*.5+.02,this.env(t,.004,v*.35,l*.5,q))}
 pad(fs,v,t,l,to){const q=this.ac.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(700,t);q.frequency.linearRampToValueAtTime(1900,t+l*.5);q.frequency.linearRampToValueAtTime(700,t+l);q.connect(to);const g=this.ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+l*.35);g.gain.setValueAtTime(v,t+l*.7);g.gain.linearRampToValueAtTime(.0001,t+l*1.150);g.connect(q);if(this.film){const w=this.ac.createBiquadFilter(),e=this.ac.createGain();w.type='lowpass';w.frequency.setValueAtTime(420,t);w.frequency.linearRampToValueAtTime(950,t+l*.55);w.frequency.linearRampToValueAtTime(420,t+l);e.gain.value=.34;w.connect(e).connect(g);[fs[0]/2,...fs].forEach((f,i)=>{for(const d of[-9,7])this.osc('sawtooth',f,t,l*1.170,w,d+i)})}fs.forEach((f,i)=>{const p=this.pan((i-1)*.5,g);this.osc('triangle',f,t,l*1.170,p,-5);this.osc('triangle',f,t,l*1.170,p,5);this.osc('sine',f*2,t,l*1.170,p,3)})}
 /* --- score --- */
 note(T,n,oct=1){const s=T.s,o=Math.floor(n/s.length);return T.r*oct*2**(o+(s[(n%s.length+s.length)%s.length])/12)}
 step(T,i,t,to,h){const S=15/T.b,bar=i/16|0,k=i%16,G=a=>a&&a[bar%a.length],num=c=>c==null||c=='.'||c=='-'?-1:parseInt(c,16),hu=()=>Math.random()*(this.film?.022:.008),vel=k%4==0?1:k%2?.62:.8,C=T.ch[bar%T.ch.length],semi=(n,o=0)=>T.r*2**(n/12+o),tone=n=>C[n%3]+12*(n/3|0);
  if(k==0){if(T.pad)this.pad(C.map(n=>semi(n)),T.pad*.8,t,S*16,to);if(T.gong&&bar%T.gong==0)this.gong(semi(0,-1),.11,t,to)}
  const lay=(L,m)=>{let c=num(G(L.arp)?.[k]);if(c>=0&&(!this.film||k%4==0||Math.random()<.55))this.metal(semi(tone(c),1),(this.film?.034+Math.random()*.012:.062)*vel*m,t+hu(),this.film?2.200:1.300,this.pan((c%4-1.500)*.22,to));c=num(G(L.pluck)?.[k]);if(c>=0)this.pluck(semi(tone(c),1),.075*m,t,.22,this.pan(.2,to));c=num(G(L.bass)?.[k]);if(c>=0)this.pluck(semi(C[0]+[0,7,12][c],-1),.15*m,t,.45,to);
   const f=G(L.mel);c=num(f?.[k]);if(c>=0){let l=1;while(k+l<16&&f[k+l]=='-')l++;const s=T.s,q=s[c%5]+12*(c/5|0);this.flute(semi(q),.1*m,t+.01,l*S*.96,this.pan(-.12,to));if(T.mel2||l<3)this.metal(semi(q,1),.05*m,t,1.200,this.pan(.15,to))}
   const d=G(L.drum)?.[k];if(d=='x')this.kick((this.film?.13:.22)*vel*m,t,to);else if(d=='o')this.dung(.12*m,t+hu(),to);else if(d=='t'&&!this.film)this.hit(t+hu(),.012*m,.05,6200,'highpass',this.pan(.2,to))};
  lay(T,1);if(T.mid&&h>.3)lay(T.mid,.9);if(T.hot&&h>.62)lay(T.hot,.7);if(T.shake&&!this.film&&k%2==0)this.hit(t+hu(),(k%4==2?.016:.008)*T.shake,.04,7000,'highpass',to)}
 theme(name,fadeIn=.9){if(this.now==name)return;this.now=name;const t=this.ac.currentTime;for(const d of this.decks)if(!d.end){d.end=t+(this.film?3.400:1.600);d.g.gain.cancelScheduledValues(t);d.g.gain.setValueAtTime(d.g.gain.value,t);d.g.gain.linearRampToValueAtTime(0,t+(this.film?3.200:1.400))}if(!name)return;const g=this.ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+fadeIn);g.connect(this.mus);this.decks.push({T:THEMES[name],g,i:0,t:t+.12})}
 tick(){const n=this.ac.currentTime;for(const d of[...this.decks]){if(d.end&&n>d.end){d.g.disconnect();this.decks.splice(this.decks.indexOf(d),1);continue}if(d.t<n-.6)d.t=n+.05;if(d.end)continue;while(d.t<n+.22){this.step(d.T,d.i++,d.t,d.g,this.heat);d.t+=15/d.T.b}}}
 setDuck(v){const p=this.duck.gain,t=this.ac.currentTime;if(this.dv==v)return;this.dv=v;p.cancelScheduledValues(t);p.setTargetAtTime(v,t,this.film?.45:.18)}
 muffle(on){this.lp.frequency.setTargetAtTime(on?480:18000,this.ac.currentTime,.12)}
 /* --- nature: endless beds whose level the game sets --- */
 bed(k){if(this.cache[k])return this.cache[k];const ac=this.ac,sr=ac.sampleRate,g=ac.createGain();g.gain.value=0;g.connect(this.amb);const loop=(buf,f,type,q=.6)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=buf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);s.start();return b};
  const lfo=(to,hz,amt)=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=hz;a.gain.value=amt;o.connect(a).connect(to);o.start()};
  if(k=='sea'){const a=ac.createGain();a.gain.value=.6;loop(this.noise,480,'lowpass').connect(a).connect(g);lfo(a.gain,.11,.34);const b=ac.createGain();b.gain.value=.05;loop(this.noise,2600,'bandpass').connect(b).connect(g);lfo(b.gain,.11,.045)}
  if(k=='wind'){const f=loop(this.noise,420,'bandpass',1.600);f.connect(g);lfo(f.frequency,.13,190)}
  if(k=='rain'){loop(this.noise,2400,'highpass').connect(g);const l=ac.createGain();l.gain.value=1.200;loop(this.noise,320,'lowpass').connect(l).connect(g)}
  if(k=='cricket'||k=='fire'){const b=ac.createBuffer(1,sr*4,sr),d=b.getChannelData(0);if(k=='fire'){for(let n=0;n<70;n++){const s=Math.random()*(d.length-900)|0,a=.2+Math.random()*.8;for(let i=0;i<800;i++)d[s+i]+=(Math.random()*2-1)*a*Math.exp(-i/(60+a*120))}}else for(let i=0;i<d.length;i++){const t=i/sr,c=(t*1.250)%1,q=c<.42?Math.max(0,Math.sin(c/.42*Math.PI*14))**2*Math.sin(c/.42*Math.PI):0;d[i]=(Math.sin(t*2*Math.PI*4350)+.5*Math.sin(t*2*Math.PI*4710)*(((t*.75)%1)<.5?1:0))*q*.4}const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(g);s.start()}
  return this.cache[k]=g}
 nature(o){const t=this.ac.currentTime;for(const k in o){if(!o[k]&&!this.cache[k])continue;this.bed(k).gain.setTargetAtTime(o[k],t,.5)}}
 bird(p=0){const t=this.ac.currentTime+.02,to=this.pan(p,this.amb),n=2+Math.random()*4|0,f=2300+Math.random()*1500;for(let i=0;i<n;i++){const s=t+i*.13,o=this.osc('sine',f*(1+Math.random()*.2),s,.1,this.env(s,.012,.028,.09,to));o.frequency.exponentialRampToValueAtTime(f*(.75+Math.random()*.6),s+.08)}}
 /* --- effects: small variation each time, optional place {p:pan, v:volume} --- */
 fx(n,a=0,at){if(this.live>150&&n=='step')return;const t=this.ac.currentTime+.002,v=at?.v??1;if(v<.02)return;const lift={step:2.800,jump:2.500,land:2.500,click:2,next:2.500,hover:3,cluck:4,tick:2.200,miss:3.500,scoop:1.700,torch:1.600,count:1.500}[n]||1,bus=this.ac.createGain();bus.gain.value=lift;bus.connect(at?this.pan(at.p||0,this.sfx):this.sfx);setTimeout(()=>bus.disconnect(),6500);const to=bus,r=1+(Math.random()-.5)*.1,bell=(st,vol,l,d=0)=>this.metal(523.3*2**(st/12),vol*v,t+d,l,to),up=SLEN;
  switch(n){
   case'step':if(a==2)this.hit(t,.012*v,.24,520*r,'lowpass',to,.5,240);break;
   case'jump':{const o=this.osc('sine',240*r,t,.2,this.env(t,.01,.11,.18,to));o.frequency.exponentialRampToValueAtTime(560*r,t+.14);this.hit(t,.05,.12,900,'bandpass',to,1,2400);break}
   case'land':if(a==2)this.hit(t,.07,.32,900,'lowpass',to,.5,300);else this.kick(.05,t,to,70);break;
   case'hover':bell(24,.016,.12);break;case'click':bell(12,.045,.4);bell(19,.02,.3,.03);break;case'open':bell(7,.05,.5);bell(12,.05,.7,.07);break;case'next':bell(16,.02,.3);break;
   case'torch':this.hit(t,.16,.7,500,'bandpass',to,.7,2600);this.hit(t+.1,.18,.9,300,'lowpass',to);bell(7,.06,.9,.05);break;
   case'lantern':this.hit(t,.22,.35,700,'bandpass',to,.8,3000);[0,4,7,12].forEach((q,i)=>bell(up[a%5]+q,.09,1.600,i*.065));break;
   case'out':this.hit(t,.12,.7,2600,'bandpass',to,.8,240);{const o=this.osc('triangle',330,t+.05,.62,this.env(t+.05,.01,.11,.6,to));o.frequency.exponentialRampToValueAtTime(98,t+.6)}break;
   case'ring':bell(up[a%5]+12*(a/5|0),.13,1.100);bell(up[a%5]+12*(a/5|0)+7,.07,.9,.04);this.hit(t,.12,.22,1200,'bandpass',to,1,5200);break;
   case'catch':{const q=up[a%5]+12*(a/5|0);bell(q,.13,.8);bell(q+12,.06,.6,.05);const o=this.osc('sine',420,t,.12,this.env(t,.004,.14,.11,to));o.frequency.exponentialRampToValueAtTime(1150,t+.09);break}
   case'gold':[0,4,7,12,16].forEach((q,i)=>bell(12+q,.1,1.400,i*.045));break;
   case'scoop':this.hit(t,.13,.3,700,'bandpass',to,.7,2600);this.hit(t+.09,.07,.26,1900,'bandpass',to,.8,800);break;
   case'splash':this.hit(t,.2,.75,2400,'lowpass',to,.5,300);this.hit(t+.05,.2,.6,3200,'highpass',to);this.kick(.32,t,to,48);break;
   case'wave':this.hit(t,.2,2.600,220,'lowpass',to,.6,1500);break;
   case'warn':[0,.16].forEach(d=>{this.metal(659,.12,t+d,.3,to);this.metal(698,.1,t+d,.3,to)});break;
   case'tick':bell(a?19:12,.035,.25);break;case'count':bell(0,.17,.6);this.dung(.24,t,to);break;case'go':[0,7,12].forEach(q=>bell(q,.13,1.400));this.kick(.4,t,to);break;
   case'alert':[0,.09,.18].forEach((d,i)=>this.osc('square',[880,880,1175][i],t+d,.09,this.env(t+d,.003,.055*v,.085,to)));this.gong(82,.3*v,t,to,1.400);break;
   case'join':[0,4,7].forEach((q,i)=>bell(q+5,.08,.7,i*.06));break;case'safe':[0,7,12].forEach((q,i)=>bell(up[a%5]+q,.09,1,i*.05));break;
   case'cluck':{const k=a?5:2;for(let i=0;i<k;i++){const s=t+i*(a?.07:.12),o=this.osc('sawtooth',620*r,s,.075,this.env(s,.005,.05*v,.07,to));o.frequency.linearRampToValueAtTime((a?1500:980)*r,s+.03);o.frequency.linearRampToValueAtTime(480,s+.07)}break}
   case'coin':{const q=[0,2,4,7,9,12,14,16][Math.min(7,a)];bell(12+q,.1,.18);bell(17+q,.1,.55,.055);break}case'dash':this.hit(t,.14,.26,600,'bandpass',to,.8,3200);break;case'jump2':{const o=this.osc('sine',420*r,t,.24,this.env(t,.01,.11,.22,to));o.frequency.exponentialRampToValueAtTime(980*r,t+.17);bell(12,.05,.5);break}case'buy':[0,4,7,12].forEach((q,i)=>bell(12+q,.12,1.300,i*.07));this.hit(t,.06,.3,4000,'highpass',to);break;
   case'flower':[0,2,4,7,9,12].forEach((q,i)=>bell(12+q,.07,1.500,i*.06));break;case'clean':bell(9,.08,.6);bell(14,.08,.9,.08);this.hit(t,.1,.12,3400,'bandpass',to);break;
   case'star':bell([0,4,7][a],.2,1.900);bell([12,16,19][a],.1,1.600,.03);this.hit(t,.14,.3,2500,'highpass',to);this.kick(.24,t,to);break;case'sum':bell(24,.012,.12);break;
   case'win':[0,4,7,12,16,19].forEach((q,i)=>bell(q,.12,1.500,i*.085));this.gong(98,.3,t+.5,to,3);break;case'lose':[7,3,0,-5].forEach((q,i)=>bell(q-12,.13,1,i*.17));break;
   case'chapter':this.gong(65.400,.34,t,to,5);this.gong(98,.24,t+.05,to,4);[0,1,3,7,8,12].forEach((q,i)=>bell(q-12,.07,1.800,.35+i*.09));break;
   case'thunder':this.hit(t,.3*v,2.900,130,'lowpass',to,.7,55);this.hit(t,.3*v,.35,900,'lowpass',to,.6,200);this.hit(t+.4,.16*v,2.200,90,'lowpass',to);break;
   case'heart':this.kick(.3*v,t,to,46);this.kick(.2*v,t+.17,to,42);break;
   case'drum':[()=>{this.kick(.75,t,to,58);this.gong(58,.12,t,to,.9)},()=>{this.dung(.6,t,to,128);this.dung(.2,t,to,192)},()=>{this.tak(.55,t,to);this.dung(.3,t,to,230)}][a]();break;case'miss':this.hit(t,.12,.12,300,'lowpass',to);this.osc('square',110,t,.12,this.env(t,.004,.05,.11,to));break}}

}
