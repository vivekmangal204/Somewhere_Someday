// Pure helpers keep persistence and filter behaviour easy to test.
(function(root){
  'use strict';
  const STORAGE_KEY='somewhere-someday.wishlist.v1';
  const MAX_NOTE=300;
  const empty=()=>({});
  function normalize(raw,allowedIds){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return empty();
    const result=empty();
    for(const id of allowedIds){
      if(!Object.prototype.hasOwnProperty.call(raw,id))continue;
      const entry=raw[id];
      if(entry&&typeof entry==='object'&&!Array.isArray(entry)){
        result[id]={visited:entry.visited===true,note:typeof entry.note==='string'?entry.note.slice(0,MAX_NOTE):'',savedAt:Number.isFinite(entry.savedAt)?entry.savedAt:0};
      }
    }
    return result;
  }
  function load(storage,allowedIds){
    try{return {value:normalize(JSON.parse(storage.getItem(STORAGE_KEY)||'{}'),allowedIds),persistent:true};}
    catch{return {value:empty(),persistent:false};}
  }
  function persist(storage,wishlist){try{storage.setItem(STORAGE_KEY,JSON.stringify(wishlist));return true;}catch{return false;}}
  function toggle(wishlist,id,now=Date.now()){
    const updated={...wishlist};
    if(Object.prototype.hasOwnProperty.call(updated,id))delete updated[id];
    else updated[id]={visited:false,note:'',savedAt:now};
    return updated;
  }
  function setVisited(wishlist,id,visited){return Object.prototype.hasOwnProperty.call(wishlist,id)?{...wishlist,[id]:{...wishlist[id],visited:!!visited}}:wishlist;}
  function setNote(wishlist,id,note){return Object.prototype.hasOwnProperty.call(wishlist,id)?{...wishlist,[id]:{...wishlist[id],note:String(note).slice(0,MAX_NOTE)}}:wishlist;}
  function filterPlaces(places,query,category,sort='recommended'){
    const term=query.trim().toLocaleLowerCase();
    const selected=places.filter(place=>(category==='All'||place.category===category)&&(!term||[place.name,place.country].some(v=>v.toLocaleLowerCase().includes(term))));
    if(sort==='az'||sort==='za')selected.sort((a,b)=>sort==='az'?a.name.localeCompare(b.name):b.name.localeCompare(a.name));
    return selected;
  }
  function savedPlaces(places,wishlist,status='all'){
    return places.filter(p=>Object.prototype.hasOwnProperty.call(wishlist,p.id)&&(status==='all'||(status==='visited'&&wishlist[p.id].visited)||(status==='dreaming'&&!wishlist[p.id].visited))).sort((a,b)=>wishlist[b.id].savedAt-wishlist[a.id].savedAt);
  }
  const api={STORAGE_KEY,MAX_NOTE,load,persist,normalize,toggle,setVisited,setNote,filterPlaces,savedPlaces};
  if(typeof module!=='undefined')module.exports=api;else root.TravelWishlist=api;
})(typeof window!=='undefined'?window:globalThis);
