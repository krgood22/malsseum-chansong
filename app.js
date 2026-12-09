const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='malsseum_pwa_v1';
let state=JSON.parse(localStorage.getItem(KEY)||'{}');
state.favorites ||= []; state.fontSize ||= 21; state.lastRead ||= '';
function save(){localStorage.setItem(KEY,JSON.stringify(state));}
let toastTimer;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900)}
function go(id){$$('.page').forEach(p=>p.classList.toggle('active',p.id===id));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.go===id));window.scrollTo({top:0,behavior:'smooth'});if(id==='favorites')renderFavorites();}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
const chapters=$('#chapterSelect');for(let i=1;i<=50;i++){let o=document.createElement('option');o.value=i;o.textContent=i+'장';chapters.append(o)}
function updateChapter(){const label=$('#bookSelect').value+' '+chapters.value+'장';$('#chapterTitle').textContent=label;state.lastRead=label;save();$('#lastRead').textContent=label}
$('#bookSelect').addEventListener('change',updateChapter);chapters.addEventListener('change',updateChapter);updateChapter();
function renderFont(){$('.reading').style.setProperty('--font',state.fontSize+'px');$('#fontLabel').textContent=state.fontSize+'px'}
renderFont();$('#fontDown').onclick=()=>{state.fontSize=Math.max(17,state.fontSize-1);save();renderFont()};$('#fontUp').onclick=()=>{state.fontSize=Math.min(32,state.fontSize+1);save();renderFont()};
function addFavorite(id,label){if(state.favorites.some(x=>x.id===id)){toast('이미 즐겨찾기에 있어요.');return}state.favorites.push({id,label});save();toast('즐겨찾기에 저장했어요.')}
$('#saveBible').onclick=()=>addFavorite('bible:'+$('#chapterTitle').textContent,$('#chapterTitle').textContent);
$('#readingNumbers').innerHTML=Array.from({length:10},(_,i)=>`<button class="list-item" data-reading="${i+1}">교독문 ${i+1}번</button>`).join('');
function showReading(label){$('#readingDetailTitle').textContent=label;$('#readingDetail').classList.remove('hidden');state.currentReading=label;save();$('#readingDetail').scrollIntoView({behavior:'smooth',block:'nearest'})}
$$('[data-reading]').forEach(b=>b.addEventListener('click',()=>showReading('교독문 '+b.dataset.reading+'번')));
$('#readingSeasons').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>showReading(b.textContent)));
$$('[data-reading-mode]').forEach(b=>b.addEventListener('click',()=>{let mode=b.dataset.readingMode;$$('[data-reading-mode]').forEach(x=>x.classList.toggle('selected',x===b));$('#readingNumbers').classList.toggle('hidden',mode!=='number');$('#readingSeasons').classList.toggle('hidden',mode!=='season');$('#readingDetail').classList.add('hidden')}));
$('#saveReading').onclick=()=>state.currentReading&&addFavorite('reading:'+state.currentReading,state.currentReading);
function renderFavorites(){let el=$('#favoriteList');if(!state.favorites.length){el.textContent='아직 저장한 항목이 없어요.';el.className='card empty-state';return}el.className='card';el.innerHTML=state.favorites.map((f,i)=>`<div class="favorite-row" style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid #e4e9ef"><b>${escapeHtml(f.label)}</b><button class="text-btn" data-remove="${i}">삭제</button></div>`).join('');$$('[data-remove]').forEach(b=>b.onclick=()=>{state.favorites.splice(Number(b.dataset.remove),1);save();renderFavorites()})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#hymnSearch').addEventListener('input',()=>toast('찬송가 자료가 연결되면 검색할 수 있어요.'));
let wakeLock=null;$('#wakeBtn').onclick=async()=>{try{if(!('wakeLock'in navigator)){toast('이 브라우저는 화면 유지 기능을 지원하지 않아요.');return}if(wakeLock){await wakeLock.release();wakeLock=null;$('#wakeBtn').textContent='화면 유지';toast('화면 유지가 꺼졌어요.')}else{wakeLock=await navigator.wakeLock.request('screen');$('#wakeBtn').textContent='유지 중';toast('예배 중 화면 유지가 켜졌어요.')}}catch(e){toast('화면 유지 기능을 사용할 수 없어요.')}};
if('serviceWorker'in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
