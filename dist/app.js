'use strict';
const W=window.TravelWishlist;
const $=id=>document.getElementById(id);
const allIds=DESTINATIONS.map(p=>p.id);
const placeById=new Map(DESTINATIONS.map(p=>[p.id,p]));
let storage;
try{storage=window.localStorage;}catch{storage={getItem(){throw Error('Storage not available')},setItem(){throw Error('Storage not available')}};}
const restored=W.load(storage,allIds);
let wishlist=restored.value;
const ui={query:'',category:'All',sort:'recommended',status:'all',dialogId:null};
let lastFocused=null,toastTimer,storageWarned=false;
const isSaved=id=>Object.prototype.hasOwnProperty.call(wishlist,id);
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000);}
function saveState(message){
  const persisted=W.persist(storage,wishlist);
  if(!persisted&&!storageWarned){storageWarned=true;toast('Browser storage unavailable. Changes will last until this page closes.');}
  else if(message)toast(message);
}
function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function button(label,className,handler){const b=element('button',className,label);b.type='button';b.addEventListener('click',handler);return b;}
function photo(place,withCategory=true){
  const wrap=element('div','card-photo');
  const img=element('img');img.src=place.image;img.alt=place.alt;img.loading='lazy';img.decoding='async';wrap.append(img);
  if(withCategory)wrap.append(element('span','card-category',place.category));
  const saved=isSaved(place.id);
  const heart=button(saved?'♥':'♡','heart-button'+(saved?' saved':''),()=>togglePlace(place.id));
  heart.dataset.heart=place.id;heart.setAttribute('aria-pressed',String(saved));heart.setAttribute('aria-label',(saved?'Remove ':'Save ')+place.name+(saved?' from wishlist':' to wishlist'));heart.title=saved?'Remove from wishlist':'Save to wishlist';wrap.append(heart);
  return wrap;
}
function destinationCard(place){
  const card=element('article','destination-card');card.dataset.destination=place.id;
  card.append(photo(place));
  const body=element('div','card-body');
  body.append(element('div','country',place.country),element('h3','',place.name),element('p','description',place.description));
  const bottom=element('div','card-bottom');
  const details=button('View details','details-button',()=>openDetails(place.id));details.setAttribute('aria-label','View details for '+place.name);
  bottom.append(element('span','card-meta',place.tag),details);body.append(bottom);card.append(body);return card;
}
function wishCard(place){
  const data=wishlist[place.id];const card=element('article','wishlist-card');card.dataset.saved=place.id;card.append(photo(place,false));
  const body=element('div','card-body');body.append(element('div','country',place.country));
  const heading=element('div','wish-heading');heading.append(element('h3','',place.name),element('span','wish-status'+(data.visited?' visited':''),data.visited?'✓ Visited':'Someday'));body.append(heading);
  const note=element('div','wish-note');note.append(element('span','note-label','My someday note'),element('p',data.note?'':'placeholder',data.note||'Something you dream of doing here…'));body.append(note);
  const actions=element('div','wishlist-actions');
  actions.append(button(data.note?'Edit note':'Add note','button secondary',()=>openDetails(place.id,true)),button(data.visited?'Mark someday':'Mark visited','button secondary',()=>toggleVisited(place.id)));body.append(actions);card.append(body);return card;
}
function renderExplore(){
  const places=W.filterPlaces(DESTINATIONS,ui.query,ui.category,ui.sort);
  $('destination-grid').replaceChildren(...places.map(destinationCard));
  $('result-count').textContent=places.length+' '+(places.length===1?'destination':'destinations')+' to explore';
  $('no-results').hidden=places.length!==0;
  $('clear-search').hidden=!ui.query;
  $('reset-filters').hidden=!ui.query&&ui.category==='All'&&ui.sort==='recommended';
  document.querySelectorAll('[data-category]').forEach(node=>{const selected=node.dataset.category===ui.category;node.classList.toggle('active',selected);node.setAttribute('aria-pressed',String(selected));});
}
function renderWishlist(){
  const saved=Object.keys(wishlist).length;const visited=Object.values(wishlist).filter(v=>v.visited).length;
  $('saved-count').textContent=saved;$('nav-count').textContent=saved;$('visited-count').textContent=visited;
  const places=W.savedPlaces(DESTINATIONS,wishlist,ui.status);
  $('wishlist-grid').replaceChildren(...places.map(wishCard));$('empty-wishlist').hidden=saved!==0;
  $('wishlist-controls').hidden=saved===0;$('empty-status').hidden=saved===0||places.length!==0;
  $('empty-status-title').textContent=ui.status==='visited'?'No visited places yet.':'No someday places left.';
  document.querySelectorAll('[data-status]').forEach(node=>{const selected=node.dataset.status===ui.status;node.classList.toggle('active',selected);node.setAttribute('aria-pressed',String(selected));});
}
function focusReplacement(id,scope){
  const match=document.querySelector(scope+' [data-heart="'+id+'"]');if(match)match.focus({preventScroll:true});
}
function togglePlace(id){
  const place=placeById.get(id);if(!place)return;
  const wasSaved=isSaved(id);const fromWish=!!document.activeElement.closest('.wishlist-card');const fromExplore=!!document.activeElement.closest('.destination-card');
  if(wasSaved&&wishlist[id].note.trim()&&!window.confirm('Remove '+place.name+' and its saved note from your journal?'))return;
  wishlist=W.toggle(wishlist,id);saveState(wasSaved?place.name+' removed from your wishlist.':place.name+' saved to your Someday Journal.');
  renderExplore();renderWishlist();if(ui.dialogId===id)renderDetails();
  if(fromExplore)focusReplacement(id,'#destination-grid');else if(fromWish){if(isSaved(id))focusReplacement(id,'#wishlist-grid');else $('wishlist-title').setAttribute('tabindex','-1'),$('wishlist-title').focus({preventScroll:true});}
}
function toggleVisited(id){
  if(!isSaved(id))return;const newValue=!wishlist[id].visited;
  wishlist=W.setVisited(wishlist,id,newValue);saveState(newValue?placeById.get(id).name+' marked visited.':placeById.get(id).name+' moved to someday.');
  renderWishlist();if(ui.dialogId===id)renderDetails();
}
function resetFilters(){ui.query='';ui.category='All';ui.sort='recommended';$('search-input').value='';$('sort-select').value='recommended';renderExplore();}
function renderDetails(){
  const place=placeById.get(ui.dialogId);if(!place)return;
  $('detail-photo').style.backgroundImage='url("'+place.image+'")';$('detail-photo').setAttribute('aria-label',place.alt);
  $('detail-category').textContent=place.category;$('detail-title').textContent=place.name;$('detail-country').textContent=place.country;
  $('detail-description').textContent=place.detail;$('detail-best').textContent=place.best;$('detail-mood').textContent=place.mood;
  const saved=isSaved(place.id);
  $('detail-save').textContent=saved?'♥ Remove from wishlist':'♡ Save to wishlist';$('detail-save').setAttribute('aria-pressed',String(saved));
  $('detail-visit').hidden=!saved;$('detail-note-wrap').hidden=!saved;
  if(saved){$('detail-visit').textContent=wishlist[place.id].visited?'Mark someday':'Mark visited';$('detail-note').value=wishlist[place.id].note;}
  else $('detail-note').value='';
  $('note-feedback').textContent='';
  updateNoteCount();
}
function updateNoteCount(){$('note-count').textContent=$('detail-note').value.length+' / '+W.MAX_NOTE;}
function openDetails(id,focusNote=false){
  ui.dialogId=id;lastFocused=document.activeElement;renderDetails();$('destination-dialog').showModal();
  if(focusNote&&isSaved(id))$('detail-note').focus();else $('close-dialog').focus();
}
$('destination-dialog').addEventListener('close',()=>{const id=ui.dialogId;ui.dialogId=null;if(lastFocused&&lastFocused.isConnected)lastFocused.focus({preventScroll:true});else if(id){const anchor=document.querySelector('[data-destination="'+id+'"] .details-button');if(anchor)anchor.focus({preventScroll:true});}lastFocused=null;});
$('destination-dialog').addEventListener('click',event=>{if(event.target===$('destination-dialog')){const r=$('destination-dialog').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('destination-dialog').close();}});
$('close-dialog').addEventListener('click',()=>$('destination-dialog').close());
$('detail-save').addEventListener('click',()=>togglePlace(ui.dialogId));
$('detail-visit').addEventListener('click',()=>toggleVisited(ui.dialogId));
$('detail-note').addEventListener('input',()=>{$('note-feedback').textContent='';updateNoteCount();});
$('save-note').addEventListener('click',()=>{if(!isSaved(ui.dialogId))return;wishlist=W.setNote(wishlist,ui.dialogId,$('detail-note').value.trim());saveState('Your someday note was saved.');$('note-feedback').textContent='Note saved to your journal.';renderWishlist();});
$('search-input').addEventListener('input',e=>{ui.query=e.target.value;renderExplore();});
$('clear-search').addEventListener('click',()=>{ui.query='';$('search-input').value='';renderExplore();$('search-input').focus();});
$('sort-select').addEventListener('change',e=>{ui.sort=e.target.value;renderExplore();});
$('category-filters').addEventListener('click',e=>{const target=e.target.closest('[data-category]');if(target){ui.category=target.dataset.category;renderExplore();}});
$('wishlist-controls').addEventListener('click',e=>{const target=e.target.closest('[data-status]');if(target){ui.status=target.dataset.status;renderWishlist();}});
$('reset-filters').addEventListener('click',resetFilters);$('empty-reset').addEventListener('click',resetFilters);
$('show-all-saved').addEventListener('click',()=>{ui.status='all';renderWishlist();});
document.querySelectorAll('[data-nav]').forEach(a=>a.addEventListener('click',()=>{document.querySelectorAll('[data-nav]').forEach(n=>n.classList.toggle('active',n===a));}));
function updateNavigation(){
  const wishTop=$('wishlist').getBoundingClientRect().top;
  const active=wishTop<=window.innerHeight*0.48?'wishlist':'explore';
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===active));
}
window.addEventListener('scroll',updateNavigation,{passive:true});
window.addEventListener('resize',updateNavigation);
window.addEventListener('storage',event=>{if(event.key===W.STORAGE_KEY||event.key===null){wishlist=W.load(storage,allIds).value;renderExplore();renderWishlist();if(ui.dialogId)renderDetails();}});
renderExplore();renderWishlist();
