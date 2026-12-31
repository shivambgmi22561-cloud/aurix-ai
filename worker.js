
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AURIX AI 2.1</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#090914;color:#f5f5ff;font-family:Arial,sans-serif}
button,input{font:inherit}
button{cursor:pointer}
.app{display:flex;height:100dvh;overflow:hidden}
.sidebar{width:260px;background:#10101f;border-right:1px solid #292940;padding:16px;display:flex;flex-direction:column;gap:12px}
.brand{font-size:23px;font-weight:bold;letter-spacing:2px;color:#b9a5ff;padding:8px}
.new,.mode,.side-chat{border:1px solid #30304a;background:#19192b;color:#eee;border-radius:10px;padding:12px;text-align:left}
.new{background:#7254df;text-align:center;border:0;font-weight:bold}
.side-title{font-size:12px;color:#9292ad;margin-top:12px}
.chat-list{overflow:auto;display:flex;flex-direction:column;gap:7px}
.side-chat{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.side-chat.active{border-color:#9479ff;background:#292344}
.main{flex:1;min-width:0;display:flex;flex-direction:column}
.top{height:62px;border-bottom:1px solid #292940;display:flex;align-items:center;padding:0 16px;gap:12px}
.top strong{font-size:17px}
.menu{background:#202038;color:white;border:0;border-radius:8px;padding:9px}
.status{margin-left:auto;color:#8cdbad;font-size:12px}
.modes{display:flex;gap:8px;padding:12px 16px;overflow:auto}
.mode{white-space:nowrap;padding:9px 13px;font-size:13px}
.mode.active{background:#6045bd;border-color:#9078ed}
.messages{flex:1;overflow:auto;padding:18px  max(16px, calc((100% - 780px)/2));display:flex;flex-direction:column;gap:14px}
.welcome{text-align:center;margin:auto;max-width:480px;color:#aaaac4}
.welcome h1{font-size:30px;color:#c5b4ff;margin-bottom:8px}
.msg{max-width:90%;padding:13px 15px;border-radius:14px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}
.user{align-self:flex-end;background:#5741a8}
.assistant{align-self:flex-start;background:#19192d;border:1px solid #30304a}
.typing{color:#aaa;font-size:13px}
.composer{padding:12px 16px 18px;border-top:1px solid #292940}
.input-wrap{max-width:780px;margin:auto;display:flex;gap:8px;background:#171729;border:1px solid #393956;border-radius:14px;padding:8px}
#prompt{flex:1;min-width:0;background:transparent;color:white;border:0;outline:0;padding:9px;resize:none;height:44px}
#send{background:#7658e5;color:white;border:0;border-radius:10px;padding:0 17px;font-weight:bold}
.hint{text-align:center;color:#77778f;font-size:11px;margin-top:9px}
.hidden{display:none!important}
@media(max-width:650px){
.sidebar{position:absolute;z-index:5;top:0;bottom:0;left:0;transform:translateX(-105%);transition:.2s}
.sidebar.open{transform:translateX(0)}
.messages{padding:15px}
.msg{max-width:95%}
}
</style>
</head>
<body>
<div class="app">
<aside class="sidebar" id="sidebar">
<div class="brand">✦ AURIX AI</div>
<button class="new" id="newChat">＋ New Chat</button>
<div class="side-title">YOUR CHATS</div>
<div class="chat-list" id="chatList"></div>
<div style="margin-top:auto;color:#77778f;font-size:11px">AURIX AI · Version 2.1</div>
</aside>
<main class="main">
<header class="top">
<button class="menu" id="menu">☰</button>
<strong>AURIX AI</strong>
<span class="status" id="status">● Online</span>
</header>
<nav class="modes">
<button class="mode active" data-mode="chat">💬 AI Chat</button>
<button class="mode" data-mode="writer">✍️ AI Writer</button>
<button class="mode" data-mode="study">📚 Study Assistant</button>
</nav>
<section class="messages" id="messages">
<div class="welcome" id="welcome">
<h1>Welcome to AURIX AI</h1>
<p>Your ideas. Your intelligence. Your assistant.</p>
<p>Ask anything to get started.</p>
</div>
</section>
<footer class="composer">
<div class="input-wrap">
<textarea id="prompt" placeholder="Message AURIX AI..." rows="1"></textarea>
<button id="send">Send</button>
</div>
<div class="hint">AURIX AI can make mistakes. Check important information.</div>
</footer>
</main>
</div>
<script>
const CHATS_KEY="aurix_ai_chats_v3";
const ACTIVE_KEY="aurix_ai_active_v3";
const OLD_KEY="aurix_ai_conversation_v2";
let chats=[];
let activeId=null;
let mode="chat";
let busy=false;

function makeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function loadChats(){
 try{chats=JSON.parse(localStorage.getItem(CHATS_KEY)||"[]")}catch(e){chats=[]}
 if(!Array.isArray(chats))chats=[];
 if(!chats.length){
  let old=[];
  try{old=JSON.parse(localStorage.getItem(OLD_KEY)||"[]")}catch(e){}
  let messages=Array.isArray(old)?old.map(x=>({role:x.role||"user",content:x.content||x.text||""})).filter(x=>x.content):[];
  chats=[{id:makeId(),title:"New Chat",messages:messages,updated:Date.now()}];
 }
 activeId=localStorage.getItem(ACTIVE_KEY);
 if(!chats.some(c=>c.id===activeId))activeId=chats[0].id;
 saveChats();
}
function saveChats(){
 localStorage.setItem(CHATS_KEY,JSON.stringify(chats));
 localStorage.setItem(ACTIVE_KEY,activeId||"");
}
function current(){return chats.find(c=>c.id===activeId)}
function escapeHTML(s){
 return String(s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
 });
}
function renderChats(){
 const list=document.getElementById("chatList");
 list.innerHTML="";
 chats.slice().sort((a,b)=>b.updated-a.updated).forEach(c=>{
  const b=document.createElement("button");
  b.className="side-chat"+(c.id===activeId?" active":"");
  b.textContent=c.title||"New Chat";
  b.onclick=()=>{activeId=c.id;saveChats();renderAll();document.getElementById("sidebar").classList.remove("open")};
  list.appendChild(b);
 });
}
function renderMessages(){
 const box=document.getElementById("messages");
 box.innerHTML="";
 const c=current();
 if(!c||!c.messages.length){
  box.innerHTML='<div class="welcome"><h1>Welcome to AURIX AI</h1><p>Your ideas. Your intelligence. Your assistant.</p><p>Ask anything to get started.</p></div>';
  return;
 }
 c.messages.forEach(m=>{
  const div=document.createElement("div");
  div.className="msg "+(m.role==="user"?"user":"assistant");
  div.innerHTML=escapeHTML(m.content).replace(/\\n/g,"<br>");
  box.appendChild(div);
 });
 box.scrollTop=box.scrollHeight;
}
function renderAll(){renderChats();renderMessages()}
function addMessage(role,content){
 const c=current();
 c.messages.push({role:role,content:content});
 c.updated=Date.now();
 if(role==="user"&&c.title==="New Chat")c.title=content.slice(0, thirtyLimit());
 saveChats();
 renderAll();
}
function thirtyLimit(){return 32}
function newChat(){
 const c={id:makeId(),title:"New Chat",messages:[],updated:Date.now()};
 chats.unshift(c);activeId=c.id;saveChats();renderAll();
 document.getElementById("prompt").focus();
}
function setMode(value){
 mode=value;
 document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
 document.getElementById("prompt").placeholder=mode==="writer"?"What should I write for you?":mode==="study"?"What would you like to learn?":"Message AURIX AI...";
}
async function sendMessage(){
 if(busy)return;
 const input=document.getElementById("prompt");
 const message=input.value.trim();
 if(!message)return;
 input.value="";
 addMessage("user",message);
 busy=true;
 document.getElementById("send").disabled=true;
 document.getElementById("status").textContent="● Thinking...";
 const typing=document.createElement("div");
 typing.className="typing";typing.textContent="AURIX AI is thinking...";
 document.getElementById("messages").appendChild(typing);
 const c=current();
 const history=c.messages.slice(-21,-1);
 try{
  const response=await fetch("/api/chat",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({message:message,mode:mode,history:history})
  });
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"Request failed");
  addMessage("assistant",data.reply||"I couldn't generate a response. Please try again.");
 }catch(error){
  addMessage("assistant","Sorry, something went wrong: "+error.message);
 }
 finally{
  busy=false;
  document.getElementById("send").disabled=false;
  document.getElementById("status").textContent="● Online";
  input.focus();
 }
}
document.getElementById("send").addEventListener("click",sendMessage);
document.getElementById("prompt").addEventListener("keydown",e=>{
 if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage()}
});
document.getElementById("newChat").addEventListener("click",newChat);
document.getElementById("menu").addEventListener("click",()=>{
 document.getElementById("sidebar").classList.toggle("open");
});
document.querySelectorAll(".mode").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
loadChats();
renderAll();
</script>
</body>
</html>`;

export default {
 async fetch(request, env) {
  const url = new URL(request.url);

  if (request.method === "GET" && url.pathname === "/api/status") {
   return Response.json({status:"online", app:"AURIX AI", version:"2.1"});
  }

  if (request.method === "GET") {
   return new Response(html, {
    headers: {"Content-Type":"text/html;charset=UTF-8"}
   });
  }

  if (request.method === "POST" && url.pathname === "/api/chat") {
   try {
    if (!env.AI) {
     return Response.json({error:"AI binding is missing. Check your Cloudflare Worker settings."},{status:500});
    }

    const body = await request.json();
    const message = String(body.message || "").trim();
    const mode = ["chat","writer","study"].includes(body.mode) ? body.mode : "chat";

    if (!message) {
     return Response.json({error:"Please enter a message."},{status:400});
    }

    const instructions = {
     chat: "You are AURIX AI, a helpful, clear and friendly AI assistant. Answer accurately and naturally. Use simple language when helpful.",
     writer: "You are AURIX AI Writer. Create polished, useful writing based on the user's request. Follow the requested tone, format and language. Do not invent personal facts.",
     study: "You are AURIX AI Study Assistant. Explain topics clearly and step by step. Use examples and simple language. Help the student understand instead of only giving answers."
    };

    const history = Array.isArray(body.history) ? body.history.slice(-20) : [];
    const messages = [{role:"system",content:instructions[mode]}];

    for (const item of history) {
     if (!item || !["user","assistant"].includes(item.role)) continue;
     const content = String(item.content || "").slice(0,5000);
     if (content) messages.push({role:item.role,content:content});
    }
    messages.push({role:"user",content:message});

    const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
     messages:messages,
     max_tokens:1024
    });

    let reply = "";
    if (result && typeof result.response === "string") {
     reply = result.response;
    } else if (result && result.choices && result.choices[0] && result.choices[0].message) {
     reply = result.choices[0].message.content || "";
    }

    if (!reply) reply = "I couldn't create a response. Please try again.";
    return Response.json({reply:reply});
   } catch (error) {
    return Response.json({error:"AI request failed: "+error.message},{status:500});
   }
  }

  return new Response("Not Found",{status:404});
 }
};

