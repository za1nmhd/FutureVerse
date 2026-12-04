// FutureVerse starter app: local rule-based guidance. No ChatGPT or external AI API.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyB_x7jKUON7490bwuC6q1UnH83zslbBzFg",
  authDomain: "futureverse-8b81f.firebaseapp.com",
  projectId: "futureverse-8b81f",
  storageBucket: "futureverse-8b81f.firebasestorage.app",
  messagingSenderId: "880143653390",
  appId: "1:880143653390:web:03fd5673244dbb4d75fa5f",
  measurementId: "G-MND1CWCQKT"
};

const BACKEND_URL = ""; // Set to your deployed backend URL, e.g. https://your-api.example.com
const $ = id => document.getElementById(id);
let currentStep=0, interests=[], strengths=[], goal="impact", auth=null;
const toast = msg => { const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600); };

try {
  if (!FIREBASE_CONFIG.apiKey.startsWith("YOUR_")) {
    const app=initializeApp(FIREBASE_CONFIG); auth=getAuth(app);
    onAuthStateChanged(auth,user=>{
      $("userLabel").textContent=user ? (user.displayName||user.email) : "Guest mode";
      $("loginBtn").classList.toggle("hidden",!!user);$("logoutBtn").classList.toggle("hidden",!user);
      if(user && user.email){$("feedbackEmail").value=user.email;if(user.displayName)$("feedbackName").value=user.displayName;}
    });
  }
 } catch(e){
  console.error("Firebase setup error:",e);
  toast("Firebase error: " + e.message);
}

$("loginBtn").onclick=async()=>{if(!auth){toast("Add your Firebase project settings to enable Google sign-in.");return;}try{await signInWithPopup(auth,new GoogleAuthProvider());toast("Signed in successfully.");}catch(e){toast(e.message||"Sign-in could not be completed.");}};
$("logoutBtn").onclick=async()=>{if(auth)await signOut(auth);};
function showStep(n){
 currentStep=n;document.querySelectorAll(".form-step").forEach((el,i)=>el.classList.toggle("active",i===n));
 document.querySelectorAll(".step").forEach((el,i)=>{el.classList.toggle("active",i===n);el.classList.toggle("done",i<n);});
 $("progressText").textContent=`STEP ${n+1} OF 4`;$("progressPct").textContent=`${(n+1)*25}%`;$("progressBar").style.width=`${(n+1)*25}%`;
 $("backBtn").disabled=n===0;$("nextBtn").innerHTML=n===3?'Create my roadmap <span>✦</span>':'Continue <span>→</span>';
}
function bindMulti(id,list,max=8){document.querySelectorAll(`#${id} .choice`).forEach(btn=>btn.addEventListener("click",()=>{const val=btn.dataset.value;const arr=list===interests?interests:strengths; if(arr.includes(val)){arr.splice(arr.indexOf(val),1);btn.classList.remove("selected");}else{if(arr.length>=max){toast(`Choose up to ${max} options.`);return;}arr.push(val);btn.classList.add("selected");}if(list===interests)$("selectionCount").textContent=`${interests.length} / ${max} selected`;}));}
bindMulti("interestChoices",interests,4);bindMulti("strengthChoices",strengths,5);
document.querySelectorAll("#goalChoices .direction").forEach(b=>b.onclick=()=>{document.querySelectorAll("#goalChoices .direction").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");goal=b.dataset.value;});
$("nextBtn").addEventListener("click", function(e) {
  e.preventDefault();

  if (currentStep === 0) {
    if (
      !$("studentName").value.trim() ||
      !$("age").value ||
      !$("education").value
    ) {
      toast("Please complete the three fields first.");
      return;
    }
  }

  if (currentStep === 1 && interests.length === 0) {
    toast("Choose at least one interest.");
    return;
  }

  if (currentStep < 3) {
    showStep(currentStep + 1);
  } else {
    generateRoadmap();
  }
});
$("backBtn").onclick=()=>{if(currentStep>0)showStep(currentStep-1);};
const catalog={
 technology:[["Software developer","Build websites, apps and tools that solve real problems.","Coding · logic · teamwork","⌘"],["Cybersecurity analyst","Help protect digital systems and information.","Networks · security · careful thinking","◈"],["Data analyst","Find patterns in information and explain what they mean.","Maths · data · communication","▥"]],
 science:[["Research scientist","Investigate questions and develop evidence-based knowledge.","Scientific method · maths · patience","⚛"],["Biotechnologist","Explore how biology can support health, food and the environment.","Biology · lab skills · research","❋"],["Science communicator","Make complex discoveries understandable to others.","Science · writing · creativity","✧"]],
 business:[["Entrepreneur","Spot a problem and develop a useful product or service.","Planning · finance · communication","↗"],["Product manager","Help teams shape products around people's needs.","Leadership · research · organisation","◫"],["Financial analyst","Study financial information to support decisions.","Maths · analysis · ethics","▤"]],
 creative:[["UX/UI designer","Design digital experiences that are useful and intuitive.","Visual thinking · empathy · prototyping","✳"],["Animator / digital artist","Tell stories and communicate ideas through visuals.","Art · storytelling · digital tools","✦"],["Content strategist","Plan clear, engaging information for different audiences.","Writing · research · creativity","▧"]],
 health:[["Healthcare professional","Support people's health through a suitable clinical pathway.","Biology · empathy · steady learning","♡"],["Public health specialist","Help communities improve health through education and research.","Science · communication · statistics","✚"],["Biomedical engineer","Connect engineering and health technology.","Physics · design · problem-solving","⌁"]],
 people:[["Teacher / educator","Help others understand ideas and build confidence.","Communication · patience · subject knowledge","◎"],["Psychology researcher","Study how people think, learn and behave.","Research · listening · statistics","◉"],["Social impact professional","Work with communities on social challenges.","Empathy · organisation · communication","♡"]],
 engineering:[["Mechanical engineer","Design and improve machines, products and systems.","Physics · design · maths","⌁"],["Robotics engineer","Combine hardware and software to build robotic systems.","Coding · electronics · problem-solving","⚙"],["Civil engineer","Plan and develop infrastructure and public spaces.","Maths · physics · teamwork","⌂"]],
 environment:[["Environmental scientist","Study ecosystems and help address environmental challenges.","Biology · data · field research","❋"],["Renewable energy engineer","Explore cleaner ways to produce and use energy.","Physics · engineering · systems thinking","☼"],["Conservation specialist","Support biodiversity and sustainable natural resource use.","Ecology · research · communication","♧"]]
};
const roadmaps={
 impact:[["Explore a real-world issue","Choose one issue you care about. Read two reliable introductions and write down what you still want to know."],["Build people-centred skills","Practise listening, clear communication and evidence-based thinking through a school or community activity."],["Try a small contribution","Join a club, volunteer appropriately or create a small awareness or research project with guidance."],["Review possible pathways","Compare relevant courses, entry requirements and career experiences from trusted institutions."]],
 innovation:[["Choose a problem to solve","Notice a small everyday problem and describe who experiences it and why it matters."],["Learn a maker skill","Try beginner coding, design, electronics, writing or prototyping based on your interests."],["Create a mini-project","Make a simple prototype, presentation, artwork or demonstration and ask for constructive feedback."],["Build a portfolio","Keep examples of projects, what you learned and how you improved them."]],
 independence:[["Set a learning target","Choose one useful skill and define a realistic weekly practice goal."],["Practise consistently","Use free, reputable learning resources and record your progress."],["Create proof of skill","Complete a small project that demonstrates what you can do."],["Explore opportunities","Research courses, scholarships, internships or supervised experiences appropriate to your age and stage."]],
 mastery:[["Go deeper into one topic","Choose a topic you enjoy and make a list of questions to investigate."],["Learn the foundations","Study the basics using textbooks, courses and trusted educational resources."],["Practise and explain","Solve problems or create a short explanation that teaches the idea to someone else."],["Find expert perspectives","Explore university course pages, talks, books or mentors with a trusted adult's support."]]
};
function generateRoadmap(){
 const name=$("studentName").value.trim();$("resultTitle").innerHTML=`Your possibilities, <span class="gradient-text">${escapeHtml(name)}.</span>`;$("resultIntro").textContent=`A starting roadmap based on your interests in ${interests.map(x=>x.replace("-"," ")).join(", ")}. Explore these options and adjust as you learn.`;
 const matched=interests.flatMap(i=>catalog[i]||[]).slice(0,4);
 $("careerCards").innerHTML=matched.map(c=>`<article class="career-card"><div class="career-icon">${c[3]}</div><h3>${c[0]}</h3><p>${c[1]}</p><small>SKILLS TO EXPLORE: ${c[2]}</small></article>`).join("");
 $("roadmap").innerHTML=roadmaps[goal].map((s,i)=>`<div class="road-step"><div class="road-number">${String(i+1).padStart(2,"0")}</div><div><h4>${s[0]}</h4><p>${s[1]}</p></div></div>`).join("");
 $("profileName").textContent=profileLabel();$("profileSummary").textContent=`${name}, your selected interests and strengths suggest several directions to explore. Your current education stage is ${$("education").value}. These are possibilities, not a fixed prediction or assessment.`;$("profileTags").innerHTML=[...interests,...strengths.slice(0,3)].map(x=>`<span class="tag">${escapeHtml(x.replaceAll("-"," "))}</span>`).join("");
 $("results").classList.remove("hidden");$("results").scrollIntoView({behavior:"smooth"});toast("Your roadmap is ready!");
}
function profileLabel(){if(interests.includes("technology")||interests.includes("engineering"))return "The Builder";if(interests.includes("creative"))return "The Creator";if(interests.includes("people")||interests.includes("health"))return "The Connector";if(interests.includes("science")||interests.includes("environment"))return "The Explorer";return "The Opportunity Seeker";}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("restartBtn").onclick=()=>{$("results").classList.add("hidden");showStep(0);$("discover").scrollIntoView({behavior:"smooth"});};
$("printBtn").onclick=()=>window.print();
const coachReply=(q)=>{
 const s=q.toLowerCase();
 if(/study plan|schedule|timetable/.test(s))return "Here’s a simple starter plan: (1) Pick one topic and one clear goal. (2) Study for 25 minutes. (3) Take a 5-minute break. (4) Practise 3–5 questions. (5) Spend 5 minutes recalling what you learned. Tell me your subject and available study time to shape it.";
 if(/quiz|test me|practice question/.test(s))return "Quick learning challenge: Explain the main idea of the topic in two sentences, then give one real-life example. If you tell me your subject and chapter, I can create a short topic-specific practice set.";
 if(/explain|understand|difficult|confused/.test(s))return "Let’s make it easier. First, write the topic in one sentence. Then split it into: (1) key words, (2) the main rule or idea, and (3) one worked example. Send me the subject and exact topic, and I’ll guide you through those steps.";
 if(/career|future|job|roadmap/.test(s))return "Start by comparing a career's everyday tasks, required education, useful skills and work environment. Try a small project related to it before deciding. Your interests can change, so keep more than one option open.";
 if(/hello|hi\b|hey/.test(s))return "Hey! What are you learning today? I can help you structure a study session, break down a topic or practise recalling key ideas.";
 return "Good question. I’m the starter FutureVerse learning assistant, powered by built-in guidance rules rather than a connected large language model. I can help with study planning, topic breakdowns, practice routines and career exploration. Try asking: “Make a study plan”, “Explain a topic” or “Quiz me”.";
};
function addBubble(text,type){const b=document.createElement("div");b.className=`bubble ${type}`;b.textContent=text;$("chatBody").appendChild(b);$("chatBody").scrollTop=$("chatBody").scrollHeight;}
$("chatForm").onsubmit=e=>{e.preventDefault();const q=$("chatInput").value.trim();if(!q)return;addBubble(q,"user");$("chatInput").value="";setTimeout(()=>addBubble(coachReply(q),"bot"),350);};
document.querySelectorAll(".quick-prompts button").forEach(b=>b.onclick=()=>{$("chatInput").value=b.textContent;$("chatForm").requestSubmit();});
$("feedbackForm").onsubmit=async e=>{e.preventDefault();const payload={name:$("feedbackName").value.trim(),email:$("feedbackEmail").value.trim(),message:$("feedbackMessage").value.trim()};
 if(!BACKEND_URL){$("feedbackStatus").textContent="Feedback form is ready, but email delivery is not active yet. Deploy the backend and set BACKEND_URL in app.js to send messages to zain07god@gmail.com.";toast("Backend setup needed to send feedback.");return;}
 const btn=$("feedbackForm").querySelector("button");btn.disabled=true;btn.textContent="Sending…";
 try{const r=await fetch(`${BACKEND_URL}/api/feedback`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});if(!r.ok)throw new Error("Unable to send");$("feedbackStatus").textContent="Thanks! Your feedback has been sent."; $("feedbackForm").reset();toast("Feedback sent!");}
 catch(err){$("feedbackStatus").textContent="Could not send right now. Please try again later.";toast("Message could not be sent.");}
 finally{btn.disabled=false;btn.innerHTML='Send feedback <span>↗</span>';}
};
showStep(0);
