// Publications v0.5.0: data-driven editorial bibliography; no graph dependency.
const root = new URL('../', import.meta.url);
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => {const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
const text = x => typeof x==='string'?x.trim():'';
const words = x => Array.isArray(x)?x.filter(v=>typeof v==='string').join(' '):text(x);
const yearOf = r => /^\d{4}$/.test(String(r.year??''))?String(r.year):'';
const valid = r => r && r.status==='confirmed' && r.visibility==='public' && text(r.title);
const normalize = x => text(x).normalize('NFKC').toLocaleLowerCase('en').replace(/[.,]/g,' ').replace(/\s+/g,' ').trim();
const isSelf = x => ['jiwoung kang','kang jiwoung'].includes(normalize(x));
function safeURL(value){if(!text(value))return null;try{const u=new URL(value,root);return ['https:','http:'].includes(u.protocol)?u:null;}catch{return null;}}
function link(label,value){const u=safeURL(value);if(!u)return null;const a=el('a',label);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label+' (opens in a new tab)');return a;}
function doiURL(value){const doi=text(value).replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').replace(/^doi:\s*/i,'');return /^10\.\d{4,9}\/\S+$/.test(doi)?'https://doi.org/'+doi.split('/').map(encodeURIComponent).join('/'):null;}
function record(r){const a=el('article',undefined,'pub-record');if(/^[\w-]+$/.test(text(r.id)))a.id=r.id;
 if(text(r.type))a.append(el('p',r.type,'pub-type'));
 a.append(el('h3',r.title));
 if(Array.isArray(r.authors)&&r.authors.some(x=>text(x))){const authors=el('p',undefined,'pub-authors');r.authors.filter(x=>text(x)).forEach((name,i)=>{if(i)authors.append(', ');authors.append(isSelf(name)?el('strong',name):document.createTextNode(name));});a.append(authors);}else if(text(r.authors)){const p=el('p',r.authors,'pub-authors');a.append(p);}
 const meta=el('p',undefined,'pub-venue');if(text(r.venue))meta.append(el('em',r.venue));const extra=[yearOf(r),text(r.volume)?'vol. '+r.volume:'',text(r.issue)?'no. '+r.issue:'',text(r.pages)?'pp. '+r.pages:''].filter(Boolean).join(' · ');if(extra){if(meta.childNodes.length)meta.append(' · ');meta.append(extra);}if(meta.childNodes.length)a.append(meta);
 const actions=el('div',undefined,'pub-actions');for(const [label,value] of [['DOI',doiURL(r.doi)],['PDF',r.pdf],['Publication page',r.url]]){const l=link(label,value);if(l)actions.append(l);}if(actions.children.length)a.append(actions);
 if(text(r.abstract)){const d=el('details');d.append(el('summary','Abstract'),el('p',r.abstract));a.append(d);}
 if(text(r.bibtex)){const d=el('details'),pre=el('pre',r.bibtex),b=el('button','Copy BibTeX','pub-copy'),status=el('span',undefined,'pub-copy-status');b.type='button';status.setAttribute('role','status');b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(r.bibtex);status.textContent='Copied.';}catch{const range=document.createRange();range.selectNodeContents(pre);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='Citation selected. Copy it using your keyboard.';}});d.append(el('summary','BibTeX'),pre,b,status);a.append(d);}
 return a;
}
const target=$('records'),toolbar=$('pub-toolbar'),count=$('pub-count'),search=$('pub-search'),type=$('pub-type'),year=$('pub-year');
function empty(title,description){const s=el('div',undefined,'pub-empty');s.append(el('h2',title),el('p',description));target.replaceChildren(s);}
function options(select,values){for(const v of values){const o=el('option',v);o.value=v;select.append(o);}}
async function start(){try{const response=await fetch(new URL('data/publications.json',root));if(!response.ok)throw Error('Publication data unavailable');const raw=await response.json();if(!Array.isArray(raw))throw Error('Expected a publication array');const records=raw.filter(valid);if(!records.length){empty('Research in progress','Publications will be added as they become available.');return;}
 options(type,[...new Set(records.map(r=>text(r.type)).filter(Boolean))].sort());options(year,[...new Set(records.map(yearOf).filter(Boolean))].sort((a,b)=>Number(b)-Number(a)));toolbar.hidden=false;count.hidden=false;
 function render(){const tokens=normalize(search.value).split(' ').filter(Boolean);const filtered=records.filter(r=>{const hay=normalize([r.title,words(r.authors),r.venue,r.abstract,words(r.keywords),words(r.tags),r.doi,r.type,yearOf(r)].filter(Boolean).join(' '));return tokens.every(t=>hay.includes(t))&&(!type.value||text(r.type)===type.value)&&(!year.value||yearOf(r)===year.value);});count.textContent=`${filtered.length} of ${records.length} ${records.length===1?'record':'records'}`;target.replaceChildren();if(!filtered.length){empty('No matching publications','Try a different search or clear the filters.');return;}
 const years=[...new Set(filtered.map(yearOf))].sort((a,b)=>Number(b)-Number(a));for(const y of years){const group=el('section',undefined,'pub-year-group');const h=el('h2',y||'Undated');h.id='pub-group-'+(y||'undated');group.setAttribute('aria-labelledby',h.id);const items=el('div',undefined,'pub-year-items');filtered.filter(r=>yearOf(r)===y).forEach(r=>items.append(record(r)));group.append(h,items);target.append(group);}}
 search.addEventListener('input',render);type.addEventListener('change',render);year.addEventListener('change',render);$('pub-clear').addEventListener('click',()=>{search.value='';type.value='';year.value='';render();});render();if(location.hash){try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();}catch{}}
 }catch(err){empty('Unable to load publications','Refresh the page to try again.');console.error(err);}finally{target.setAttribute('aria-busy','false');}}
start();
