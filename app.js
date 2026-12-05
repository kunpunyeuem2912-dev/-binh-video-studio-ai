(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const state = { assets: [], clips: [], textLayers: [], selectedId: null, currentAsset: null, filter: "none", brightness:100, contrast:100, saturation:100, text:"", textSize:36, textColor:"#ffffff", exportBusy:false };
  const video = $("videoPreview"), image = $("imagePreview");
  const uid = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  const fmt = n => { n = Math.max(0, Number(n)||0); return `${String(Math.floor(n/60)).padStart(2,"0")}:${String(Math.floor(n%60)).padStart(2,"0")}.${Math.floor((n%1)*10)}`; };
  const currentMedia = () => state.assets.find(a => a.id === state.currentAsset);
  const selectedClip = () => state.clips.find(c => c.id === state.selectedId);
  const isVideo = a => a && a.type.startsWith("video/");
  const isImage = a => a && a.type.startsWith("image/");
  const isAudio = a => a && a.type.startsWith("audio/");
  const durationOf = a => isVideo(a) ? (a.duration || 0) : 5;

  function setStatus(msg){ $("previewStatus").textContent = msg; }
  function setPreview(asset){
    if(!asset) return;
    state.currentAsset = asset.id;
    video.pause(); video.removeAttribute("src"); video.load();
    image.removeAttribute("src"); video.style.display="none"; image.style.display="none";
    $("previewPlaceholder").classList.add("hidden");
    if(isVideo(asset)){
      video.src = asset.url; video.style.display="block"; video.load();
      video.onloadedmetadata = () => { $("durationTime").textContent=fmt(video.duration); $("seekBar").max=Math.max(1,Math.round(video.duration*10)); updateTime(); };
      video.onended = () => { $("playBtn").textContent="▶"; setStatus("Đã phát xong"); };
      $("previewStatus").textContent="Video đã tải";
    } else if(isImage(asset)){
      image.src=asset.url; image.style.display="block"; $("durationTime").textContent=fmt(5); $("seekBar").max=50; $("currentTime").textContent="00:00.0"; setStatus("Ảnh tĩnh · 5 giây");
    } else {
      $("previewPlaceholder").classList.remove("hidden");
      $("previewPlaceholder").querySelector("strong").textContent="Tệp âm thanh đã thêm";
      $("previewPlaceholder").querySelector("small").textContent=asset.name;
      $("durationTime").textContent="—"; setStatus("Đã thêm âm thanh");
    }
    applyVisuals();
    renderAssets(); renderTimeline(); renderInspector();
  }
  function applyVisuals(){
    const f = state.filter;
    const filterMap={none:"none",cinema:"contrast(1.18) saturate(.82) brightness(.96)",mono:"grayscale(1)",warm:"sepia(.25) saturate(1.25)"};
    const css=`${filterMap[f]||"none"} brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturation}%)`;
    video.style.filter=css; image.style.filter=css;
    $("textOverlay").textContent=state.text;
    $("textOverlay").style.fontSize=state.textSize+"px";
    $("textOverlay").style.color=state.textColor;
  }
  function renderAssets(){
    $("assetCount").textContent=state.assets.length;
    const root=$("assetList"); root.innerHTML="";
    if(!state.assets.length){root.innerHTML='<div class="empty-state">Chưa có tệp nào.<br>Hãy nhập media để bắt đầu.</div>';return;}
    state.assets.forEach(a=>{
      const item=document.createElement("button"); item.className="asset-item"+(a.id===state.currentAsset?" selected":"");
      const thumb=document.createElement(isImage(a)?"img":"div"); thumb.className="asset-thumb";
      if(isImage(a)) thumb.src=a.url; else thumb.textContent=isAudio(a)?"♫":"▶";
      const meta=document.createElement("span"); meta.className="asset-meta";
      const b=document.createElement("b"); b.textContent=a.name;
      const sm=document.createElement("small"); sm.textContent=(isVideo(a)?"Video":isImage(a)?"Hình ảnh":"Âm thanh")+" · "+(a.duration?fmt(a.duration):"");
      meta.append(b,sm); item.append(thumb,meta); item.addEventListener("click",()=>{setPreview(a); if(!state.clips.some(c=>c.assetId===a.id)) addClip(a);});
      root.append(item);
    });
  }
  function addClip(asset){
    const clip={id:uid(),assetId:asset.id,name:asset.name,type:asset.type,start:0,end:durationOf(asset),volume:100,speed:1};
    state.clips.push(clip); state.selectedId=clip.id; renderTimeline(); renderInspector(); $("clipInfo").textContent=asset.name;
  }
  function renderTimeline(){
    const vt=$("videoTrack"), tt=$("textTrack"), at=$("audioTrack");
    vt.innerHTML="";tt.innerHTML="";at.innerHTML="";
    const addEmpty=(el,msg)=>{if(!el.children.length){const d=document.createElement("div");d.className="track-empty";d.textContent=msg;el.append(d);}};
    state.clips.forEach(c=>{
      const el=document.createElement("button");el.className="timeline-clip"+(c.id===state.selectedId?" selected":"");
      const b=document.createElement("b");b.textContent=c.name;const s=document.createElement("small");s.textContent=fmt(c.end-c.start);
      el.append(b,s);el.addEventListener("click",()=>{state.selectedId=c.id;const a=state.assets.find(x=>x.id===c.assetId);if(a)setPreview(a);renderTimeline();renderInspector();$("clipInfo").textContent=c.name;});
      (c.type.startsWith("audio/")?at:vt).append(el);
    });
    state.textLayers.forEach(t=>{const el=document.createElement("button");el.className="timeline-clip text-clip"+(t.id===state.selectedId?" selected":"");el.innerHTML="<b></b><small>Lớp văn bản</small>";el.querySelector("b").textContent=t.text;el.onclick=()=>{state.selectedId=t.id;state.text=t.text;applyVisuals();renderTimeline();renderInspector();};tt.append(el);});
    addEmpty(vt,"Nhập media để tạo clip trên timeline");addEmpty(tt,"Chưa có lớp chữ");addEmpty(at,"Chưa có âm thanh");
  }
  function renderInspector(){
    const c=selectedClip(), t=state.textLayers.find(x=>x.id===state.selectedId);
    $("inspectorEmpty").classList.toggle("hidden",!!(c||t));$("clipInspector").classList.toggle("hidden",!(c||t));
    if(t){$("selectedName").textContent="Lớp văn bản";$("selectedType").textContent="Văn bản";$("clipName").value=t.text;$("clipVolume").value=100;$("clipVolumeOut").textContent="—";$("trimStart").disabled=true;$("trimEnd").disabled=true;return;}
    if(!c)return;
    $("selectedName").textContent=c.name;$("selectedType").textContent=c.type.startsWith("video/")?"Video":c.type.startsWith("image/")?"Hình ảnh":"Âm thanh";
    $("clipName").value=c.name;$("clipVolume").value=c.volume;$("clipVolumeOut").textContent=c.volume+"%";$("clipSpeed").value=String(c.speed);
    const d=Math.max(.1,durationOf(state.assets.find(a=>a.id===c.assetId))||c.end||5);
    $("trimStart").disabled=false;$("trimEnd").disabled=false;
    $("trimStart").max=Math.round(d*10);$("trimEnd").max=Math.round(d*10);
    $("trimStart").value=Math.round(c.start*10);$("trimEnd").value=Math.round(c.end*10);
    $("trimStartOut").textContent=c.start.toFixed(1)+"s";$("trimEndOut").textContent=c.end.toFixed(1)+"s";
  }
  function updateTime(){if(isFinite(video.currentTime)){$("currentTime").textContent=fmt(video.currentTime);$("seekBar").value=Math.round(video.currentTime*10);}}
  $("mediaInput").addEventListener("change",e=>{
    [...e.target.files].forEach(file=>{
      const url=URL.createObjectURL(file),asset={id:uid(),name:file.name,type:file.type,url,file,duration:0};
      state.assets.push(asset);
      if(file.type.startsWith("video/")){
        const probe=document.createElement("video");probe.preload="metadata";probe.src=url;probe.onloadedmetadata=()=>{asset.duration=probe.duration;renderAssets();};
      }
      if(!state.currentAsset)setPreview(asset);
      if(!state.clips.some(c=>c.assetId===asset.id))addClip(asset);
    });
    renderAssets();e.target.value="";
  });
  $("playBtn").onclick=()=>{const a=currentMedia();if(!a)return;if(isVideo(a)){if(video.paused){video.play().then(()=>{$("playBtn").textContent="Ⅱ";setStatus("Đang phát");}).catch(()=>setStatus("Không thể phát tệp này"));}else{video.pause();$("playBtn").textContent="▶";setStatus("Đã tạm dừng");}}else setStatus("Chọn video để phát");};
  $("stopBtn").onclick=()=>{video.pause();video.currentTime=0;$("playBtn").textContent="▶";updateTime();};
  video.addEventListener("timeupdate",updateTime);
  $("seekBar").addEventListener("input",()=>{if(isVideo(currentMedia()))video.currentTime=Number($("seekBar").value)/10;});
  $("ratioSelect").onchange=()=>{$("previewStage").className="preview-stage "+({"16:9":"ratio-16-9","9:16":"ratio-9-16","1:1":"ratio-1-1"}[$("ratioSelect").value]);};
  $("fitBtn").onclick=()=>{$("previewStage").style.width="";$("previewStage").style.height="";};
  document.querySelectorAll(".rail-btn").forEach(b=>b.onclick=()=>{document.querySelectorAll(".rail-btn").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".tool-panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.panel).classList.add("active");});
  $("addTextBtn").onclick=()=>{const value=$("textContent").value.trim();if(!value){alert("Hãy nhập nội dung chữ trước.");return;}const t={id:uid(),text:value};state.textLayers.push(t);state.selectedId=t.id;state.text=value;applyVisuals();renderTimeline();renderInspector();};
  $("textSize").oninput=e=>{$("textSizeOut").textContent=e.target.value;state.textSize=Number(e.target.value);applyVisuals();};
  $("textColor").oninput=e=>{state.textColor=e.target.value;applyVisuals();};
  ["brightness","contrast","saturation"].forEach(id=>$(id).oninput=e=>{state[id]=Number(e.target.value);$(id+"Out").textContent=e.target.value+"%";applyVisuals();});
  $("resetAdjustBtn").onclick=()=>{state.brightness=state.contrast=state.saturation=100;["brightness","contrast","saturation"].forEach(id=>{$(id).value=100;$(id+"Out").textContent="100%";});state.filter="none";applyVisuals();};
  document.querySelectorAll(".filter-card").forEach(b=>b.onclick=()=>{document.querySelectorAll(".filter-card").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");state.filter=b.dataset.filter;applyVisuals();});
  $("volumeControl").oninput=e=>{$("volumeOut").textContent=e.target.value+"%";video.volume=Number(e.target.value)/100;};
  $("clipVolume").oninput=e=>{$("clipVolumeOut").textContent=e.target.value+"%";const c=selectedClip();if(c)c.volume=Number(e.target.value);};
  $("trimStart").oninput=e=>{$("trimStartOut").textContent=(Number(e.target.value)/10).toFixed(1)+"s";};
  $("trimEnd").oninput=e=>{$("trimEndOut").textContent=(Number(e.target.value)/10).toFixed(1)+"s";};
  $("applyClipBtn").onclick=()=>{const c=selectedClip();if(!c)return;c.name=$("clipName").value||c.name;c.volume=Number($("clipVolume").value);c.speed=Number($("clipSpeed").value);c.start=Number($("trimStart").value)/10;c.end=Number($("trimEnd").value)/10;if(c.end<=c.start){alert("Điểm kết thúc phải lớn hơn điểm bắt đầu.");return;}video.volume=c.volume/100;video.playbackRate=c.speed;renderTimeline();renderInspector();};
  $("splitBtn").onclick=()=>{const c=selectedClip();if(!c||!isVideo(state.assets.find(a=>a.id===c.assetId))){alert("Hãy chọn một clip video trên timeline.");return;}const at=video.currentTime;if(at<=c.start+.1||at>=c.end-.1){alert("Đầu phát phải nằm bên trong clip để chia.");return;}const second={...c,id:uid(),name:c.name+" (phần 2)",start:at};c.end=at;state.clips.splice(state.clips.indexOf(c)+1,0,second);state.selectedId=second.id;renderTimeline();renderInspector();};
  $("duplicateBtn").onclick=()=>{const c=selectedClip();if(!c){alert("Hãy chọn clip video hoặc ảnh.");return;}const copy={...c,id:uid(),name:c.name+" - bản sao"};state.clips.splice(state.clips.indexOf(c)+1,0,copy);state.selectedId=copy.id;renderTimeline();renderInspector();};
  $("deleteBtn").onclick=()=>{const c=selectedClip();if(c){state.clips=state.clips.filter(x=>x.id!==c.id);}else{state.textLayers=state.textLayers.filter(x=>x.id!==state.selectedId);if(state.selectedId)state.text="";}state.selectedId=null;applyVisuals();renderTimeline();renderInspector();};
  $("newProjectBtn").onclick=()=>{if(!confirm("Tạo dự án mới? Các clip trong phiên hiện tại sẽ được xóa."))return;state.assets.forEach(a=>URL.revokeObjectURL(a.url));state.assets=[];state.clips=[];state.textLayers=[];state.currentAsset=null;state.selectedId=null;state.text="";video.pause();video.removeAttribute("src");image.removeAttribute("src");video.style.display=image.style.display="none";$("previewPlaceholder").classList.remove("hidden");$("previewPlaceholder").querySelector("strong").textContent="Không gian sáng tạo của bạn";$("previewPlaceholder").querySelector("small").textContent="Nhập video hoặc hình ảnh để bắt đầu chỉnh sửa";renderAssets();renderTimeline();renderInspector();};
  function openExport(){if(!isVideo(currentMedia())){alert("Hãy chọn một video để xuất bản xem trước.");return;} $("exportModal").classList.remove("hidden");}
  $("exportBtn").onclick=openExport;$("closeExportBtn").onclick=()=>$("exportModal").classList.add("hidden");
  $("startExportBtn").onclick=async()=>{
    if(state.exportBusy)return;
    if(!("MediaRecorder" in window)||!HTMLCanvasElement.prototype.captureStream){$("exportMessage").textContent="Trình duyệt này chưa hỗ trợ xuất video WebM. Hãy thử Chrome hoặc Safari phiên bản mới.";return;}
    const asset=currentMedia();if(!isVideo(asset))return;
    state.exportBusy=true;$("startExportBtn").disabled=true;$("exportProgress").classList.remove("hidden");$("exportMessage").textContent="Đang chuẩn bị kết xuất...";
    const quality=Number($("exportQuality").value),canvas=document.createElement("canvas");canvas.width=quality===1080?1920:1280;canvas.height=Math.round(canvas.width*9/16);
    const ctx=canvas.getContext("2d"),stream=canvas.captureStream(30);
    let sourceStream=null;
    try{sourceStream=video.captureStream();sourceStream.getAudioTracks().forEach(t=>stream.addTrack(t));}catch(_){}
    const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(m=>MediaRecorder.isTypeSupported(m));
    if(!mime){$("exportMessage").textContent="Thiết bị không hỗ trợ định dạng WebM.";state.exportBusy=false;$("startExportBtn").disabled=false;return;}
    const chunks=[],rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:quality===1080?5000000:2500000});
    const draw=()=>{ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);const vw=video.videoWidth||16,vh=video.videoHeight||9,scale=Math.min(canvas.width/vw,canvas.height/vh),w=vw*scale,h=vh*scale;ctx.filter=`brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturation}%)`;if(state.filter==="mono")ctx.filter+=" grayscale(1)";if(state.filter==="cinema")ctx.filter+=" contrast(1.15) saturate(.8)";if(state.filter==="warm")ctx.filter+=" sepia(.25)";ctx.drawImage(video,(canvas.width-w)/2,(canvas.height-h)/2,w,h);ctx.filter="none";if(state.text){ctx.font=`800 ${state.textSize*canvas.width/900}px Arial`;ctx.textAlign="center";ctx.fillStyle=state.textColor;ctx.shadowColor="#000";ctx.shadowBlur=8;ctx.fillText(state.text,canvas.width/2,canvas.height*.84,canvas.width*.86);ctx.shadowBlur=0;}};
    let raf;const tick=()=>{draw();if(!video.paused&&!video.ended)raf=requestAnimationFrame(tick);};rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{cancelAnimationFrame(raf);const blob=new Blob(chunks,{type:mime});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="binh-studio-pro-export.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);$("exportProgressBar").style.width="100%";$("exportMessage").textContent="Đã tạo tệp WebM. Nếu trình duyệt không tự tải, hãy kiểm tra mục Tệp/Tải về.";state.exportBusy=false;$("startExportBtn").disabled=false;};
    video.pause();video.currentTime=0;video.muted=false;video.playbackRate=1;draw();rec.start(250);await video.play();tick();
    const timer=setInterval(()=>{const pct=Math.min(99,video.currentTime/(video.duration||1)*100);$("exportProgressBar").style.width=pct+"%";$("exportMessage").textContent="Đang kết xuất: "+Math.round(pct)+"%";if(video.ended||video.currentTime>=video.duration){clearInterval(timer);video.pause();rec.stop();}},250);
  };
  $("deviceStatus").textContent=("ontouchstart" in window)?"Sẵn sàng trên thiết bị cảm ứng":"Sẵn sàng";
  renderAssets();renderTimeline();renderInspector();
})();