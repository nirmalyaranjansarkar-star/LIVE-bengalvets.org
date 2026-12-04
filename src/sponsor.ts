// @ts-nocheck
import './sponsor.css';

/* 54th Reunion sponsorship booking page. Posts to the Google Apps Script web app (Sheet + Drive + Gmail). */
/* eslint-disable */
/* Paste the Apps Script web app URL here after setup. Empty = preview mode (nothing is sent). */
const ENDPOINT: string = "https://script.google.com/macros/s/AKfycbwznxhb23gWo1JmniF6vGpmwtQ_vmdiSsIKYOVWqp5MPLUAGM4x06GWrodNeHl1QTWWxA/exec";
const BANK = [["Account name","Veterinary Reunion"],["Account no.","774802010010527"],["Bank","Union Bank of India, Belgachia branch"],["IFSC","UBIN0577481"]];
const ITEMS = [
 {id:"back",t:"Back cover",d:"Souvenir, full page, colour",p:0},
 {id:"inside",t:"Inside cover",d:"Souvenir, full page, colour",p:0},
 {id:"special",t:"Special page",d:"Souvenir",p:15000,q:1},
 {id:"full",t:"Ordinary full page",d:"Souvenir",p:10000,q:1},
 {id:"half",t:"Ordinary half page",d:"Souvenir",p:8000,q:1},
 {id:"quarter",t:"Ordinary quarter page",d:"Souvenir",p:5000,q:1},
 {id:"stall",t:"Exhibition stall",d:"8 × 10 ft, on the reunion ground",p:50000,q:1},
 {id:"banner",t:"Display banner",d:"7 × 3 ft",p:3000,q:1},
 {id:"food",t:"Meal sponsor",d:"Breakfast, lunch or high tea",p:0,pick:["Breakfast","Lunch","High tea"]},
 {id:"gift",t:"Gift / memento sponsor",d:"Write what you will give",p:0,note:true},
 {id:"web",t:"Website logo / advertisement",d:"On bengalvets.org",p:0},
 {id:"dsouv",t:"Digital souvenir advertisement",d:"In the online souvenir",p:0},
 {id:"donation",t:"Donation",d:"Any amount",p:0,don:true}
];
const inr=n=>"₹"+Number(n||0).toLocaleString("en-IN");
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const bankHTML=BANK.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
$("bank").innerHTML=bankHTML;if($("bank2"))$("bank2").innerHTML=bankHTML;
$("items").innerHTML=ITEMS.map(i=>`<div class="item" data-id="${i.id}">
 <input type="checkbox" id="c_${i.id}" aria-label="${esc(i.t)}">
 <label for="c_${i.id}"><b>${esc(i.t)}</b><small>${esc(i.d)}</small></label>
 <span class="price">${i.p?inr(i.p):i.don?"Your choice":"Negotiable"}</span>
 <div class="extra">
  ${i.q?`<div><label for="q_${i.id}">Number</label><input id="q_${i.id}" type="number" min="1" value="1"></div>`:""}
  ${i.p?"":`<div><label for="a_${i.id}">Amount offered (₹)</label><input id="a_${i.id}" type="number" min="0" step="100"></div>`}
  ${i.pick?`<div><label for="s_${i.id}">Which meal</label><select id="s_${i.id}">${i.pick.map(x=>`<option>${x}</option>`).join("")}</select></div>`:""}
  ${i.note?`<div><label for="n_${i.id}">Details</label><input id="n_${i.id}"></div>`:""}
 </div></div>`).join("");
const chosen=()=>ITEMS.filter(i=>$("c_"+i.id).checked).map(i=>{
 const q=i.q?Math.max(1,+$("q_"+i.id).value||1):1;
 const amt=i.p?i.p*q:(+$("a_"+i.id).value||0);
 const extra=i.pick?$("s_"+i.id).value:i.note?$("n_"+i.id).value:"";
 return {item:i.t,qty:q,rate:i.p||"Negotiable",amount:amt,detail:extra};});
const render=()=>{
 document.querySelectorAll(".item").forEach(el=>el.classList.toggle("on",$("c_"+el.dataset.id).checked));
 const c=chosen();
 $("lines").innerHTML=c.length?c.map(x=>`<li><span>${esc(x.item)}${x.qty>1?" × "+x.qty:""}${x.detail?" ("+esc(x.detail)+")":""}</span><span>${x.amount?inr(x.amount):"To agree"}</span></li>`).join(""):`<li class="empty">Nothing chosen yet</li>`;
 const t=c.reduce((s,x)=>s+x.amount,0);$("total").textContent=inr(t);
 $("nego").textContent=c.some(x=>!x.amount)?"Some items are negotiable. The committee will call you to agree the amount.":"";
 if(t&&!$("paid").dataset.touched)$("paid").value=t;
};
$("items").addEventListener("input",render);$("items").addEventListener("change",render);
$("items").addEventListener("click",e=>{const it=e.target.closest(".item");if(!it||e.target.closest("input,select,label,.extra"))return;const cb=$("c_"+it.dataset.id);cb.checked=!cb.checked;render();});
$("paid").addEventListener("input",()=>$("paid").dataset.touched=1);
$("slip").addEventListener("click",()=>$("slip").classList.toggle("open"));
$("pdate").max=new Date().toISOString().slice(0,10);
const toB64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok({name:f.name,type:f.type,data:String(r.result).split(",")[1]});r.onerror=no;r.readAsDataURL(f);});
const MB=1024*1024;
const checkLogo=()=>{const f=$("logo").files[0];if(f&&f.size>2*MB){$("logo").value="";$("err").textContent="The logo is over 2 MB. Please choose a smaller file.";}};
$("logo").addEventListener("change",checkLogo);
$("ads").addEventListener("change",()=>{const fs=[...$("ads").files];let msg="";
 if(fs.length>5)msg="Please choose up to 5 files.";else if(fs.some(f=>f.size>5*MB))msg="One file is over 5 MB. Please choose smaller files.";
 if(msg){$("ads").value="";$("adsNote").textContent=msg;$("adsNote").classList.add("bad");}else{$("adsNote").textContent=fs.length?fs.length+" file(s) attached: "+fs.map(f=>f.name).join(", "):"";$("adsNote").classList.remove("bad");}});
$("drop").addEventListener("click",()=>$("shot").click());
$("shot").addEventListener("change",()=>{const f=$("shot").files[0];const d=$("drop");if(!f)return;if(f.size>5*1024*1024){d.textContent="File is over 5 MB. Please attach a smaller one.";d.classList.remove("has");$("shot").value="";return;}d.textContent="Attached: "+f.name;d.classList.add("has");});
$("f").addEventListener("submit",async e=>{
 e.preventDefault();$("err").textContent="";
 const need=["org","person","phone","email","addr","mode","paid","pdate","utr"];let bad=[];
 need.forEach(id=>{const el=$(id);const ok=el.checkValidity()&&String(el.value).trim();el.classList.toggle("bad",!ok);if(!ok)bad.push(el.previousElementSibling?.textContent.replace("*","").trim()||id);});
 const ab=$("about");const abOk=ab.value.trim().length>=20;ab.classList.toggle("bad",!abOk);if(!abOk)bad.push("about your company (a few lines)");
 if(!chosen().length)bad.push("at least one item");
 if(!$("shot").files[0]){bad.push("payment screenshot");$("drop").classList.add("bad");}else $("drop").classList.remove("bad");
 if(!$("agree").checked||!$("agree2").checked)bad.push("both confirm boxes");
 if(bad.length){$("err").textContent="Please fill: "+bad.join(", ")+".";return;}
 const ref="BVR54-SP-"+Date.now().toString(36).toUpperCase().slice(-6);
 const data={ref,submitted:new Date().toISOString()};need.concat(["kind","desig","gst","pan","matter","about"]).forEach(id=>data[id]=$(id).value.trim());
 data.items=chosen();data.total=data.items.reduce((s,x)=>s+x.amount,0);
 const btn=e.submitter||document.querySelector(".btn");btn.disabled=true;btn.textContent="Sending…";
 try{
  data.screenshot=await toB64($("shot").files[0]);
  if($("logo").files[0])data.logo=await toB64($("logo").files[0]);
  const ads=[...$("ads").files].slice(0,5);if(ads.length){data.ads=await Promise.all(ads.map(toB64));data.artwork=data.ads[0];}
  if(ENDPOINT){const r=await fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data)});const j=await r.json();if(!j.ok)throw new Error(j.error||"Server error");}
  $("f").innerHTML=`<section class="card done"><h2>Thank you. We have your sponsorship form.</h2><p>Your reference number</p><div class="ref">${esc(ref)}</div><p>We will check the payment in our bank account. Then the receipt will come to <b>${esc(data.email)}</b>.</p>${ENDPOINT?"":'<p class="pv">Preview only: nothing was sent from this page.</p>'}</section>`;
  window.scrollTo({top:0,behavior:"smooth"});
 }catch(x){btn.disabled=false;btn.textContent="Submit sponsorship form";$("err").textContent="Could not send. Please try again, or e-mail sponsorship@bengalvets.org. ("+x.message+")";}
});
render();
/* "Book" buttons in the tariff section tick the item in the form */
document.querySelectorAll("[data-book]").forEach(b=>b.addEventListener("click",()=>{
 const id=b.dataset.book,cb=$("c_"+id);if(!cb)return;cb.checked=true;render();
 const it=cb.closest(".item");it.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
 it.classList.add("flash");setTimeout(()=>it.classList.remove("flash"),1600);
}));
/* gentle reveal on scroll */
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 document.documentElement.classList.add("js-rv");
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{rootMargin:"0px 0px -8% 0px"});
 document.querySelectorAll(".rv").forEach((el,i)=>{el.style.setProperty("--d",(i%4)*70+"ms");io.observe(el);});
}
