import{$ as e,J as t,L as n,Nt as r,Q as i,Y as a,b as o,et as s,yt as c}from"./tokens-sTuYAp2K.js";import{t as l}from"./evidence-4extJVVw.js";var u=864e5,d=[{company:`Hexweave`,role:`Senior Backend Engineer`,ats:`greenhouse`,path:[`oa`,`interview`,`offer`],daysAgo:34,quietFor:1,llmCalls:0,salary:`£95k–£115k`,nextAction:`Sign by Fri — ask about equity refresh`,website:`hexweave.example`,contact:`Priya Raman, talent`},{company:`Northwind Labs`,role:`Platform Engineer`,ats:`lever`,path:[`interview`],daysAgo:27,quietFor:3,llmCalls:0,salary:`£105,000`,nextAction:`Systems design round Thu 2pm`,website:`northwindlabs.example`,contact:`Tom Halloway`},{company:`Palewell`,role:`Infrastructure Engineer`,ats:`ashby`,path:[`oa`,`interview`],daysAgo:19,quietFor:2,llmCalls:1,salary:`90-110k`,nextAction:`Send the Terraform writeup they asked for`,website:`palewell.example`,contact:`recruiting@palewell.example`},{company:`Cindershore`,role:`Backend Engineer II`,ats:`greenhouse`,path:[`oa`],daysAgo:16,quietFor:5,llmCalls:0,salary:`£78k`,nextAction:`OA closes Sunday`,website:`cindershore.example`},{company:`Vantis`,role:`Software Engineer, Data`,ats:`workable`,path:[`oa`],daysAgo:12,quietFor:4,llmCalls:0,salary:`competitive`,nextAction:`Chase — no OA link yet`,contact:`Dee Okonkwo`},{company:`Orrery`,role:`Full Stack Engineer`,ats:`greenhouse`,path:[`oa`,`rejected`],daysAgo:30,quietFor:8,llmCalls:0,salary:`£70k–£85k`,website:`orrery.example`},{company:`Bellhollow`,role:`Site Reliability Engineer`,ats:`lever`,path:[`rejected`],daysAgo:22,quietFor:11,llmCalls:2},{company:`Marrowgate`,role:`Backend Engineer`,ats:`ashby`,path:[`ghosted`],daysAgo:41,quietFor:41,llmCalls:0,nextAction:`Write off`},{company:`Quillon`,role:`Systems Engineer`,ats:`workday`,path:[],daysAgo:38,quietFor:38,llmCalls:3},{company:`Ashgrove`,role:`Senior Software Engineer`,ats:`greenhouse`,path:[],daysAgo:9,quietFor:9,llmCalls:0,salary:`£120k + equity`,nextAction:`Follow up with Marta`,website:`ashgrove.example`,contact:`Marta Vieira, eng manager`},{company:`Thistledown`,role:`Engineer, Developer Tools`,ats:`lever`,path:[],daysAgo:6,quietFor:6,llmCalls:0,salary:`£88k`,website:`thistledown.example`},{company:`Fenmoor`,role:`Backend Engineer`,ats:`ashby`,path:[],daysAgo:4,quietFor:4,llmCalls:0,nextAction:`Ask about the on-call rota`},{company:`Kestrel Systems`,role:`Platform Engineer`,ats:`greenhouse`,path:[],daysAgo:2,quietFor:2,llmCalls:0,salary:`£450/day`,website:`kestrelsystems.example`},{company:`Downwarden`,role:`Software Engineer`,ats:`workable`,path:[],daysAgo:1,quietFor:1,llmCalls:0}],f=`Ada Okafor
ada.okafor@example.com · +44 7700 900412 · London, UK
linkedin.com/in/adaokafor · github.com/adaokafor

EXPERIENCE

Staff Engineer, Payments — Cindermill
London · Mar 2021 – Present
- Rebuilt the settlement pipeline in Go, cutting end-of-day close from 40 minutes to 6
- Designed the double-entry ledger schema in PostgreSQL now backing £2bn of annual volume
- Ran the on-call rotation for 14 services and drove page volume down 70% in two quarters
- Mentored four engineers, two of whom now own services outright

Senior Backend Engineer — Halberd Systems
London · Jun 2018 – Feb 2021
- Migrated a monolith to event-driven services on Kafka without a maintenance window
- Introduced Terraform for all production infrastructure, replacing hand-built environments
- Cut p99 checkout latency from 1.9s to 340ms by reworking the pricing cache

Backend Engineer — Trellis Labs
Manchester · Sep 2016 – May 2018
- Built the internal reporting API in Python, used daily by every team in the company
- Added the integration test suite that made weekly releases possible

EDUCATION

BSc Computer Science — University of Manchester
2016

SKILLS

Go, Python, PostgreSQL, Kafka, Terraform, Docker, gRPC, Redis, CI/CD
`,p={company:`Hexweave`,title:`Senior Backend Engineer`,text:`What we are looking for

- 5+ years building and operating backend services in production
- Strong Go or Python, and comfort reading a language you have not written
- Experience designing and evolving PostgreSQL schemas under load
- You have run something on Kubernetes and have opinions about it
- Familiarity with event-driven systems: Kafka, or something like it
- A track record of improving reliability you can point at with numbers

Nice to have

- Exposure to payments, ledgers, or double-entry accounting
- Terraform or another infrastructure-as-code tool
- Experience mentoring engineers earlier in their careers
`},m=`I spent most of last year on the settlement pipeline, which is
the least glamorous thing at Cindermill and the one I would pick again. It closed the day in
forty minutes when I took it over, and it closes in six now, and nothing about that was clever
— it was reading the thing carefully, finding the four places it waited on itself, and removing
them one at a time. I like work where the win is legible afterwards.`;async function h(h=Date.now()){if(await r.applications.count()>0)return;let g=o({text:f,kind:`txt`,fileName:`ada-okafor-resume.pdf`,bytes:f.length},h-40*u);await i(g),await e(l(p.text,g,{company:p.company,jobTitle:p.title,now:new Date(h-2*u)})),await n(`Personal essay, 2025`,m.replace(/\s+/g,` `).trim());for(let e of d){let n=await t({company:e.company,role:e.role,url:`https://${e.company.toLowerCase().replace(/\s+/g,``)}.example/jobs/1`,ats:e.ats,scanId:null,notes:``,llmCalls:e.llmCalls,appliedAt:h-e.daysAgo*u,salary:e.salary,nextAction:e.nextAction,website:e.website,contact:e.contact});for(let t of e.path)await s(n.id,t);c(n)&&await a(`intel`,{applicationId:n.id}),await r.applications.update(n.id,{appliedAt:h-e.daysAgo*u,updatedAt:h-e.quietFor*u})}}export{h as seedDemoData};