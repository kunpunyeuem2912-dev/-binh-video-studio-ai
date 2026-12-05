const $ = (id) => document.getElementById(id);
const state = { assets: [], visual: [], texts: [], audios: [], selected: null, playing: false, clock: 0, timer: null, urls: [] };
const fmt = (n) => { n = Math.max(0, Number(n) || 0); return `${String(Math.floor(n / 60)).padStart(2,"0")}:${(n % 60).toFixed(1).padStart(4,"0")}`; };
const totalDuration = () => state.visual.reduce((s, c) => s + (Number(c.duration) || 0), 0);
const toast = (msg) => { const el=$("toast"); if(!el) return; el.textContent=msg; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2500); };
const findClip = (id) => [...state.visual,...state.texts,...state.audios].find(c=>c.id===id);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

function assetFrom(file) {
  return { id:uid(), file, url:URL.createObjectURL(file), name:file.name, type:file.type.startsWith("video/")?"video":"image", duration:file.type.startsWith("video/")?5:5 };
}
function renderAssets() {
  const box=$("assetList"); if(!box) return; box.innerHTML="";
  if(!state.assets.length){ box.innerHTML='<p class="muted">Chưa có media. Nhấn “Thêm media”.</p>'; return; }
  state.assets.forEach(a=>{ const b=document.createElement("button"); b.type="button"; b.className="asset"; const icon=document.createElement("span"); icon.textContent=a.type==="video"?"🎬":"🖼️"; const name=document.createElement("b"); name.textContent=a.name; b.append(icon,name); b.addEventListener("click",()=>addVisual(a)); box.append(b); });
}
function renderTracks() {
  const rows=[["visualTrack",state.visual,"visual"],["textTrack",state.texts,"text"],["audioTrack",state.audios,"audio"]];
  rows.forEach(([id,items,kind])=>{ const lane=$(id); if(!lane)return; lane.innerHTML=""; items.forEach(c=>{ const el=document.createElement("button"); el.type="button"; el.className=`clip ${kind} ${c.id===state.selected?"selected":""}`; el.textContent=c.name||c.asset?.name||c.text||"Clip"; el.addEventListener("click",()=>selectClip(c.id)); lane.append(el); }); });
}
function render() {
  renderAssets(); renderTracks();
  const total=totalDuration();
  if($("totalTime")) $("totalTime").textContent=fmt(total);
  if($("projectTime")) $("projectTime").textContent=`${fmt(state.clock)} / ${fmt(total)}`;
  if($("scrub")) { $("scrub").max=1000; $("scrub").value=total?Math.min(1000,state.clock/total*1000):0; }
  if($("currentTime")) $("currentTime").textContent=fmt(state.clock);
  if($("ruler")) $("ruler").innerHTML=[0,5,10,15,20].map(n=>`<span>${fmt(n)}</span>`).join("");
}
function addVisual(asset) {
  const clip={id:uid(),asset,duration:asset.duration||5,volume:100,brightness:100,contrast:100,saturate:100,effect:"none"};
  state.visual.push(clip);
  if(asset.type==="video") {
    const probe=document.createElement("video"); probe.preload="metadata"; probe.src=asset.url;
    probe.onloadedmetadata=()=>{ if(Number.isFinite(probe.duration)&&probe.duration>0){asset.duration=probe.duration;clip.duration=probe.duration;render();} };
  }
  render(); selectClip(clip.id); toast("Đã thêm clip vào timeline.");
}
function selectClip(id) {
  state.selected=id;
  const c=findClip(id);
  if($("emptyProps")) $("emptyProps").classList.toggle("hidden",!!c);
  if($("clipProps")) $("clipProps").classList.toggle("hidden",!c);
  if($("selectionInfo")) $("selectionInfo").textContent=c?(c.name||c.asset?.name||c.text||"Đã chọn"):"Chưa chọn clip";
  if(c) {
    if($("clipName")) $("clipName").value=c.name||c.asset?.name||"";
    if($("clipDuration")) $("clipDuration").value=c.duration||0;
    if($("clipVolume")) $("clipVolume").value=c.volume??100;
    if($("clipText")) $("clipText").value=c.text||"";
    if($("textColor")) $("textColor").value=c.color||"#ffffff";
    if($("textSize")) $("textSize").value=c.size||32;
  }
  renderTracks(); previewAt(state.clock);
}
function previewAt(time) {
  let acc=0, active=null, local=0;
  for(const c of state.visual){ if(time>=acc&&time<acc+c.duration){active=c;local=time-acc;break;} acc+=c.duration; }
  const v=$("videoPreview"), img=$("imagePreview"), empty=$("stageEmpty");
  if(!v||!img||!empty)return;
  if(!active){v.pause();v.style.display="none";img.style.display="none";empty.style.display="block";$("previewCaption").textContent="";return;}
  empty.style.display="none";
  const a=active.asset;
  const filter=`brightness(${active.brightness||100}%) contrast(${active.contrast||100}%) saturate(${active.saturate||100}%) ${active.effect&&active.effect!=="none"?active.effect:""}`;
  if(a.type==="video"){
    img.style.display="none";v.style.display="block";
    if(v.src!==a.url){v.src=a.url;v.load();}
    v.style.filter=filter;
    try { if(Math.abs(v.currentTime-local)>0.7) v.currentTime=local; if(state.playing) v.play().catch(()=>{}); else v.pause(); } catch {}
  } else { v.pause();v.style.display="none";img.src=a.url;img.style.display="block";img.style.filter=filter; }
  const text=state.texts.find(x=>time>=x.start&&time<x.start+x.duration);
  $("previewCaption").textContent=text?.text||"";
  if(text){$("previewCaption").style.color=text.color||"#fff";$("previewCaption").style.fontSize=(text.size||32)+"px";}
}
function tick(){ if(!state.playing)return; state.clock+=0.05; if(state.clock>=totalDuration()){state.clock=0;state.playing=false;clearInterval(state.timer);$("play").textContent="▶";} previewAt(state.clock);render(); }

$("addMedia")?.addEventListener("click",()=> $("mediaInput")?.click());
$("mediaInput")?.addEventListener("change",(e)=>{
  const files=[...(e.target.files||[])];
  if(!files.length)return;
  files.forEach(file=>{if(file.type.startsWith("video/")||file.type.startsWith("image/")){const a=assetFrom(file);state.assets.push(a);addVisual(a);}});
  e.target.value="";
});
$("addAudio")?.addEventListener("click",()=> $("audioInput")?.click());
$("audioInput")?.addEventListener("change",(e)=>{
  [...(e.target.files||[])].forEach(file=>{const url=URL.createObjectURL(file);state.urls.push(url);const c={id:uid(),file,url,name:file.name,duration:30,volume:100};state.audios.push(c);const probe=new Audio(url);probe.onloadedmetadata=()=>{c.duration=probe.duration||30;render();};});
  e.target.value="";render();toast("Đã thêm âm thanh.");
});
$("play")?.addEventListener("click",()=>{if(!state.visual.length)return toast("Hãy thêm video hoặc ảnh trước.");state.playing=!state.playing;$("play").textContent=state.playing?"Ⅱ":"▶";clearInterval(state.timer);if(state.playing)state.timer=setInterval(tick,50);previewAt(state.clock);});
$("stop")?.addEventListener("click",()=>{state.playing=false;clearInterval(state.timer);state.clock=0;$("play").textContent="▶";previewAt(0);render();});
$("scrub")?.addEventListener("input",e=>{state.clock=Number(e.target.value)/1000*totalDuration();previewAt(state.clock);render();});
$("addText")?.addEventListener("click",()=>{const text=$("newText").value.trim();if(!text)return toast("Nhập nội dung chữ trước.");const c={id:uid(),name:"Lớp chữ",text,start:state.clock,duration:Math.max(2,totalDuration()-state.clock),color:"#ffffff",size:32};state.texts.push(c);render();selectClip(c.id);toast("Đã thêm lớp chữ.");});
$("split")?.addEventListener("click",()=>{let acc=0;const i=state.visual.findIndex(c=>{const yes=state.clock>acc+0.1&&state.clock<acc+c.duration-0.1;acc+=c.duration;return yes;});if(i<0)return toast("Đưa đầu phát vào giữa một clip để chia.");const c=state.visual[i],before=state.clock-(acc-c.duration),clone={...c,id:uid(),duration:c.duration-before};c.duration=before;state.visual.splice(i+1,0,clone);render();toast("Đã chia clip.");});
$("duplicate")?.addEventListener("click",()=>{const c=findClip(state.selected);if(!c)return toast("Chọn clip cần nhân bản.");const copy={...c,id:uid()};if(state.visual.includes(c))state.visual.splice(state.visual.indexOf(c)+1,0,copy);else if(state.texts.includes(c))state.texts.push(copy);else state.audios.push(copy);render();selectClip(copy.id);});
$("delete")?.addEventListener("click",()=>{if(!state.selected)return toast("Chọn clip cần xóa.");for(const arr of [state.visual,state.texts,state.audios]){const i=arr.findIndex(c=>c.id===state.selected);if(i>=0)arr.splice(i,1);}state.selected=null;render();selectClip(null);});
$("clipName")?.addEventListener("change",e=>{const c=findClip(state.selected);if(c){c.name=e.target.value;renderTracks();}});
$("clipDuration")?.addEventListener("change",e=>{const c=findClip(state.selected),n=Number(e.target.value);if(c&&n>0){c.duration=n;render();}});
$("clipVolume")?.addEventListener("input",e=>{const c=findClip(state.selected);if(c)c.volume=Number(e.target.value);});
$("clipText")?.addEventListener("input",e=>{const c=findClip(state.selected);if(c&&"text"in c){c.text=e.target.value;previewAt(state.clock);}});
$("textColor")?.addEventListener("input",e=>{const c=findClip(state.selected);if(c&&"text"in c){c.color=e.target.value;previewAt(state.clock);}});
$("textSize")?.addEventListener("input",e=>{const c=findClip(state.selected);if(c&&"text"in c){c.size=Number(e.target.value);previewAt(state.clock);}});
function applyAdjust(){const c=findClip(state.selected);if(!c?.asset)return toast("Chọn clip video hoặc ảnh.");c.brightness=Number($("bright").value);c.contrast=Number($("cont").value);c.saturate=Number($("sat").value);$("bOut").textContent=c.brightness+"%";$("cOut").textContent=c.contrast+"%";$("sOut").textContent=c.saturate+"%";previewAt(state.clock);}
["bright","cont","sat"].forEach(id=>$(id)?.addEventListener("input",applyAdjust));
$("resetAdjust")?.addEventListener("click",()=>{["bright","cont","sat"].forEach(id=>$(id).value=100);applyAdjust();});
document.querySelectorAll(".effect").forEach(b=>b.addEventListener("click",()=>{const c=findClip(state.selected);if(!c?.asset)return toast("Chọn clip video hoặc ảnh.");c.effect=b.dataset.effect;previewAt(state.clock);}));
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".tab").forEach(x=>x.classList.add("hidden"));$("tab-"+b.dataset.tab)?.classList.remove("hidden");}));
$("closeExport")?.addEventListener("click",()=>$("exportModal").classList.add("hidden"));
$("exportBtn")?.addEventListener("click",()=>{if(!state.visual.length)return toast("Timeline chưa có video/ảnh.");$("exportModal").classList.remove("hidden");$("exportStatus").textContent="Chức năng xuất video cần kiểm tra khả năng hỗ trợ MediaRecorder của trình duyệt trên iPad.";});
render();
