// @ts-nocheck
import './sponsor.css';
import { upiLink, rupees, platform, qrSvg, qrPng, am, UPI_VPA, UPI_NAME } from './upi';

/* 54th Reunion sponsorship booking page. Posts to the Google Apps Script web app (Sheet + Drive + Gmail). */
/* eslint-disable */
/* Paste the Apps Script web app URL here after setup. Empty = preview mode (nothing is sent). */
/* Test copies (e.g. *.pages.dev branch previews) never send, unless opened with ?live=1. */
const ENDPOINT: string = (location.hostname.endsWith("bengalvets.org")||new URLSearchParams(location.search).has("live"))?"https://script.google.com/macros/s/AKfycbwznxhb23gWo1JmniF6vGpmwtQ_vmdiSsIKYOVWqp5MPLUAGM4x06GWrodNeHl1QTWWxA/exec":"";
/* UPI pay box (plain HTML): QR first. Tap-to-pay links are blocked by the apps for this (non-merchant) account; QR scan works. */
const payBox=(amount,ref)=>{const os=platform(),note="54th Reunion "+ref,link=upiLink(amount,note,"any","desktop"),phone=os!=="desktop";
 const steps=phone?["Press <b>Save QR</b> below (or take a screenshot).","Open Google Pay, PhonePe, Paytm or your bank app.","Tap <b>Scan QR</b>, then the <b>gallery / photo</b> icon, and pick the saved QR.","Check the amount, enter your UPI PIN. Done."]
  :["Open Google Pay, PhonePe, Paytm or your bank app on your phone.","Tap <b>Scan QR</b> and scan this code.","Check the amount, enter your UPI PIN. Done."];
 return `<div class="paybox"><p class="k">Pay to VETERINARY RE UNION · Union Bank</p><p class="amt">${rupees(amount)}</p><p class="why">Please pay this exact amount. The few extra paise (less than ₹1) are not a fee: they make your amount different from everyone else’s, so we find your payment in the bank without a transaction ID or screenshot.</p>
 <p class="why" style="margin:10px 0;padding:10px;border:1px solid #2f9e6a;background:rgba(47,158,106,.12);border-radius:10px;font-weight:600">Surest way: IMPS bank transfer. So far it has always worked. UPI also works, but our bank stops UPI after about 25 payments a day. Your form is saved, so just pay by IMPS. See the easy steps below.</p>
 <div class="qr">${qrSvg(link)}</div>
 ${phone?`<button type="button" class="pay" data-saveqr="${amount}">Save QR to your phone</button>`:""}
 <ol class="steps">${steps.map(x=>`<li>${x}</li>`).join("")}</ol>
 <p class="why" style="margin:14px 0 8px">Or pay by hand to the UPI ID</p>
 <div class="apps"><a href="#" data-copy="${UPI_VPA}">Copy UPI ID</a><a href="#" data-copy="${am(amount)}">Copy amount ${rupees(amount)}</a></div>
 <p class="why" style="margin:8px 0 0">In your UPI app tap “Pay UPI ID”, paste the ID, and type exactly ${rupees(amount)}.</p>
 <div class="neft" style="border:1px solid #e1951a;border-radius:12px;padding:12px;margin-top:14px"><p style="font-weight:700;margin:0 0 6px">Surest way: IMPS bank transfer (also if UPI fails)</p><ol style="margin:6px 0 0;padding-left:20px;list-style:decimal;line-height:1.6"><li>Open your bank app (or net banking).</li><li>Tap “Send money” or “Fund transfer”. Pick IMPS (or NEFT). Add this account:<p class="bk">VETERINARY RE UNION<br>A/c 774802010010527<br>IFSC UBIN0577481<br>Union Bank of India, Belgachia</p><div class="apps"><a href="#" data-copy="774802010010527">Copy A/c no.</a><a href="#" data-copy="UBIN0577481">Copy IFSC</a></div></li><li>Send this exact amount: <b>${rupees(amount)}</b> <span class="apps" style="display:inline-flex"><a href="#" data-copy="${am(amount)}">Copy amount</a></span></li><li>Done! If you like, reply to our e-mail with the UTR (payment number).</li><li>We check the bank. Then we e-mail your receipt.</li></ol></div>
 <p class="why" style="margin:12px 0 0">Paid a different amount by mistake? Reply to our e-mail with the UTR or a screenshot. We will still find it.</p>
 <p class="safe">You only enter your UPI PIN in your own app. We never ask for OTP, PIN or card number.</p></div>`;};
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-saveqr],[data-copy]");if(!t)return;e.preventDefault();
 if(t.dataset.copy){navigator.clipboard?.writeText(t.dataset.copy).then(()=>{const o=t.textContent;t.textContent="Copied ✓";setTimeout(()=>t.textContent=o,1600);});return;}
 const amt=Number(t.dataset.saveqr),a=document.createElement("a");a.href=qrPng(upiLink(amt,"54th Reunion","any","desktop"),720,`${UPI_NAME} · ${rupees(amt)}`);a.download=`Reunion-pay-${am(amt)}.png`;document.body.appendChild(a);a.click();a.remove();t.textContent="Saved ✓ Now scan it from the gallery";});
const BANK = [["Account name","Veterinary Reunion"],["Account no.","774802010010527"],["Bank","Union Bank of India, Belgachia branch"],["IFSC","UBIN0577481"]];
const ITEMS = [
 {id:"back",t:"Back cover",d:"Souvenir, full page, colour",p:0},
 {id:"inside",t:"Inside cover",d:"Souvenir, full page, colour",p:0},
 {id:"special",t:"Special page",d:"Souvenir",p:15000,q:1},
 {id:"full",t:"Ordinary full page",d:"Souvenir",p:10000,q:1},
 {id:"half",t:"Ordinary half page",d:"Souvenir",p:5000,q:1},
 {id:"quarter",t:"Ordinary quarter page",d:"Souvenir · good for shops, farms and well-wishers",p:2000,q:1},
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
$("bank").innerHTML=bankHTML;if($("bank2"))$("bank2").innerHTML=bankHTML;if($("bank3"))$("bank3").innerHTML=bankHTML;
$("items").innerHTML=ITEMS.map(i=>`<div class="item" data-id="${i.id}">
 <input type="checkbox" id="c_${i.id}" aria-label="${esc(i.t)}">
 <label for="c_${i.id}"><b>${esc(i.t)}</b><small>${esc(i.d)}</small></label>
 <span class="price">${i.p?inr(i.p):i.tiers?inr(i.tiers[0])+" – "+inr(i.tiers[i.tiers.length-1]):i.don?"Your choice":"Negotiable"}</span>
 <div class="extra">
  ${i.q?`<div><label for="q_${i.id}">Number</label><input id="q_${i.id}" type="number" min="1" value="1"></div>`:""}
  ${i.tiers?`<div><label for="t_${i.id}">Amount</label><select id="t_${i.id}" class="tier">${i.tiers.map(x=>`<option value="${x}">${inr(x)}</option>`).join("")}</select></div>`:""}
  ${i.p||i.tiers?"":`<div><label for="a_${i.id}">Amount offered (₹)</label><input id="a_${i.id}" type="number" min="0" step="100"></div>`}
  ${i.pick?`<div><label for="s_${i.id}">Which meal</label><select id="s_${i.id}">${i.pick.map(x=>`<option>${x}</option>`).join("")}</select></div>`:""}
  ${i.note?`<div><label for="n_${i.id}">Details</label><input id="n_${i.id}"></div>`:""}
 </div></div>`).join("");
const chosen=()=>ITEMS.filter(i=>$("c_"+i.id).checked).map(i=>{
 const q=i.q?Math.max(1,+$("q_"+i.id).value||1):1;
 const amt=i.p?i.p*q:i.tiers?(+$("t_"+i.id).value||i.tiers[0]):(+$("a_"+i.id).value||0);
 const extra=i.pick?$("s_"+i.id).value:i.note?$("n_"+i.id).value:"";
 return {item:i.t,qty:q,rate:i.p||(i.tiers?amt:"Negotiable"),amount:amt,detail:extra};});
const render=()=>{
 document.querySelectorAll(".item").forEach(el=>el.classList.toggle("on",$("c_"+el.dataset.id).checked));
 const c=chosen();
 $("lines").innerHTML=c.length?c.map(x=>`<li><span>${esc(x.item)}${x.qty>1?" × "+x.qty:""}${x.detail?" ("+esc(x.detail)+")":""}</span><span>${x.amount?inr(x.amount):"To agree"}</span></li>`).join(""):`<li class="empty">Nothing chosen yet</li>`;
 const t=c.reduce((s,x)=>s+x.amount,0);$("total").textContent=inr(t);
 $("nego").textContent=c.some(x=>!x.amount)?"Some items are negotiable. The committee will call you to agree the amount.":"";
 if(t&&!$("paid").dataset.touched)$("paid").value=t;
 showReps();
};
/* 28.12.2026 NRS: ID cards for people on the day only for a stall or any item of ₹25,000 or more. Others do not see step 5 at all. */
const REP_MIN=25000;
const repsOk=()=>chosen().some(x=>x.item==="Exhibition stall"||Number(x.amount)>=REP_MIN);
const showReps=()=>{const ok=repsOk();$("repsCard").hidden=!ok;$("confirmStep").textContent=ok?"6":"5";};
$("items").addEventListener("input",render);$("items").addEventListener("change",render);
$("items").addEventListener("click",e=>{const it=e.target.closest(".item");if(!it||e.target.closest("input,select,label,.extra"))return;const cb=$("c_"+it.dataset.id);cb.checked=!cb.checked;render();});
$("paid").addEventListener("input",()=>$("paid").dataset.touched=1);
$("slip").addEventListener("click",()=>$("slip").classList.toggle("open"));
/* 30.12.2026: today in the phone's own time zone (toISOString gave yesterday before 5:30 AM IST, so "today" was refused) */
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
$("pdate").max=today();
/* WhatsApp "same as mobile" boxes */
const linkWa=(ph,wa,same)=>{const sync=()=>{$(wa).readOnly=$(same).checked;if($(same).checked)$(wa).value=$(ph).value;};$(ph).addEventListener("input",sync);$(same).addEventListener("change",()=>{sync();if(!$(same).checked)$(wa).focus();});sync();};
linkWa("phone","wa","waSame");linkWa("cPhone","cWa","cWaSame");
/* Step 4: online payment, or cash given to a veterinary doctor (collector) */
const route=()=>(document.querySelector("input[name=route]:checked")||{}).value||"upi";
const cashHow=()=>(document.querySelector("input[name=cashHow]:checked")||{}).value||"";
const qWhere=()=>(document.querySelector("input[name=qWhere]:checked")||{}).value||"";
const AGREE_ON="We confirm these details are true. We understand the receipt is sent only after the committee sees the money in the bank account.";
const AGREE_CHQ="We confirm these details are true. We understand the final receipt is sent when the cheque is cleared in the reunion bank account.";
const AGREE_CASH="I confirm these details are true. I am a veterinary doctor and I collected this money for the 54th Reunion Organizing Committee.";
/* 24.12.2026 NRS: a named contacting veterinarian makes the sponsor e-mail optional (the vet gets the mails). */
const hasVet=()=>!!($("refName").value.trim()||$("refPhone").value.trim()||$("refEmail").value.trim());
/* 30.12.2026 NRS: cheque / DD is its own choice. Cheque number + photo = taken as paid; receipt still after the cheque clears. */
const setRoute=()=>{const cash=route()==="cash",how=cashHow(),upi=route()==="upi",chq=route()==="cheque";
 $("cashBox").hidden=!cash;$("holdBox").hidden=!(cash&&how==="held");$("upiBox").hidden=!upi;$("amtGrid").hidden=upi;
 $("chqBox").hidden=!chq;$("qGiven").hidden=!(chq&&qWhere()==="given");$("pdateBox").hidden=chq;
 $("bankFields").hidden=upi||chq||(cash&&how!=="deposited");$("paid").required=!upi;$("pdate").required=!upi&&!chq;
 $("paidT").textContent=cash?"Cash amount received (₹)":chq?"Cheque amount (₹)":"Amount paid (₹)";
 $("pdateT").textContent=cash?"Date the cash was received":"Payment date";
 $("bankLead").textContent=cash?"Give the deposit details and attach the bank slip or screenshot.":"Pay online to the bank account below first. Then give the transaction ID (UTR). A screenshot helps but is not required.";
 const noMail=cash||hasVet();$("emailReq").hidden=noMail;$("emailHint").hidden=!noMail;$("email").required=!noMail;
 $("aboutReq").hidden=cash;$("agreeT").textContent=cash?AGREE_CASH:chq?AGREE_CHQ:AGREE_ON;};
document.querySelectorAll("input[name=route],input[name=cashHow],input[name=qWhere]").forEach(r=>r.addEventListener("change",setRoute));
["refName","refPhone","refEmail"].forEach(id=>$(id).addEventListener("input",setRoute));
setRoute();
const toB64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok({name:f.name,type:f.type,data:String(r.result).split(",")[1]});r.onerror=no;r.readAsDataURL(f);});
const MB=1024*1024;
/* 30.12.2026: big phone photos (cheque, bank slip) are made smaller here instead of being refused for size. */
const prepFile=f=>new Promise((ok,no)=>{
 if(!/^image\//.test(f.type)||f.type==="image/svg+xml"){if(f.size>5*MB)no(new Error("This file is over 5 MB. Please attach a smaller one."));else toB64(f).then(ok,no);return;}
 if(f.size<=1.5*MB){toB64(f).then(ok,no);return;}
 const fr=new FileReader();fr.onerror=()=>no(new Error("This photo could not be opened."));
 fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1800/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  ok({name:f.name.replace(/\.[^.]+$/,"")+".jpg",type:"image/jpeg",data:c.toDataURL("image/jpeg",0.85).split(",")[1]});};
  im.onerror=()=>{if(f.size>5*MB)no(new Error("This photo could not be opened. Please choose a JPG or PNG."));else toB64(f).then(ok,no);};im.src=String(fr.result);};
 fr.readAsDataURL(f);});
const MAXPHOTO=25*MB;
/* Step 5: people who will come on the day (max 4). They go to the ID-card system ("Enrolments" tab). */
const GATE="https://script.google.com/macros/s/AKfycbxqjZ_yVwFrQ4iWOEBjx8q82nRu4Wed40mWRXa_WUIqPZCz9KL1uDmHwX4TCaMj6fjFjw/exec";
const MAXREP=4;let repSeq=0;const repPhotos={};
/* data: URL (not blob:) because the site CSP allows only img-src 'self' data: */
const shrink=f=>new Promise((ok,no)=>{const fail=()=>no(new Error("This photo could not be opened. Please choose a JPG or PNG."));const fr=new FileReader();fr.onerror=fail;fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",0.88));};im.onerror=fail;im.src=String(fr.result);};fr.readAsDataURL(f);});
const repCount=()=>$("reps").children.length;
const renumber=()=>{[...$("reps").children].forEach((el,i)=>{el.querySelector(".rn").textContent="Person "+(i+1);el.querySelector(".rm").hidden=repCount()<2;});$("addRep").hidden=repCount()>=MAXREP;$("repNote").textContent=repCount()>=MAXREP?"4 people is the most we can give cards to.":"";};
const addRep=()=>{if(repCount()>=MAXREP)return;const k=++repSeq;const el=document.createElement("div");el.className="rep";el.dataset.k=k;
 el.innerHTML=`<h3><span class="rn"></span><button type="button" class="rm" aria-label="Remove this person">Remove</button></h3>
 <div><div class="ph" tabindex="0" role="button" aria-label="Add face photo">Tap to add face photo *</div><input type="file" accept="image/*" hidden></div>
 <div class="f"><div><label for="rn_${k}">Full name <span class="req">*</span></label><input id="rn_${k}" maxlength="60" autocomplete="off"></div>
 <div><label for="rp_${k}">Mobile <span class="req">*</span></label><input id="rp_${k}" type="tel" inputmode="tel" maxlength="15" placeholder="10 digits"></div>
 <div><label for="re_${k}">E-mail <span class="req">*</span></label><input id="re_${k}" type="email" maxlength="80"></div></div>`;
 const ph=el.querySelector(".ph"),fi=el.querySelector("input[type=file]");
 const pick=()=>fi.click();ph.addEventListener("click",pick);ph.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick();}});
 fi.addEventListener("change",async()=>{const f=fi.files[0];if(!f)return;if(f.size>15*MB){ph.textContent="Photo is too big. Choose a smaller one.";return;}
  try{const d=await shrink(f);repPhotos[k]=d;ph.innerHTML=`<img alt="Photo of person">`;ph.firstChild.src=d;ph.classList.remove("bad");}catch(x){ph.textContent=x.message;}});
 el.querySelector(".rm").addEventListener("click",()=>{delete repPhotos[k];el.remove();renumber();});
 $("reps").appendChild(el);renumber();el.querySelector("input[id^=rn_]").focus({preventScroll:true});};
$("addRep").addEventListener("click",addRep);
document.querySelectorAll("input[name=reps]").forEach(r=>r.addEventListener("change",()=>{if(!r.checked)return;const v=r.value;$("repsBox").hidden=v!=="yes";$("repsLater").hidden=v!=="later";$("repsLogo").hidden=v!=="logo";if(v==="yes"&&!repCount())addRep();}));
const repsAnswer=()=>(document.querySelector("input[name=reps]:checked")||{}).value||"";
const mob10=v=>{let d=String(v||"").replace(/\D/g,"");if(d.length===12&&d.startsWith("91"))d=d.slice(2);if(d.length===11&&d.startsWith("0"))d=d.slice(1);return /^[6-9]\d{9}$/.test(d)?d:"";};
const readReps=bad=>{const out=[];const seen={};[...$("reps").children].forEach((el,i)=>{const k=el.dataset.k,n=$("rn_"+k),p=$("rp_"+k),e=$("re_"+k),ph=el.querySelector(".ph");const who="person "+(i+1);
 const nm=n.value.trim(),m=mob10(p.value),em=e.value.trim();
 const okN=nm.length>=3,okM=!!m&&!seen[m],okE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em),okP=!!repPhotos[k];
 n.classList.toggle("bad",!okN);p.classList.toggle("bad",!okM);e.classList.toggle("bad",!okE);ph.classList.toggle("bad",!okP);
 if(!okN)bad.push("name of "+who);if(!m)bad.push("10-digit mobile of "+who);else if(seen[m])bad.push("a different mobile for "+who);if(!okE)bad.push("e-mail of "+who);if(!okP)bad.push("photo of "+who);
 if(m)seen[m]=1;out.push({name:nm,mobile:m,email:em,photo:repPhotos[k]});});return out;};
const checkLogo=()=>{const f=$("logo").files[0];if(f&&f.size>2*MB){$("logo").value="";$("err").textContent="The logo is over 2 MB. Please choose a smaller file.";}};
$("logo").addEventListener("change",checkLogo);
$("ads").addEventListener("change",()=>{const fs=[...$("ads").files];let msg="";
 if(fs.length>5)msg="Please choose up to 5 files.";else if(fs.some(f=>f.size>5*MB))msg="One file is over 5 MB. Please choose smaller files.";
 if(msg){$("ads").value="";$("adsNote").textContent=msg;$("adsNote").classList.add("bad");}else{$("adsNote").textContent=fs.length?fs.length+" file(s) attached: "+fs.map(f=>f.name).join(", "):"";$("adsNote").classList.remove("bad");}});
const fileDrop=(dropId,inputId)=>{const d=$(dropId),i=$(inputId);d.addEventListener("click",()=>i.click());d.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();i.click();}});
 i.addEventListener("change",()=>{const f=i.files[0];if(!f)return;const img=/^image\//.test(f.type);if(f.size>(img?MAXPHOTO:5*MB)){d.textContent=img?"This photo is too big. Please choose a smaller one.":"File is over 5 MB. Please attach a smaller one.";d.classList.remove("has");i.value="";return;}d.textContent="Attached: "+f.name;d.classList.add("has");d.classList.remove("bad");});};
fileDrop("drop","shot");fileDrop("qDrop","qShot");
/* missing boxes: a short note at the bottom of the screen, and the page goes to the first one */
let toastT=0;const toast=msg=>{const t=$("toast");t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,9000);};
$("toast").addEventListener("click",()=>$("toast").hidden=true);
const goFirstBad=()=>{const el=document.querySelector("#f .bad:not(.hint), #f .badcard");if(!el)return;el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});if(el.matches("input,select,textarea"))setTimeout(()=>el.focus({preventScroll:true}),350);};
$("f").addEventListener("submit",async e=>{
 e.preventDefault();$("err").textContent="";
 const cash=route()==="cash",how=cashHow(),held=cash&&how==="held",upi=route()==="upi",chq=route()==="cheque",needBank=!upi&&!chq&&(!cash||how==="deposited");
 const need=upi?["org","person","phone","wa","addr"]:chq?["org","person","phone","wa","addr","paid"]:["org","person","phone","wa","addr","paid","pdate"];if(!cash&&!hasVet())need.push("email");if(needBank)need.push("mode","utr");
 if(cash)need.push("cFirst","cLast","cPhone","cWa","cEmail");let bad=[];
 const lbl=el=>(el.previousElementSibling?.textContent||el.id).replace("*","").trim();
 ["phone","wa","cPhone","cWa","email","cEmail","mode","utr","cFirst","cLast","refPhone","refEmail","qNo","qBank","qDate","qWho","qWhoPh","items","qWhereBox","holdBox","qDrop"].forEach(id=>$(id).classList.remove("bad"));
 document.querySelectorAll("#f .yn, #f .check").forEach(el=>el.classList.remove("bad"));
 need.forEach(id=>{const el=$(id);const ok=el.checkValidity()&&String(el.value).trim();el.classList.toggle("bad",!ok);if(!ok)bad.push((/^c[A-Z]/.test(id)?"collector ":"")+lbl(el).toLowerCase());});
 ["phone","wa"].concat(cash?["cPhone","cWa"]:[]).forEach(id=>{const el=$(id);if(String(el.value).trim()&&!mob10(el.value)){el.classList.add("bad");bad.push("10-digit "+(/^c[A-Z]/.test(id)?"collector ":"")+lbl(el).toLowerCase());}});
 if($("refPhone").value.trim()&&!mob10($("refPhone").value)){$("refPhone").classList.add("bad");bad.push("10-digit mobile of the veterinarian who contacted you (or leave it blank)");}
 if($("refEmail").value.trim()&&!$("refEmail").checkValidity()){$("refEmail").classList.add("bad");bad.push("veterinarian's e-mail (or leave it blank)");}
 if(!need.includes("email")&&$("email").value.trim()&&!$("email").checkValidity()){$("email").classList.add("bad");bad.push("sponsor e-mail (or leave it blank)");}
 const ab=$("about");const abOk=cash||ab.value.trim().length>=20;ab.classList.toggle("bad",!abOk);if(!abOk)bad.push("about your company (a few lines)");
 if(cash&&!how){bad.push("where the cash is now");document.querySelector("input[name=cashHow]").closest(".yn").classList.add("bad");}
 if(held&&!$("holdOk").checked){bad.push("the box: I will keep the cash safely");$("holdBox").classList.add("bad");}
 let chqNo="";
 if(chq){chqNo=$("qNo").value.replace(/[\s-]/g,"");
  if(!/^\d{6,12}$/.test(chqNo)){$("qNo").classList.add("bad");bad.push("cheque / DD number (6 digits)");}
  if($("qBank").value.trim().length<2){$("qBank").classList.add("bad");bad.push("bank of the cheque");}
  if(!/^\d{4}-\d{2}-\d{2}$/.test($("qDate").value)){$("qDate").classList.add("bad");bad.push("date written on the cheque");}
  if(!qWhere()){$("qWhereBox").classList.add("bad");bad.push("where the cheque is now");}
  else if(qWhere()==="given"){if($("qWho").value.trim().length<3){$("qWho").classList.add("bad");bad.push("name of the person who has the cheque");}if(!mob10($("qWhoPh").value)){$("qWhoPh").classList.add("bad");bad.push("10-digit mobile of the person who has the cheque");}}
  if(!$("qShot").files[0]){$("qDrop").classList.add("bad");bad.push("photo of the cheque");}}
 if(!chosen().length){bad.push("at least one item in step 2 (small amount? tick “Donation” and write the amount)");$("items").classList.add("bad");}
 if(needBank&&cash&&!$("shot").files[0]){bad.push("bank slip or screenshot");$("drop").classList.add("bad");}else $("drop").classList.remove("bad");
 const repsOn=repsOk(),ra=repsOn?repsAnswer():"";let reps=[];
 if(repsOn&&!ra){bad.push("step 5: ID cards for the day");$("repsCard").classList.add("badcard");}else $("repsCard").classList.remove("badcard");
 if(ra==="yes")reps=readReps(bad);
 if(ra==="logo"&&!$("logo").files[0])bad.push("company logo file in step 3 (for the 4 cards)");
 if(!$("agree").checked||!$("agree2").checked){bad.push("both confirm boxes");[$("agree"),$("agree2")].forEach(c=>{if(!c.checked)c.closest(".check").classList.add("bad");});}
 if(bad.length){$("err").textContent="Please fill: "+bad.join(", ")+".";toast(bad.length===1?"One box is missing: "+bad[0]+". It is marked in red.":bad.length+" boxes are missing. They are marked in red. The full list is under the Submit button.");goFirstBad();return;}
 $("toast").hidden=true;
 const ref="BVR54-SP-"+Date.now().toString(36).toUpperCase().slice(-6);
 const data={ref,submitted:new Date().toISOString(),route:upi?"upi":cash?"cash":"online",cashHow:cash?how:""};
 /* cheque goes to the backend as an "online" entry, the same shape as the cheque rows made so far: mode + cheque no./bank/date in the UTR column + cheque photo as the screenshot */["org","person","phone","wa","email","addr","paid","pdate","mode","utr","kind","desig","gst","pan","matter","about"].forEach(id=>data[id]=$(id).value.trim());
 data.phone=mob10(data.phone)||data.phone;data.wa=mob10(data.wa)||data.wa;
 data.contactedBy={name:$("refName").value.trim(),phone:mob10($("refPhone").value),email:$("refEmail").value.trim()};
 if(held){data.mode="Cash";data.utr="";}
 let chqGiven="";
 if(chq){const [y,m,dd]=$("qDate").value.split("-");const bank=$("qBank").value.trim().replace(/\s+/g," ");
  chqGiven=qWhere()==="given"?$("qWho").value.trim()+" ("+mob10($("qWhoPh").value)+")":"";
  data.payKind="cheque";data.mode=chqGiven?"Cheque / DD given to "+chqGiven:"Cheque / DD deposited in bank";
  data.utr=chqNo+" "+bank+" dt "+dd+"."+m+"."+y.slice(2);data.pdate=$("qDate").value;
  data.cheque={no:chqNo,bank,date:$("qDate").value,where:qWhere(),givenTo:chqGiven};}
 if(cash)data.collector={hon:$("cHon").value,first:$("cFirst").value.trim(),mid:$("cMid").value.trim(),last:$("cLast").value.trim(),phone:mob10($("cPhone").value),wa:mob10($("cWa").value),email:$("cEmail").value.trim(),reg:$("cReg").value.trim(),district:$("cDist").value};
 data.reps=ra==="yes"?reps.map(r=>r.name+" ("+r.mobile+")").join(", "):ra==="later"?"Will give names later (up to 4)":ra==="logo"?"4 generic cards with company logo":ra==="no"?"No":"Not offered (below ₹25,000)";
 /* the sheet has no reps column: keep the later/logo choice visible in "About company" */
 if(ra==="later"||ra==="logo")data.about=(data.about?data.about+"\n":"")+"[ID cards: "+data.reps+"]";
 data.items=chosen();data.total=data.items.reduce((s,x)=>s+x.amount,0);
 if(upi){if(!(data.total>0)){$("err").textContent="Please tick at least one item with a price, or choose “Already paid online”.";return;}data.paid=String(data.total);data.pdate="";data.mode="";data.utr="";}
 const btn=e.submitter||document.querySelector("#f button[type=submit]");btn.disabled=true;btn.textContent="Sending…";
 try{
  if(needBank&&$("shot").files[0])data.screenshot=await prepFile($("shot").files[0]);
  if(chq)data.screenshot=await prepFile($("qShot").files[0]);
  if($("logo").files[0])data.logo=await toB64($("logo").files[0]);
  const ads=[...$("ads").files].slice(0,5);if(ads.length){data.ads=await Promise.all(ads.map(toB64));data.artwork=data.ads[0];}
  let res={};if(ENDPOINT){const r=await fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data)});res=await r.json();if(!res.ok)throw new Error(res.error||"Server error");}
  let repMsg="";
  if(reps.length){btn.textContent="Saving ID card details…";
   try{const r=await fetch(GATE,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"enrol",kind:"sponsor",team:data.org,ref,people:reps})});const j=await r.json();if(!j.ok)throw new Error(j.error||"Server error");
    repMsg=`<p>ID card details saved for ${j.nos.length} ${j.nos.length>1?"people":"person"}:</p><ul class="nos">${j.nos.map(n=>`<li><b>${esc(n.name)}</b> · ${esc(n.no)}</li>`).join("")}</ul><p>The cards are made after the committee checks your payment. Each person can see the card at <a href="https://bengalvets.org/crew#check">bengalvets.org/crew</a> (“Check my card”) with this number and their mobile.</p>`;}
   catch(x){repMsg=`<p class="pv">The ID card details could not be saved (${esc(x.message)}). Please send the names, mobiles, e-mails and photos to sponsorship@bengalvets.org with your reference number.</p>`;}}
  let body;
  if(cash){const who=res.collector||[data.collector.hon,data.collector.first,data.collector.mid,data.collector.last].filter(Boolean).join(" ");
   const slip=res.slip||"https://bengalvets.org/sponsor";
   const msg=`🌸 Thank you, ${data.org}.\n${inr(data.paid)} for the 54th Veterinary Reunion (Sunday, 10 January 2027) is received by ${who} for the Organizing Committee.\nReference: ${ref}\n${held?"The final receipt comes after the Treasurer confirms the cash.":"The final receipt comes after the bank check."}\nSlip: ${slip}`;
   const wa=`https://wa.me/91${data.wa}?text=${encodeURIComponent(msg)}`;
   body=`<h2>Thank you. The ${held?"cash entry":"entry"} is saved.</h2><p>Reference number</p><div class="ref">${esc(ref)}</div>
   ${res.mailed===false?`<p class="warn">The entry is saved, but the e-mail could not go out today. Use the WhatsApp button or the slip link below. The committee will send the e-mail later.</p>`:`<p>A ${held?"cash slip":"note"} has gone by e-mail to <b>${esc(data.collector.email)}</b>${data.email?" and <b>"+esc(data.email)+"</b>":""}.</p>`}
   <div class="acts"><a class="btn wa" href="${esc(wa)}" target="_blank" rel="noopener">Send slip to the sponsor on WhatsApp</a><a class="btn soft" href="${esc(slip)}" target="_blank" rel="noopener">Open the slip</a></div>
   <p class="warn">${held?"Please hand the cash to the Treasurer, Dr. Tapas Gupta (94748 69425). After the Treasurer confirms, the final receipt goes by e-mail by itself.":"We will check the deposit in the bank account. Then the final receipt goes by e-mail."}</p>`;}
  else if(upi){const amt=Number(res.amount)||(ENDPOINT?0:data.total+0.63);
   body=amt?`<h2>Form saved. Last step: pay now.</h2><p>Your reference number</p><div class="ref">${esc(res.ref||ref)}</div>${payBox(amt,res.ref||ref)}<p>Scan the QR, enter your UPI PIN, and you are done. We find the payment in the bank the next day and send the receipt to <b>${esc(data.email||"the veterinarian who contacted you")}</b>. A link to this QR is in that e-mail too.</p>${res.mailed===false?'<p class="warn">Your form is saved. The e-mail could not go out today; it will come later.</p>':""}`
   :`<h2>Thank you. We have your sponsorship form.</h2><p>Your reference number</p><div class="ref">${esc(ref)}</div><p>Please pay ${inr(data.total)} to the bank account shown above, and e-mail the Transaction ID to sponsorship@bengalvets.org.</p>`;}
  else if(chq)body=`<h2>Thank you. Your cheque details are saved.</h2><p>Reference number</p><div class="ref">${esc(ref)}</div><p>Cheque / DD no. <b>${esc(chqNo)}</b>, ${esc(data.cheque.bank)}, for <b>${inr(data.paid)}</b>. We take this as paid.</p><p>${chqGiven?"The cheque is with <b>"+esc(chqGiven)+"</b>. Once it is deposited and cleared in our bank":"Once the cheque is cleared in our bank"}, the final receipt comes by e-mail to <b>${esc(data.email||"the veterinarian who contacted you")}</b>.</p>${res.mailed===false?'<p class="warn">Your form is saved. The confirmation e-mail could not go out today; it will come later.</p>':""}`;
  else body=`<h2>Thank you. We have your sponsorship form.</h2><p>Your reference number</p><div class="ref">${esc(ref)}</div><p>We will check the payment in our bank account. Then the receipt will come to <b>${esc(data.email||"the veterinarian who contacted you")}</b>.</p>${res.mailed===false?'<p class="warn">Your form is saved. The confirmation e-mail could not go out today; it will come later.</p>':""}`;
  $("f").innerHTML=`<section class="card done">${body}${repMsg}${ENDPOINT?"":'<p class="pv">Preview only: nothing was sent from this page.</p>'}</section>`;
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
