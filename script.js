const messages = [
  "Quando il cielo si illumina, anche i segreti trovano una strada.",
  "Non tutto ciò che cerchi è visibile alla luce.",
  "Ogni fulmine dura un istante. Alcune scoperte, invece, restano.",
  "Se sei arrivato fin qui, forse il messaggio era proprio per te.",
  "La porta è davanti a te. La password è la chiave."
];

const messageEl = document.getElementById("message");
const counterEl = document.getElementById("counter");
const listEl = document.getElementById("messageList");
const prev = document.getElementById("prev");
const next = document.getElementById("next");

let current = 0;

function renderList(){
  if(!listEl) return;
  listEl.innerHTML = "";
  messages.forEach((text,i)=>{
    const b=document.createElement("button");
    b.className="list-item"+(i===current?" active":"");
    b.textContent=text;
    b.onclick=()=>show(i);
    listEl.appendChild(b);
  });
}

function show(index){
  if(!messageEl) return;
  index=(index+messages.length)%messages.length;
  if(index===current && messageEl.textContent) return;
  messageEl.classList.remove("fade-in");
  messageEl.classList.add("fade-out");
  setTimeout(()=>{
    current=index;
    messageEl.textContent=messages[current];
    counterEl.textContent=`${current+1} / ${messages.length}`;
    messageEl.classList.remove("fade-out");
    void messageEl.offsetWidth;
    messageEl.classList.add("fade-in");
    renderList();
  },250);
}

if(messageEl){
  messageEl.textContent=messages[0];
  counterEl.textContent=`1 / ${messages.length}`;
  renderList();
  prev.onclick=()=>show(current-1);
  next.onclick=()=>show(current+1);
}

const form=document.getElementById("loginForm");
if(form){
  form.addEventListener("submit",(e)=>{
    e.preventDefault();
    const password=document.getElementById("password").value;
    const error=document.getElementById("error");
    // CAMBIA QUI LA PASSWORD
    const correctPassword="FULMINE";
    if(password===correctPassword){
      window.location.href="seconda-pagina.html";
    }else{
      error.textContent="Password non corretta.";
      document.getElementById("password").select();
    }
  });
}

/* Fulmini multipli generati via Canvas.
   Il canvas ha z-index superiore alle schede: i fulmini passano
   VISIVAMENTE sopra testo, input e pulsanti. */
const canvas=document.getElementById("lightning");
if(canvas){
  const ctx=canvas.getContext("2d");
  let W,H,dpr;
  let bolts=[];
  let nextStrike=0;

  function resize(){
    dpr=Math.min(devicePixelRatio||1,2);
    W=innerWidth; H=innerHeight;
    canvas.width=W*dpr; canvas.height=H*dpr;
    canvas.style.width=W+"px"; canvas.style.height=H+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  addEventListener("resize",resize,{passive:true});
  resize();

  function makeBolt(){
    const points=[];
    let x=W*(0.05+Math.random()*0.9);
    let y=-30;
    const targetY=H*(0.35+Math.random()*0.75);
    points.push({x,y});

    while(y<targetY){
      x += (Math.random()-.5)*110;
      y += 14+Math.random()*35;
      points.push({x,y});
    }

    const branches=[];
    for(let i=2;i<points.length-2;i++){
      if(Math.random()<0.28){
        const p=points[i];
        const b=[{x:p.x,y:p.y}];
        let bx=p.x, by=p.y;
        const dir=Math.random()<.5?-1:1;
        const length=2+Math.floor(Math.random()*4);
        for(let j=0;j<length;j++){
          bx += dir*(15+Math.random()*45);
          by += 10+Math.random()*30;
          b.push({x:bx,y:by});
        }
        branches.push(b);
      }
    }

    return {
      points,
      branches,
      life:0,
      duration:430+Math.random()*480,
      hue:Math.random()<.18 ? "violet" : (Math.random()<.16 ? "warm" : "blue")
    };
  }

  function stroke(points,alpha,width,hue){
    let glow = hue==="violet"
      ? "rgba(220,100,255,.95)"
      : hue==="warm"
        ? "rgba(255,185,95,.95)"
        : "rgba(130,205,255,.98)";

    ctx.beginPath();
    ctx.moveTo(points[0].x,points[0].y);
    for(const p of points.slice(1)) ctx.lineTo(p.x,p.y);

    ctx.strokeStyle=glow.replace(".95",String(alpha));
    ctx.lineWidth=width;
    ctx.lineJoin="round";
    ctx.lineCap="round";
    ctx.shadowColor=glow;
    ctx.shadowBlur=width>2 ? 24 : 12;
    ctx.stroke();
    ctx.shadowBlur=0;
  }

  function drawBolt(bolt){
    const p=Math.min(1,bolt.life/bolt.duration);
    let alpha;
    if(p<.15) alpha=p/.15;
    else alpha=Math.max(0,1-(p-.15)/.85);

    // Halo ampio + nucleo bianco, per farli risaltare anche sopra le schede.
    stroke(bolt.points,alpha*.18,8,bolt.hue);
    stroke(bolt.points,alpha*.95,2.8,bolt.hue);
    stroke(bolt.points,alpha*.9,1.0,"white");

    for(const branch of bolt.branches){
      stroke(branch,alpha*.16,5,bolt.hue);
      stroke(branch,alpha*.55,1.3,bolt.hue);
    }
  }

  function createStrike(){
    // Una scarica principale e 1-3 fulmini secondari con forme differenti.
    const count=1+Math.floor(Math.random()*3);
    for(let i=0;i<count;i++){
      const b=makeBolt();
      if(i>0){
        b.points.forEach(p=>{
          p.x += (Math.random()-.5)*Math.min(W*.45,260);
        });
      }
      bolts.push(b);
    }
  }

  let last=performance.now();
  function draw(now){
    const dt=Math.min(40,now-last);
    last=now;
    ctx.clearRect(0,0,W,H);

    if(now>=nextStrike){
      createStrike();
      // Talvolta una seconda scarica ravvicinata.
      nextStrike=now+900+Math.random()*3000;
    }

    let flash=0;
    for(const bolt of bolts){
      bolt.life+=dt;
      drawBolt(bolt);
      if(bolt.life<120) flash=Math.max(flash,(120-bolt.life)/120);
    }

    bolts=bolts.filter(b=>b.life<b.duration);

    if(flash>0){
      ctx.fillStyle=`rgba(220,235,255,${flash*.075})`;
      ctx.fillRect(0,0,W,H);
    }

    requestAnimationFrame(draw);
  }

  // Prima scarica subito, così non bisogna aspettare.
  createStrike();
  nextStrike=performance.now()+1200;
  requestAnimationFrame(draw);
}
