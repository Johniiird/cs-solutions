/* Code step for IUNU staff, shared by every workbook's sign-in page.
   Customers never reach it: it only runs when the sign-in service answers with one of ERR's codes. */
window.STAFF=(()=>{
const LS="wb-staff",isStaff=e=>/@iunu\.com$/.test(e||"");
const ERR={code_needed:"IUNU staff sign in with a code. You only need it once on this device.",
 code_sent:"We sent a code to your IUNU email. You only need it once on this device.",
 mail_failed:"The code email couldn't be sent. The code is on the Backup codes tab of the access sheet.",
 bad_code:"That code doesn't match. Check the latest email and try again.",
 code_expired:"That code has expired. Send a new one.",
 too_many:"Too many codes were requested for this email. Try again in an hour."};
const get=()=>{try{return JSON.parse(localStorage.getItem(LS)||"null")||{}}catch(e){return{}}};
const auth=email=>{const s=get();return isStaff(email)&&s.email===email&&s.token?{token:s.token}:{}};
const needs=(r,email)=>!!(r&&!r.ok&&isStaff(email)&&ERR[r.error]);
/* Shows the code form in place of the email form. Resolves with the sign-in answer, or null when they go back. */
const ask=(r,email,call)=>new Promise(done=>{
 const form=document.getElementById("gform"),wait=document.getElementById("gwait"),box=document.createElement("form");
 box.id="scode";box.noValidate=true;box.lang="en";
 box.innerHTML='<style>#scode{display:grid;gap:10px}#scode[hidden]{display:none}#scode input{font:17px "DM Sans",system-ui,sans-serif;min-height:52px;padding:0 16px;border-radius:6px;border:1px solid var(--line);background:var(--inset);color:var(--ink);letter-spacing:.3em;width:100%}#scode button{min-height:52px;background:var(--amber);border-color:var(--amber);color:var(--bg);font-size:16px}#scode button.alt{min-height:44px;background:none;border-color:transparent;color:var(--amber);font-size:14px}#scode button[disabled]{opacity:.6}</style><p class="gmsg" role="status"></p><input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="7" aria-label="6-digit code" placeholder="000000"><button type="submit">Open</button><button type="button" class="alt" data-a="send">Send a new code</button><button type="button" class="alt" data-a="back">Use another email</button>';
 const q=s=>box.querySelector(s),msg=q("p"),inp=q("input"),go=q("[type=submit]"),send=q("[data-a=send]"),btns=[...box.querySelectorAll("button")];
 let first=false;
 const show=err=>{first=err==="code_needed";msg.textContent=ERR[err]||"Something went wrong on our side. Try again in a minute.";
  inp.hidden=send.hidden=first;inp.style.display=first?"none":"";send.style.display=first?"none":"";go.textContent=first?"Email me a code":"Open";
  btns.forEach(b=>b.disabled=false);if(!first)inp.focus()};
 const run=async b=>{btns.forEach(x=>x.disabled=true);msg.textContent="One moment…";let a;try{a=await call(Object.assign({email},b))}catch(e){a=null}
  if(a&&(a.ok||a.token)){try{localStorage.setItem(LS,JSON.stringify({email,token:a.token||get().token}))}catch(e){}return end(a)}
  if(a&&!ERR[a.error]&&a.error!=="server")return end(a);show(a?a.error:"net")};
 const end=a=>{box.remove();done(a)};
 box.addEventListener("submit",e=>{e.preventDefault();if(first)return run({action:"login"});
  const code=inp.value.replace(/\D/g,"");if(code.length!==6){msg.textContent="Enter all 6 digits.";inp.focus();return}run({action:"staff_verify",code})});
 send.addEventListener("click",()=>{inp.value="";run({action:"login"})});
 q("[data-a=back]").addEventListener("click",()=>end(null));
 wait.hidden=true;form.hidden=true;form.after(box);show(r.error);
});
return{auth,needs,ask};
})();
