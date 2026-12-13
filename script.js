
"use strict";
var KEY="tousi112",phrases=load(),queue=[],speaking=false,paused=false,voices=[];
var supported=("speechSynthesis" in window)&&typeof SpeechSynthesisUtterance!=="undefined";
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(s))return s}catch(e){}return[]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(phrases))}catch(e){}}
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function loadVoices(){
 if(!supported)return;
 try{voices=window.speechSynthesis.getVoices()||[]}catch(e){voices=[]}
 var sel=$("voice"),cur=sel.value;
 sel.innerHTML='<option value="">Default voice</option>'+voices.map(function(v,i){
  return '<option value="'+i+'">'+esc(v.name)+" ("+esc(v.lang)+")</option>"}).join("");
 sel.value=cur;
}
function counts(){var t=$("text").value;$("count").textContent=t.length;$("words").textContent=t.trim()?t.trim().split(/\s+/).length:0}
function renderQueue(){
 $("queue").innerHTML=queue.length?queue.map(function(q,i){
  return '<div class="qitem"><span>'+(i+1)+". "+esc(q.slice(0,90))+(q.length>90?"…":"")+'</span><button class="ghost qrm" data-i="'+i+'">Remove</button></div>'}).join("")
  :'<p class="empty">Queue is empty.</p>';
 var btns=$("queue").querySelectorAll?$("queue").querySelectorAll(".qrm"):[];
 for(var i=0;i<btns.length;i++)(function(b){b.addEventListener("click",function(){queue.splice(+b.dataset.i,1);renderQueue()})})(btns[i]);
}
function renderPhrases(){
 $("phrases").innerHTML=phrases.length?phrases.map(function(p,i){
  return '<div class="qitem"><span>'+esc(p.slice(0,90))+'</span><span><button class="ghost pload" data-i="'+i+'">Load</button> <button class="ghost pdel" data-i="'+i+'">Delete</button></span></div>'}).join("")
  :'<p class="empty">No saved phrases.</p>';
 var loads=$("phrases").querySelectorAll?$("phrases").querySelectorAll(".pload"):[];
 for(var i=0;i<loads.length;i++)(function(b){b.addEventListener("click",function(){$("text").value=phrases[+b.dataset.i];counts()})})(loads[i]);
 var dels=$("phrases").querySelectorAll?$("phrases").querySelectorAll(".pdel"):[];
 for(var j=0;j<dels.length;j++)(function(b){b.addEventListener("click",function(){phrases.splice(+b.dataset.i,1);save();renderPhrases()})})(dels[j]);
}
function highlight(text,charIndex){
 var words=text.split(/(\s+)/),pos=0,h="";
 words.forEach(function(w){
  if(/^\s+$/.test(w)||w===""){h+=esc(w)}
  else if(pos+w.length<=charIndex)h+='<span class="spoken">'+esc(w)+"</span>";
  else if(pos<=charIndex)h+='<span class="current">'+esc(w)+"</span>";
  else h+=esc(w);
  pos+=w.length;
 });
 $("highlight").innerHTML=h;
}
function speakNext(){
 if(!queue.length){speaking=false;return}
 speaking=true;
 var text=queue.shift();renderQueue();
 highlight(text,0);
 var u=new SpeechSynthesisUtterance(text);
 u.rate=parseFloat($("rate").value)||1;u.pitch=parseFloat($("pitch").value);if(isNaN(u.pitch))u.pitch=1;
 u.volume=parseFloat($("volume").value);if(isNaN(u.volume))u.volume=1;
 var vi=$("voice").value;if(vi!==""&&voices[+vi])u.voice=voices[+vi];
 u.onboundary=function(e){if(e&&typeof e.charIndex==="number")highlight(text,e.charIndex)};
 u.onend=function(){highlight(text,text.length);speakNext()};
 u.onerror=function(){$("err").textContent="Speech error — your browser could not speak that text.";speakNext()};
 try{window.speechSynthesis.speak(u)}catch(e){$("err").textContent="Speech failed to start in this browser.";speaking=false}
}
function enqueue(text,front){
 if(!supported){$("err").textContent="Text-to-speech is not available in this browser (speechSynthesis unsupported). Try Chrome or Edge.";return false}
 if(!text.trim()){$("err").textContent="Type some text first.";return false}
 if(text.length>2000){$("err").textContent="Text is too long (max 2000 characters per item). Split it into parts.";return false}
 $("err").textContent="";
 if(front)queue.unshift(text);else queue.push(text);
 renderQueue();
 if(!speaking)speakNext();
 return true;
}
$("speakBtn").addEventListener("click",function(){enqueue($("text").value,true)});
$("queueBtn").addEventListener("click",function(){if(enqueue($("text").value,false))$("err").innerHTML='<span class="ok">Added to queue.</span>'});
$("pauseBtn").addEventListener("click",function(){if(supported){try{window.speechSynthesis.pause();paused=true}catch(e){}}});
$("resumeBtn").addEventListener("click",function(){if(supported){try{window.speechSynthesis.resume();paused=false}catch(e){}}});
$("stopBtn").addEventListener("click",function(){queue=[];speaking=false;paused=false;renderQueue();if(supported){try{window.speechSynthesis.cancel()}catch(e){}}});
$("savePhraseBtn").addEventListener("click",function(){
 var t=$("text").value.trim();
 if(!t){$("err").textContent="Nothing to save — type some text first.";return}
 if(phrases.indexOf(t)>-1){$("err").textContent="That phrase is already saved.";return}
 phrases.push(t);phrases=phrases.slice(-20);save();renderPhrases();$("err").innerHTML='<span class="ok">Phrase saved.</span>';
});
$("text").addEventListener("input",counts);
[["rate","rateVal"],["pitch","pitchVal"]].forEach(function(p){
 $(p[0]).addEventListener("input",function(){$(p[1]).textContent=Number($(p[0]).value).toFixed(1)});
});
$("volume").addEventListener("input",function(){$("volVal").textContent=Math.round(parseFloat($("volume").value)*100)});
if(!supported)$("err").textContent="Text-to-speech is not available in this browser (speechSynthesis unsupported). You can still save phrases.";
else{loadVoices();try{window.speechSynthesis.onvoiceschanged=loadVoices}catch(e){}}
counts();renderQueue();renderPhrases();
