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

/* Fulmini generati via Canvas */
const canvas=document.getElementById("lightning");
if(canvas){
  const ctx=canvas.getContext("2d");
  let W,H,dpr;
  let bolt=null, flash=0, nextStrike=0;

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
    let x=W*(.18+Math.random()*.64);
    let y=-20;
    points.push({x,y});
    while(y<H*.72){
      x += (Math.random()-.5)*90;
      y += 18+Math.random()*38;
      points.push({x,y});
    }
    const branches=[];
    for(let i=2;i<points.length-2;i+=2){
      if(Math.random()<.42){
        const p=points[i], b=[{x:p.x,y:p.y}];
        let bx=p.x, by=p.y;
        const dir=Math.random()<.5?-1:1;
        for(let j=0;j<3;j++){
          bx += dir*(18+Math.random()*35);
          by += 12+Math.random()*25;
          b.push({x:bx,y:by});
        }
        branches.push(b);
      }
    }
    return {points,branches,life:0};
  }

  function line(points,alpha,width){
    ctx.beginPath();
    ctx.moveTo(points[0].x,points[0].y);
    for(let p of points.slice(1)) ctx.lineTo(p.x,p.y);
    ctx.strokeStyle=`rgba(210,230,255,${alpha})`;
    ctx.lineWidth=width;
    ctx.shadowColor="rgba(130,190,255,.9)";
    ctx.shadowBlur=18;
    ctx.stroke();
  }

  function draw(t){
    ctx.clearRect(0,0,W,H);
    if(t>nextStrike){
      bolt=makeBolt();
      flash=1;
      nextStrike=t+1800+Math.random()*4500;
    }
    if(bolt){
      const age=t-(nextStrike-(1800+0));
      const a=Math.max(0,1-(bolt.life/650));
      if(bolt.life<700){
        line(bolt.points,.7*a,2.2);
        bolt.branches.forEach(b=>line(b,.32*a,1));
        bolt.life+=16;
      }else bolt=null;
    }
    if(flash>0){
      ctx.fillStyle=`rgba(210,230,255,${flash*.055})`;
      ctx.fillRect(0,0,W,H);
      flash*=.82;
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}