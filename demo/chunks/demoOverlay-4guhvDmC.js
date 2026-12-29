import{n as e,r as t}from"./sidepanel-V0kRl2u3.js";var n=`
:host { all: initial; }
.wrap {
  position: fixed; top: 16px; right: 16px; z-index: 2147483647;
  width: 360px; max-height: calc(100vh - 32px); display: flex; flex-direction: column;
  overflow: hidden; background: #fffaf0; color: #2a1e10;
  border: 1px solid rgba(96,72,43,.62); border-radius: 14px;
  box-shadow: 0 20px 60px rgba(7,20,14,.34), 0 3px 10px rgba(7,20,14,.18);
  font: 12px/1.5 ui-monospace, 'JetBrains Mono', 'SF Mono', monospace;
}
header { display: flex; align-items: baseline; justify-content: space-between;
  padding: 10px 12px; color: #f6fbf7;
  background: linear-gradient(180deg, #2e7a4d, #205f3b);
  border-bottom: 1px solid #123e27; }
h2 { margin: 0; font: inherit; font-size: 13px; font-weight: 700; }
.accent { color: #f0c45d; }
.meta { font-size: 10px; color: rgba(246,251,247,.72); }
.bark { padding: 8px 12px; color: #6c4a09; background: #f8e8bb;
  border-bottom: 1px solid #d7c59f; font-size: 11px; font-style: italic; }
.list { overflow-y: auto; padding: 5px 8px; flex: 1; background: #fffaf0; }
.row { display: grid; grid-template-columns: 14px 1fr; gap: 7px; padding: 8px 4px;
  border-bottom: 1px solid #eadfc6; }
.row:last-child { border-bottom: 0; }
.row:hover { background: #f7efdc; }
.bar { font-size: 10px; line-height: 1.4; text-align: center; }
.certain { color: #278346; }
.guessed { color: #b76b07; }
.missing { color: #ba392f; }
.t-certain { color: #9ce5ad; }
.t-guessed { color: #ffd477; }
.t-missing { color: #ff9990; }
label { display: block; font-size: 10px; line-height: 1.3; color: #66543b;
  margin-bottom: 3px; word-break: break-word; }
/* Form controls do not inherit typography, and the \`font\` shorthand rejects
   \`inherit\` as a family — which silently left every value in the overlay in the
   browser's default sans-serif, in the middle of a monospace design. */
input { width: 100%; box-sizing: border-box; background: #ffffff; color: #2a1e10;
  border: 1px solid #d7c59f; border-radius: 6px; padding: 5px 7px;
  font-family: inherit; font-size: 11px; line-height: 1.4; }
input:focus { outline: 2px solid rgba(32,95,59,.18); border-color: #2e7a4d; }
.tier { font-size: 9px; color: #8b7858; margin-top: 3px; }
footer { display: flex; gap: 7px; padding: 9px 10px; border-top: 1px solid #d7c59f;
  background: #f5ead1; }
button { flex: 1; border: 1px solid #60482b; border-radius: 7px; padding: 7px 5px;
  background: #fffaf0; color: #2a1e10; cursor: pointer;
  font-family: inherit; font-size: 11px; line-height: 1;
  box-shadow: 0 2px 5px rgba(42,30,16,.14); }
button:hover { background: #f0e4c8; }
button:active { transform: translateY(1px); box-shadow: none; }
button.primary { background: #205f3b; color: #ffffff; border-color: #17472d; }
button.primary:hover { background: #2e7a4d; }
`,r={certain:`✔`,guessed:`?`,missing:`✖`},i={certain:`Resolved deterministically`,guessed:`Best guess — check this one`,missing:`Not answered — needs you`};function a(e){return e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`)}function o(t,o,s=null){return new Promise(c=>{let l=document.createElement(`div`);l.setAttribute(`data-clanker-overlay`,``);let u=l.attachShadow({mode:`open`}),d=document.createElement(`style`);d.textContent=n,u.append(d);let f=document.createElement(`div`);f.className=`wrap`;let p=t.filter(e=>e.resolution?.confidence===`certain`).length,m=t.filter(e=>e.resolution?.confidence===`guessed`).length;f.innerHTML=`
      <header>
        <h2>clanker<span class="accent">.</span>tracker</h2>
        <span class="meta">
          <span class="t-certain">${p}</span> ·
          <span class="t-guessed">${m}</span> ·
          <span class="t-missing">${t.length-p-m}</span> ·
          ${o} call${o===1?``:`s`}
        </span>
      </header>
      ${s?`<div class="bark">${a(s)}</div>`:``}
      <div class="list"></div>
      <footer>
        <button data-act="cancel">Cancel</button>
        <button data-act="apply" class="primary">Fill ${t.length} fields</button>
      </footer>
    `;let h=f.querySelector(`.list`),g=new Map,_=new Set;for(let{field:n,resolution:a}of t){let t=a?.confidence??`missing`,o=a?.value??``;g.set(n.id,o);let s=document.createElement(`div`);s.className=`row`;let c=document.createElement(`div`);c.className=`bar ${t}`,c.textContent=r[t],c.title=i[t];let l=document.createElement(`div`),u=document.createElement(`label`);u.textContent=n.label||n.name||n.id;let d=document.createElement(`input`);d.value=o,d.addEventListener(`input`,()=>{g.set(n.id,d.value),_.add(n.id),c.className=`bar certain`,c.textContent=r.certain,c.title=i.certain});let f=document.createElement(`div`);f.className=`tier`,f.textContent=a?`tier ${a.tier} · ${e[a.tier]}`:`unanswered — needs you`,l.append(u,d,f),s.append(c,l),h.append(s)}let v=e=>{l.remove(),c({values:g,corrected:_,submitted:e})};f.querySelector(`[data-act="cancel"]`).addEventListener(`click`,()=>v(!1)),f.querySelector(`[data-act="apply"]`).addEventListener(`click`,()=>v(!0)),u.append(f),document.documentElement.append(l)})}function s(e,n,r,i,{kind:a=`text`,required:o=!1}={}){return{field:{id:e,kind:a,name:e,label:n,required:o,options:[],placeholder:``,autocomplete:``,existingValue:``},resolution:i===null?null:{fieldId:e,value:r,tier:i,confidence:t(i)}}}var c=[s(`first_name`,`First name`,`Ada`,1,{required:!0}),s(`last_name`,`Last name`,`Okafor`,1,{required:!0}),s(`email`,`Email`,`ada.okafor@example.com`,1,{required:!0}),s(`phone`,`Phone`,`+44 7700 900412`,1,{required:!0}),s(`location`,`Current location`,`London, UK`,3),s(`linkedin`,`LinkedIn profile`,`https://linkedin.com/in/adaokafor`,2),s(`github`,`GitHub / portfolio`,`https://github.com/adaokafor`,2),s(`work_auth`,`Are you legally authorised to work in the UK?`,`Yes`,2),s(`sponsorship`,`Will you now or in future require visa sponsorship?`,`No`,2),s(`notice`,`What is your notice period?`,`1 month`,2),s(`start`,`Earliest date you could join us`,`1 month`,4),s(`salary`,`Salary expectations`,``,null,{required:!0}),s(`why_us`,`What draws you to working on settlement infrastructure?`,`I have spent three years on a ledger that had to close every day, and I would rather do that than anything with a nicer demo.`,5,{kind:`textarea`}),s(`referrer`,`Who referred you? (optional)`,``,null)];async function l(){document.body.style.background=`#050a24`,await o(c,1,`The King is pleased. He has not said so.`)}export{l as showDemoOverlay};