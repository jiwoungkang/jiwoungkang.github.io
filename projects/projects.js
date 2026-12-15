// Projects v0.6.0. Public, confirmed records only; no graph dependency.
const root=new URL('../',import.meta.url), $=id=>document.getElementById(id);
const text=x=>typeof x==='string'?x.trim():'';
const list=x=>Array.isArray(x)?x.map(text).filter(Boolean):text(x)?[text(x)]:[];
const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
const target=$('records'),bar=$('project-toolbar'),search=$('project-search'),status=$('project-status'),count=$('project-count');
const state=r=>text(r.projectStatus), period=r=>text(r.period)||(/^\d{4}$/.test(String(r.year??''))?String(r.year):'');
const approved=r=>r&&r.status==='confirmed'&&r.visibility==='public'&&text(r.title);
function empty(title,description){const e=el('div',undefined,'project-empty');e.append(el('h2',title),el('p',description));target.replaceChildren(e);}
function safeLink(label,value){if(!text(value))return null;try{const u=new URL(value,root);if(!['http:','https:'].includes(u.protocol))return null;const a=el('a',label);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label+' (opens in a new tab)');return a;}catch{return null;}}
function record(r){const a=el('article',undefined,'project-record');if(/^[\w-]+$/.test(text(r.id)))a.id=r.id;
 const meta=el('div',undefined,'project-meta');if(period(r))meta.append(el('p',period(r),'project-period'));if(state(r))meta.append(el('p',state(r),'project-state'));
 const main=el('div',undefined,'project-main');main.append(el('h2',r.title));if(text(r.role))main.append(el('p',r.role,'project-role'));if(text(r.description))main.append(el('p',r.description));
 const topics=list(r.topics).length?list(r.topics):list(r.tags);if(topics.length)main.append(el('p',topics.join(' · '),'project-topics'));
 const grid=el('div',undefined,'project-detail-grid');for(const [label,key] of [['Research question','researchQuestion'],['Methodology','methodology'],['Contribution','contribution'],['Outputs','outputs']]){const values=list(r[key]);if(!values.length)continue;const block=el('div');block.append(el('h3',label));if(values.length===1)block.append(el('p',values[0]));else{const ul=el('ul');for(const v of values)ul.append(el('li',v));block.append(ul);}grid.append(block);}
 if(grid.children.length){const d=el('details',undefined,'project-details');d.append(el('summary','Project details'),grid);main.append(d);}
 const links=el('div',undefined,'project-links');for(const [label,value] of [['Project page',r.url],['Repository',r.repository],['Related publication',r.publicationUrl]]){const l=safeLink(label,value);if(l)links.append(l);}if(links.children.length)main.append(links);a.append(meta,main);return a;
}
async function start(){try{const response=await fetch(new URL('data/projects.json',root));if(!response.ok)throw Error('Project data unavailable');const raw=await response.json();if(!Array.isArray(raw))throw Error('Expected a project array');const records=raw.filter(approved);if(!records.length){empty('Project updates to come','Project descriptions and research contributions will be added as they become available.');return;}
 for(const v of [...new Set(records.map(state).filter(Boolean))].sort()){const o=el('option',v);o.value=v;status.append(o);}bar.hidden=false;count.hidden=false;
 function render(){const tokens=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);const filtered=records.filter(r=>{const hay=[r.title,r.description,r.role,r.researchQuestion,...list(r.methodology),...list(r.contribution),...list(r.outputs),...list(r.topics),...list(r.tags),state(r),period(r)].filter(Boolean).join(' ').toLowerCase();return tokens.every(t=>hay.includes(t))&&(!status.value||state(r)===status.value);});count.textContent=`${filtered.length} of ${records.length} ${records.length===1?'project':'projects'}`;target.replaceChildren();if(!filtered.length){empty('No matching projects','Try a different search or clear the filters.');return;}filtered.sort((a,b)=>(Number(b.year)||0)-(Number(a.year)||0));for(const r of filtered)target.append(record(r));}
 search.addEventListener('input',render);status.addEventListener('change',render);$('project-clear').addEventListener('click',()=>{search.value='';status.value='';render();});render();if(location.hash){try{$(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();}catch{}}
 }catch(err){empty('Unable to load projects','Refresh the page to try again.');console.error(err);}finally{target.setAttribute('aria-busy','false');}}
start();
