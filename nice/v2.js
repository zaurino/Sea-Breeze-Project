const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const root=document.documentElement,nav=$('#nav'),links=$('#links'),menu=$('#menu');

// меню
const toggleMenu=open=>{links.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'Закрыть':'Меню'};
menu.onclick=()=>toggleMenu(!links.classList.contains('open'));
links.onclick=e=>{if(e.target.closest('a'))toggleMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggleMenu(false);menu.focus()}});
let last=scrollY;
const onScroll=()=>{
  const y=scrollY;
  nav.classList.toggle('solid',y>innerHeight*.6);
  if(Math.abs(y-last)>6){nav.classList.toggle('away',y>last&&y>innerHeight*.6&&!links.classList.contains('open'));last=y}
};
addEventListener('scroll',onScroll,{passive:true});onScroll();
const spy=new IntersectionObserver(es=>es.forEach(e=>{
  const a=$(`#links a[href="#${e.target.id}"]`);
  if(a)e.isIntersecting?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');
}),{rootMargin:'-50% 0px -50% 0px'});
$$('main section').forEach(s=>spy.observe(s));

// с чего начну
const steps=$$('.steps li'),bars=$$('.bar i');
const setStep=p=>{
  const cur=Math.min(2,Math.floor(p*3));
  steps.forEach((s,i)=>{s.classList.toggle('on',i===cur);s.classList.toggle('past',i<cur)});
  bars.forEach((b,i)=>b.style.setProperty('--p',Math.min(1,Math.max(0,p*3-i))));
};

// сайт для инвесторов в телефоне: тексты взяты из investor.html
const site={
  ru:['Русский','Баку · Азербайджан','Ваш дом на Каспии','Запросить подборку'],
  fr:['Français','Bakou · Azerbaïdjan','Votre résidence sur la Caspienne','Demander une sélection'],
  en:['English','Baku · Azerbaijan','A home on the Caspian','Request a shortlist'],
  it:['Italiano','Baku · Azerbaigian','La tua casa sul Caspio','Richiedi una selezione'],
  az:['Azərbaycanca','Bakı · Azərbaycan','Xəzər sahilində eviniz','Təkliflər alın']};
const codes=Object.keys(site),web=$('.web'),copy=$('.copy'),tabs=$('.tabs');
tabs.innerHTML=codes.map(k=>`<button type="button" lang="${k}" data-l="${k}">${site[k][0]}</button>`).join('');
let lang='';
const setLang=k=>{
  if(k===lang)return;const first=!lang;lang=k;
  const put=()=>{copy.lang=k;[$('small',copy),$('strong',copy),$('u',copy)].forEach((e,i)=>e.textContent=site[k][i+1])};
  web.href='investor.html#'+k;
  $$('button',tabs).forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===k));
  if(first||!window.gsap||!root.classList.contains('motion'))return put();
  gsap.killTweensOf(copy);
  gsap.to(copy,{opacity:0,y:-14,duration:.16,onComplete(){put();gsap.fromTo(copy,{opacity:0,y:22},{opacity:1,y:0,duration:.5,ease:'expo.out'})}});
};
tabs.onclick=e=>{const b=e.target.closest('button');if(b)setLang(b.dataset.l)};
setLang('ru');

if(!window.gsap||!window.ScrollTrigger)root.classList.remove('motion');
if(root.classList.contains('motion')){
  gsap.registerPlugin(ScrollTrigger);
  const small=matchMedia('(max-width:760px)').matches;
  const scrub=(trigger,o={})=>({trigger,start:'top top',end:'bottom bottom',scrub:.6,...o});
  const enter=(trigger,start='top 82%')=>({trigger,start,once:true});

  gsap.to('.progress',{scaleX:1,ease:'none',scrollTrigger:{scrub:.3,start:0,end:'max'}});

  // первый экран: полёт от моря к берегу ведёт прокрутка
  $$('h1 span').forEach(w=>w.innerHTML=[...w.textContent].map(c=>`<i>${c}</i>`).join(''));
  const sea=$('.sea'),flight={intro:0,scroll:0};let at=0;
  const fly=()=>{
    if(scrollY>$('#top').offsetHeight||!sea.duration)return;
    const end=sea.duration-.08,to=Math.min(end,flight.intro*.7+flight.scroll*(end-.7));
    at+=(to-at)*.16;
    if(!sea.seeking&&Math.abs(sea.currentTime-at)>.02)sea.currentTime=at;
  };
  gsap.ticker.add(fly);
  if(matchMedia('(pointer:coarse)').matches)sea.play().then(()=>sea.pause()).catch(()=>{}); // iOS отдаёт кадры только после play()
  gsap.to(flight,{intro:1,duration:3.6,ease:'power2.out'});
  gsap.from('h1 i',{yPercent:70,rotation:7,opacity:0,duration:1.5,stagger:.055,ease:'expo.out',delay:.1});
  gsap.from('.sub>*',{y:40,opacity:0,duration:1.2,stagger:.12,ease:'expo.out',delay:.7});
  gsap.from('.brand path',{strokeDashoffset:140,duration:1.8,ease:'power2.inOut'});
  gsap.timeline({scrollTrigger:scrub('#top'),defaults:{ease:'none'}})
    .to(flight,{scroll:1,duration:1},0)
    .to('.w1',{x:()=>-innerWidth*.7,duration:.42,ease:'power1.in'},0)
    .to('.w2',{x:()=>innerWidth,duration:.42,ease:'power1.in'},0)
    .to('.sub',{autoAlpha:0,y:-40,duration:.18},.02)
    .to('.dusk',{opacity:1,duration:.3},.45)
    .fromTo('.arrive p',{autoAlpha:0,y:90},{autoAlpha:1,y:0,duration:.2,stagger:.14,ease:'power2.out'},.5);

  // заголовки выезжают из-под маски
  const mask=el=>{
    const walk=n=>[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){
        const f=document.createDocumentFragment();
        c.textContent.split(/([ \n]+)/).forEach(t=>{
          if(!t.trim()){f.append(t);return}
          const o=document.createElement('span'),i=document.createElement('span');o.className='m';i.textContent=t;o.append(i);f.append(o);
        });c.replaceWith(f);
      }else if(c.nodeType===1&&c.tagName!=='BR')walk(c);
    });walk(el);return $$('.m>span',el);
  };
  $$('h2:not(.gate)').forEach(h=>gsap.from(mask(h),{yPercent:125,duration:1.3,stagger:.09,ease:'expo.out',scrollTrigger:enter(h,'top 88%')}));

  // обо мне
  gsap.from('.portrait',{clipPath:'inset(100% 0 0 0 round 20px)',duration:1.6,ease:'expo.inOut',scrollTrigger:enter('#person','top 60%')});
  gsap.from('.portrait img',{scale:1.35,duration:2,ease:'expo.out',delay:.3,scrollTrigger:enter('#person','top 60%')});
  const ink=$('.ink');
  ink.innerHTML=ink.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');
  gsap.fromTo('.ink span',{opacity:.2},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:ink,start:'top 82%',end:'bottom 48%',scrub:.4}});
  gsap.from('.career div',{y:40,opacity:0,duration:1.1,stagger:.12,ease:'expo.out',scrollTrigger:enter('.career')});
  const tongue=$('.tongues ul');
  gsap.fromTo(tongue,{x:()=>innerWidth*.35},{x:()=>-(tongue.scrollWidth-innerWidth*.85),ease:'none',scrollTrigger:{trigger:'.tongues',start:'top bottom',end:'bottom top',scrub:.6,invalidateOnRefresh:true}});

  // с чего начну
  setStep(0);
  ScrollTrigger.create({trigger:'#month .scene',start:'top top',end:'bottom bottom',onUpdate:s=>setStep(s.progress),onRefresh:s=>setStep(s.progress)});

  // числа
  $$('[data-count]').forEach(el=>{
    const n={v:0};
    gsap.to(n,{v:+el.dataset.count,duration:1.8,ease:'power3.out',onUpdate:()=>el.textContent=Math.round(n.v),scrollTrigger:enter(el,'top 88%')});
  });
  gsap.from('.audience article',{y:120,rotation:i=>i?3:-3,opacity:0,duration:1.4,stagger:.12,ease:'expo.out',scrollTrigger:enter('.audience','top 85%')});

  // макет: кадр раскрывается, наступает вечер, загорается витрина
  gsap.timeline({scrollTrigger:scrub('#model .scene'),defaults:{ease:'none'}})
    .to('.frame',{'--t':'0%','--s':'0%','--b':'0%','--c':'0px',duration:.28,ease:'power1.inOut'},0)
    .to('#model h2',{autoAlpha:0,y:-60,duration:.14},.06)
    .fromTo('.plate',{scale:1.2},{scale:1,duration:.3},0)
    .fromTo('.plate',small?{xPercent:20}:{xPercent:0},{xPercent:small?-14:0,duration:.95},0)
    .fromTo('.dayword',{autoAlpha:0,y:60},{autoAlpha:1,y:0,duration:.1},.28)
    .to('.dayword',{autoAlpha:0,y:-50,duration:.08},.5)
    .to('.night',{opacity:1,duration:.24},.48)
    .fromTo('.nightword',{autoAlpha:0,y:60},{autoAlpha:1,y:0,duration:.1},.7)
    .to({},{duration:.1},.9);
  const path=$$('.path li'),story=$('.story'),shots=['0 0','100% 0','0 100%','100% 100%'];
  const walk=p=>{const i=Math.min(3,Math.floor(p*4));story.style.backgroundPosition=shots[i];path.forEach((l,n)=>l.classList.toggle('on',n<=i))};
  gsap.fromTo('.path li',{'--line':0},{'--line':1,stagger:.5,duration:.5,ease:'none',scrollTrigger:{trigger:'.path',start:'top 70%',end:'bottom 55%',scrub:.5,onUpdate:s=>walk(s.progress),onRefresh:s=>walk(s.progress)}});

  // QR: камера ищет код, ловит его, открывается сайт
  let seg=-1;const finder=$('.finder');
  gsap.timeline({defaults:{ease:'none'},scrollTrigger:scrub('.scan',{onUpdate(s){
    finder.classList.toggle('lock',s.progress>.3);
    const n=Math.min(4,Math.max(0,Math.floor((s.progress-.5)/.1)));
    if(n!==seg){seg=n;setLang(codes[n])}
  }})})
    .fromTo('.scan .world',{x:()=>-innerWidth*.16,y:()=>-innerHeight*.2,scale:2},{x:()=>innerWidth*.03,y:()=>innerHeight*.08,scale:2.1,duration:.17,ease:'sine.inOut'},0)
    .to('.scan .world',{x:0,y:0,scale:2.4,duration:.12,ease:'sine.inOut'},.17)
    .fromTo('.phone',{rotation:7,yPercent:16},{rotation:0,yPercent:0,duration:.28,ease:'power1.out'},0)
    .fromTo('.finder',{scale:1.15},{scale:.94,duration:.05,ease:'back.out(3)'},.29)
    .fromTo('.found',{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.04,ease:'power2.out'},.33)
    .fromTo('.web',{clipPath:'circle(0% at 50% 88%)'},{clipPath:'circle(125% at 50% 88%)',duration:.08,ease:'power1.in'},.41)
    .to('.aim',{autoAlpha:0,y:-40,duration:.04},.4)
    .fromTo('.opened',{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.05,ease:'power2.out'},.45)
    .fromTo('.tabs',{autoAlpha:0,x:50},{autoAlpha:1,x:0,duration:.06,ease:'power2.out'},.45)
    .to({},{duration:.48},.52);

  // план и смета
  gsap.from('details',{y:50,opacity:0,duration:1.1,stagger:.09,ease:'expo.out',scrollTrigger:enter('.phases')});
  gsap.from('.budget',{scale:.9,y:80,duration:1.4,ease:'expo.out',scrollTrigger:enter('.budget','top 90%')});
  gsap.fromTo('.parts li',{opacity:.18},{opacity:1,stagger:.5,duration:.5,ease:'none',scrollTrigger:{trigger:'.parts',start:'top 78%',end:'bottom 62%',scrub:.4}});
  gsap.from('.targets strong',{xPercent:-12,opacity:0,duration:1.3,stagger:.14,ease:'expo.out',scrollTrigger:enter('.targets')});

  // офис: арка раскрывается в фасад, затем камера входит в дверь
  gsap.timeline({scrollTrigger:scrub('#office .scene'),defaults:{ease:'none'}})
    .to('#office .front',{'--t':'0%','--s':'0%','--c':'0vw',duration:.38,ease:'power1.inOut'},0)
    .to('#office h2',{autoAlpha:0,y:-70,duration:.14},.06)
    .to('#office .front',{scale:7,duration:.4,ease:'power2.in'},.44)
    .set('#office .room',{opacity:1},.6)
    .to('#office .front',{autoAlpha:0,duration:.12},.72)
    .fromTo('#office .room',{scale:1.35},{scale:1,duration:.3,ease:'power1.out'},.7);

  // финал: пролёт сквозь букву «н» на террасу
  const gate=$('.gate'),key=$('.gate b');
  const aim=()=>{ // точка на левой стойке буквы: она растёт и открывает кадр
    gsap.set(gate,{scale:1});
    const g=gate.getBoundingClientRect(),k=key.getBoundingClientRect();
    gate.style.transformOrigin=`${k.left-g.left+k.width*.2}px ${k.top-g.top+k.height*.56}px`;
  };
  aim();ScrollTrigger.addEventListener('refreshInit',aim);
  gsap.timeline({scrollTrigger:scrub('#contact .scene'),defaults:{ease:'none'}})
    .fromTo('.terrace',{scale:1.25},{scale:1,duration:.75,ease:'power1.out'},.05)
    .fromTo(gate,{scale:1},{scale:46,duration:.5,ease:'power3.in'},.1)
    .to(gate,{autoAlpha:0,duration:.08},.52)
    .fromTo('#contact .shade',{opacity:0},{opacity:1,duration:.14},.5)
    .fromTo('.pledge>*',{autoAlpha:0,y:60},{autoAlpha:1,y:0,duration:.12,stagger:.05,ease:'power2.out'},.6)
    .fromTo('.card',{autoAlpha:0,y:140,rotation:4},{autoAlpha:1,y:0,rotation:0,duration:.2,ease:'power3.out'},.64)
    .to({},{duration:.12},.88);

  let t;$$('details').forEach(d=>d.addEventListener('toggle',()=>{clearTimeout(t);t=setTimeout(()=>ScrollTrigger.refresh(),700)}));
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());
}
