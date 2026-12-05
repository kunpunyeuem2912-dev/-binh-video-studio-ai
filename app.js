import { FFmpeg } from "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js";
import { fetchFile, toBlobURL } from "https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/esm/index.js";

const $ = (id) => document.getElementById(id);
const video = $("preview");
let sourceFile = null, sourceUrl = null, ffmpeg = null, ffmpegReady = false;
let trimStart = 0, trimEnd = 0, toastTimer;

function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function fmt(seconds) {
  if (!Number.isFinite(seconds)) return "00:00.0";
  const m = Math.floor(seconds / 60), s = seconds % 60;
  return `${String(m).padStart(2,"0")}:${s.toFixed(1).padStart(4,"0")}`;
}
function updateTime() {
  $("timeLabel").textContent = `${fmt(video.currentTime)} / ${fmt(video.duration || 0)}`;
  $("seekBar").value = video.duration ? Math.round(video.currentTime / video.duration * 1000) : 0;
}
function loadVideo(file) {
  if (!file || !file.type.startsWith("video/")) return toast("Vui lòng chọn một tệp video hợp lệ.");
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceFile = file; sourceUrl = URL.createObjectURL(file);
  video.src = sourceUrl; video.style.display = "block"; $("emptyState").style.display = "none";
  $("fileName").textContent = file.name; $("formatInfo").textContent = file.type || "Video";
  $("previewStatus").textContent = "Đã tải video"; $("videoTrack").classList.add("has-clip");
  $("videoTrack").innerHTML = `<span>${escapeHtml(file.name)}</span>`;
  video.onloadedmetadata = () => {
    trimStart = 0; trimEnd = video.duration;
    $("trimStart").value = "0"; $("trimEnd").value = video.duration.toFixed(1);
    $("durationInfo").textContent = fmt(video.duration);
    $("clipInfo").textContent = `${fmt(video.duration)} • ${Math.round(video.videoWidth)}×${Math.round(video.videoHeight)}`;
    updateTime();
  };
  toast("Đã nhập video thành công.");
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

$("openFileBtn").onclick = () => $("videoInput").click();
$("videoInput").onchange = e => loadVideo(e.target.files[0]);
$("playBtn").onclick = async () => {
  if (!sourceFile) return toast("Hãy nhập video trước.");
  if (video.paused) { try { await video.play(); $("playBtn").textContent = "Ⅱ"; } catch { toast("Trình duyệt không thể phát video này."); } }
  else { video.pause(); $("playBtn").textContent = "▶"; }
};
video.onpause = () => $("playBtn").textContent = "▶";
video.onplay = () => $("playBtn").textContent = "Ⅱ";
video.ontimeupdate = updateTime;
video.onended = () => $("playBtn").textContent = "▶";
$("seekBar").oninput = e => { if(video.duration) video.currentTime = Number(e.target.value)/1000*video.duration; };
$("muteBtn").onclick = () => { video.muted = !video.muted; $("muteBtn").textContent = video.muted ? "×" : "♫"; };
$("applyTrimBtn").onclick = () => {
  if (!sourceFile) return toast("Hãy nhập video trước.");
  const start = Number($("trimStart").value), end = Number($("trimEnd").value);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end > video.duration || start >= end) return toast("Điểm cắt không hợp lệ.");
  trimStart = start; trimEnd = end; video.currentTime = start;
  $("clipInfo").textContent = `${fmt(start)} → ${fmt(end)} (${fmt(end-start)})`;
  toast("Đã cập nhật khoảng cắt.");
};

function applyPreviewFilters() {
  const b=$("brightness").value, c=$("contrast").value, s=$("saturate").value;
  video.style.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
  $("brightnessVal").textContent=b+"%"; $("contrastVal").textContent=c+"%"; $("saturateVal").textContent=s+"%";
}
["brightness","contrast","saturate"].forEach(id => $(id).oninput=applyPreviewFilters);
$("resetColorBtn").onclick=()=>{["brightness","contrast","saturate"].forEach(id=>$(id).value=100);applyPreviewFilters();};
$("volume").oninput=()=>{video.volume=Number($("volume").value)/100;$("volumeVal").textContent=$("volume").value+"%";};
$("speedSelect").onchange=()=>{video.playbackRate=Number($("speedSelect").value);};
function updateText(){
  const text=$("captionInput").value;
  $("textOverlay").textContent=text; $("textOverlay").style.color=$("captionColor").value;
  $("textOverlay").style.fontSize=$("captionSize").value+"px";
  $("textTrackLabel").textContent=text ? text.slice(0,45) : "Chưa có lớp chữ";
}
$("applyTextBtn").onclick=()=>{updateText();toast("Đã cập nhật chữ xem trước.");};
$("clearTextBtn").onclick=()=>{$("captionInput").value="";updateText();};
$("captionColor").oninput=updateText; $("captionSize").oninput=updateText;

document.querySelectorAll(".tool").forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll(".tool").forEach(x=>x.classList.remove("active"));btn.classList.add("active");
  document.querySelectorAll(".property-section").forEach(x=>x.classList.add("hidden"));
  $("panel-"+btn.dataset.panel).classList.remove("hidden");
});

async function getFFmpeg() {
  if (ffmpegReady) return ffmpeg;
  $("exportMessage").textContent = "Đang tải bộ xử lý video lần đầu...";
  ffmpeg = new FFmpeg();
  ffmpeg.on("progress", ({progress}) => $("progressBar").style.width = `${Math.max(0,Math.min(100,progress*100))}%`);
  ffmpeg.on("log", ({message}) => console.debug("[FFmpeg]",message));
  const base = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";
  await ffmpeg.load({
    coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, "application/wasm")
  });
  ffmpegReady = true; return ffmpeg;
}
$("exportBtn").onclick=async()=>{
  if(!sourceFile) return toast("Hãy nhập video trước khi xuất.");
  $("exportModal").classList.remove("hidden"); $("downloadLink").classList.add("hidden");
  $("progressBar").style.width="0%"; $("exportMessage").textContent="Đang chuẩn bị bộ xử lý...";
  $("exportHint").textContent="Giữ trang mở trong khi xuất. Nên thử video ngắn trước.";
  try {
    const engine=await getFFmpeg();
    $("exportMessage").textContent="Đang xử lý video...";
    const inputName="input-video";
    const outputName="binh-video-studio.mp4";
    await engine.writeFile(inputName,await fetchFile(sourceFile));
    const start=Math.max(0,trimStart), duration=Math.max(0.1,trimEnd-trimStart);
    const rate=Number($("speedSelect").value);
    const atempo = rate < 0.5 ? "0.5" : rate > 2 ? "2" : String(rate);
    const vol = Number($("volume").value)/100;
    const args=["-ss",String(start),"-i",inputName,"-t",String(duration),"-vf",`setpts=PTS/${rate}`,"-af",`atempo=${atempo},volume=${vol}`,"-c:v","libx264","-preset","ultrafast","-pix_fmt","yuv420p","-c:a","aac","-movflags","+faststart",outputName];
    await engine.exec(args);
    const data=await engine.readFile(outputName);
    const blob=new Blob([data.buffer],{type:"video/mp4"});
    const url=URL.createObjectURL(blob);
    const link=$("downloadLink");link.href=url;link.classList.remove("hidden");
    $("exportMessage").textContent="Xuất video hoàn tất!";
    $("exportHint").textContent="Lưu tệp về thiết bị. Nếu trình duyệt báo thiếu bộ nhớ, hãy thử clip ngắn hơn.";
    $("progressBar").style.width="100%";
    toast("Đã xuất video MP4.");
    await engine.deleteFile(inputName); await engine.deleteFile(outputName);
  } catch(err) {
    console.error(err);
    $("exportMessage").textContent="Không thể xuất video trên trình duyệt này.";
    $("exportHint").textContent="Có thể thiết bị thiếu bộ nhớ hoặc trình duyệt không hỗ trợ WebAssembly Worker. Hãy thử video ngắn hơn hoặc dùng Safari/Chrome phiên bản mới.";
    toast("Lỗi xuất video. Xem hướng dẫn khắc phục trong README.");
  }
};
$("closeModal").onclick=()=>$("exportModal").classList.add("hidden");
$("exportModal").addEventListener("click",e=>{if(e.target===$("exportModal"))$("exportModal").classList.add("hidden");});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.warn));
}
