const $=id=>document.getElementById(id);
let candles=[];
const names=["Alpha","Vector","Pulse","Nova","Orión","Apex"];
const history=JSON.parse(localStorage.getItem("orionHistory")||"[]");
function fmt(n){return Number.isFinite(n)?n.toFixed(5):"—"}
function ema(values,p){let k=2/(p+1),out=[];values.forEach((v,i)=>out.push(i? v*k+out[i-1]*(1-k):v));return out}
function rsi(values,p=14){if(values.length<=p)return 50;let gains=0,loss=0;for(let i=values.length-p;i<values.length;i++){let d=values[i]-values[i-1];if(d>0)gains+=d;else loss-=d}return loss===0?100:100-100/(1+(gains/p)/(loss/p))}
function macd(values){let a=ema(values,12),b=ema(values,26),line=values.map((_,i)=>a[i]-b[i]),sig=ema(line,9);return {line:line.at(-1),sig:sig.at(-1),prev:line.at(-2)||0}}
function analyze(){
 if(candles.length<55){alert("Necesitas al menos 55 velas para analizar las seis estrategias.");return}
 const closes=candles.map(c=>c.close),last=candles.at(-1),prev=candles.at(-2);
 const e9=ema(closes,9),e21=ema(closes,21),e50=ema(closes,50),m=macd(closes),rv=rsi(closes);
 const mean=closes.slice(-20).reduce((a,b)=>a+b,0)/20;
 const sd=Math.sqrt(closes.slice(-20).reduce((a,b)=>a+(b-mean)**2,0)/20);
 const upper=mean+2*sd,lower=mean-2*sd;
 const body=Math.abs(last.close-last.open),range=Math.max(last.high-last.low,1e-10);
 const bull=last.close>last.open,bear=last.close<last.open;
 const engulfBull=bull&&prev.close<prev.open&&last.close>prev.open&&last.open<prev.close;
 const engulfBear=bear&&prev.close>prev.open&&last.close<prev.open&&last.open>prev.close;
 let votes=[
   e9.at(-1)>e21.at(-1)&&e21.at(-1)>e50.at(-1)?"CALL":e9.at(-1)<e21.at(-1)&&e21.at(-1)<e50.at(-1)?"PUT":"WAIT",
   m.line>m.sig&&m.line>m.prev?"CALL":m.line<m.sig&&m.line<m.prev?"PUT":"WAIT",
   rv>52&&closes.at(-1)>closes.at(-2)?"CALL":rv<48&&closes.at(-1)<closes.at(-2)?"PUT":"WAIT",
   last.close>upper&&bull?"CALL":last.close<lower&&bear?"PUT":"WAIT",
   engulfBull||(bull&&body/range>.72)?"CALL":engulfBear||(bear&&body/range>.72)?"PUT":"WAIT",
   e9.at(-1)>e21.at(-1)&&rv>50&&m.line>m.sig?"CALL":e9.at(-1)<e21.at(-1)&&rv<50&&m.line<m.sig?"PUT":"WAIT"
 ];
 let call=votes.filter(x=>x==="CALL").length,put=votes.filter(x=>x==="PUT").length;
 let signal=call>=4&&call>put?"CALL":put>=4&&put>call?"PUT":"WAIT";
 $("signalBadge").textContent=signal;$("signalBadge").className="signal-badge "+signal.toLowerCase();
 $("signalTitle").textContent=signal==="WAIT"?"SIN CONSENSO CLARO":signal==="CALL"?"SEÑAL ALCISTA":"SEÑAL BAJISTA";
 $("signalText").textContent=`${call} estrategias favorecen CALL y ${put} favorecen PUT. Se requiere un mínimo de 4 votos coincidentes.`;
 $("callVotes").textContent=call;$("putVotes").textContent=put;
 $("rsi").textContent=rv.toFixed(1);$("ema9").textContent=fmt(e9.at(-1));$("ema21").textContent=fmt(e21.at(-1));$("macd").textContent=m.line.toFixed(6);
 $("strategyList").innerHTML=names.map((n,i)=>`<div class="strategy"><b>${n}</b><span>${["EMA 9 / 21 / 50","MACD y señal","RSI y momentum","Bollinger y expansión","Patrón de vela","Filtro combinado"][i]}</span><strong class="${votes[i].toLowerCase()}">${votes[i]}</strong></div>`).join("");
 $("chartTitle").textContent=`${$("asset").value.toUpperCase()} · ${$("timeframe").value}`;
 const item={asset:$("asset").value.toUpperCase(),time:new Date().toLocaleString("es"),signal,call,put};
 history.unshift(item);history.splice(20);localStorage.setItem("orionHistory",JSON.stringify(history));renderHistory();
}
function renderHistory(){if(!history.length){$("history").className="history-empty";$("history").textContent="Todavía no hay análisis guardados.";return}
 $("history").className="";$("history").innerHTML=history.map(h=>`<div class="history-item"><div><b>${h.asset}</b><small>${h.time} · ${h.call} CALL / ${h.put} PUT</small></div><b class="${h.signal.toLowerCase()}">${h.signal}</b></div>`).join("")}
function draw(){
 const c=$("chart"),ctx=c.getContext("2d"),dpr=window.devicePixelRatio||1,w=c.clientWidth,h=230;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 if(!candles.length){ctx.fillStyle="#8091a9";ctx.font="12px sans-serif";ctx.fillText("Carga velas para visualizar el mercado",14,30);$("barCount").textContent="0 velas";$("lastPrice").textContent="Último: —";return}
 let data=candles.slice(-55),min=Math.min(...data.map(x=>x.low)),max=Math.max(...data.map(x=>x.high)),pad=(max-min)*.12||.0001;min-=pad;max+=pad;
 const y=v=>h-15-(v-min)/(max-min)*(h-30),step=w/data.length;
 ctx.strokeStyle="#1d2d43";ctx.lineWidth=1;for(let j=1;j<4;j++){let yy=j*h/4;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke()}
 data.forEach((v,i)=>{let x=i*step+step/2,up=v.close>=v.open;ctx.strokeStyle=up?"#4de0a0":"#ff6e82";ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(x,y(v.high));ctx.lineTo(x,y(v.low));ctx.stroke();let top=y(Math.max(v.open,v.close)),bottom=y(Math.min(v.open,v.close));ctx.fillRect(x-Math.max(2,step*.27),top,Math.max(3,step*.54),Math.max(1,bottom-top))});
 $("barCount").textContent=`${candles.length} velas`;$("lastPrice").textContent=`Último: ${fmt(candles.at(-1).close)}`;
}
function demo(){let p=1.08,arr=[],t=Date.now()-100*60000;for(let i=0;i<120;i++){let o=p,delta=(Math.random()-.48)*.0017;p=Math.max(.5,p+delta);let c=p;arr.push({time:new Date(t+i*60000).toISOString(),open:o,high:Math.max(o,c)+Math.random()*.0005,low:Math.min(o,c)-Math.random()*.0005,close:c})}candles=arr;draw();analyze()}
$("analyze").addEventListener("click",analyze);$("demo").addEventListener("click",demo);window.addEventListener("resize",draw);
$("clearHistory").addEventListener("click",()=>{history.length=0;localStorage.removeItem("orionHistory");renderHistory()});
$("csvFile").addEventListener("change",async e=>{let f=e.target.files[0];if(!f)return;try{let lines=(await f.text()).trim().split(/\r?\n/),head=lines.shift().split(",").map(x=>x.trim().toLowerCase()),idx=k=>head.indexOf(k);let oi=idx("open"),hi=idx("high"),li=idx("low"),ci=idx("close"),ti=idx("time");if([oi,hi,li,ci].some(x=>x<0))throw Error("Faltan columnas open, high, low o close.");candles=lines.map(line=>{let a=line.split(",");return {time:ti>=0?a[ti]:"",open:+a[oi],high:+a[hi],low:+a[li],close:+a[ci]}}).filter(x=>[x.open,x.high,x.low,x.close].every(Number.isFinite));draw();alert(`Se importaron ${candles.length} velas. Pulsa Analizar mercado.`)}catch(err){alert("No se pudo leer el CSV: "+err.message)}});
renderHistory();draw();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
