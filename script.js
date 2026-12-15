"use strict";
const STORAGE_KEY = "your-movie-tracker-movies-v1";
let movies = loadMovies();
let currentView = "all";
const grid = document.getElementById("movieGrid");
const form = document.getElementById("movieForm");
const dialog = document.getElementById("movieDialog");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const sortSelect = document.getElementById("sortSelect");

function loadMovies() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const postersByTitle = new Map(
          window.STARTER_MOVIES.map(movie => [movie.title.toLowerCase(), movie.poster])
        );
        const usedIds = new Set();
        let nextId = Date.now();

        return parsed.map(movie => {
          if (!movie.poster && postersByTitle.has(String(movie.title || "").toLowerCase())) {
            movie.poster = postersByTitle.get(String(movie.title).toLowerCase());
          }

          let id = Number(movie.id);
          if (!Number.isSafeInteger(id) || usedIds.has(id)) {
            id = nextId++;
          }
          usedIds.add(id);
          return { ...movie, id };
        });
      }
    }
  } catch (error) {
    console.warn("Saved collection unavailable", error);
  }

  return window.STARTER_MOVIES.map((movie, index) => ({
    ...movie,
    id: Date.now() + index
  }));
}
function saveMovies() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(movies)); }
  catch (error) { alert("Your browser could not save changes. You can still use the tracker for this session."); }
}
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function safeURL(value) {
  if (/^data:image\/(?:jpeg|png|webp|gif);base64,/i.test(String(value || ""))) return value;
  try {
    const url = new URL(value, window.location.href);
    return ["https:","http:","file:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
function dateLabel(value) {
  if(!value) return "Not entered";
  const date=new Date(value+"T00:00:00");
  return Number.isNaN(date.getTime()) ? "Not entered" : date.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
}
function render(list) {
  grid.innerHTML=list.map(movie=>{
    const poster=safeURL(movie.poster), link=safeURL(movie.link) || `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + " full movie")}`;
    return `<article class="movie-card"><div class="poster-wrap">
      ${poster?`<img class="poster" src="${escapeHTML(poster)}" alt="${escapeHTML(movie.title)} poster" loading="lazy">`:""}
      <div class="poster-placeholder" ${poster?"hidden":""}>${escapeHTML((movie.title||"M").charAt(0).toUpperCase())}</div>
      <span class="status ${movie.watched?"status-watched":"status-queue"}">${movie.watched?"WATCHED":"TO WATCH"}</span>
      <button type="button" class="heart ${movie.favorite?"on":""}" data-action="favorite" data-id="${movie.id}" aria-label="${movie.favorite?"Remove favorite":"Add favorite"}">${movie.favorite?"♥":"♡"}</button>
    </div><div class="movie-info"><div class="title-line"><h3 class="movie-title">${escapeHTML(movie.title)}</h3><span class="rating">${movie.rating===null||movie.rating===""?"—":`★ ${escapeHTML(movie.rating)}`}</span></div>
    <p class="movie-meta">${escapeHTML(movie.genre||"Genre not entered")} · ${escapeHTML(movie.year||"Year unknown")}<br>${escapeHTML(movie.runtime||"—")} min · Released ${escapeHTML(dateLabel(movie.date))}<br><b>Cast:</b> ${escapeHTML(movie.actors||"Not entered")}${movie.watchedDate?`<br>Watched ${escapeHTML(dateLabel(movie.watchedDate))}`:""}</p>
    ${movie.review?`<p class="movie-note">${escapeHTML(movie.review)}</p>`:""}
    <div class="card-actions"><button type="button" class="small-button watched-toggle ${movie.watched?"is-watched":""}" data-action="watched" data-id="${movie.id}" aria-pressed="${movie.watched}">${movie.watched?"✓ Watched · Move to To Watch":"＋ Mark as Watched"}</button><button type="button" class="small-button remove" data-action="remove" data-id="${movie.id}">Remove</button></div>
    ${`<div class="movie-link-copy"><label for="yt-${movie.id}">Movie link (copy &amp; paste)</label><div class="copy-row"><input id="yt-${movie.id}" type="text" readonly value="${escapeHTML(link)}" aria-label="YouTube link for ${escapeHTML(movie.title)}"><button type="button" class="small-button" data-action="copy-link" data-id="${movie.id}">Copy</button></div></div>`}</div></article>`;
  }).join("");
  grid.querySelectorAll(".poster").forEach(img=>{
    const original=img.src;
    const tried=new Set([original]);
    const candidates=[];
    // Try alternate TMDB image sizes before showing the title fallback.
    const match=original.match(/^https?:\/\/image\.tmdb\.org\/t\/p\/(w500|w342|original)\/(.+)$/);
    if(match){
      for(const size of ["original","w342","w500"]){
        const candidate=`https://image.tmdb.org/t/p/${size}/${match[2]}`;
        if(!tried.has(candidate)){candidates.push(candidate);tried.add(candidate);}
      }
    }
    let next=0;
    img.addEventListener("error",()=>{
      if(next<candidates.length){img.src=candidates[next++];return;}
      img.hidden=true;
      const fallback=img.nextElementSibling;
      if(fallback)fallback.hidden=false;
    });
  });
  const empty=list.length===0;
  grid.classList.toggle("hidden",empty);document.getElementById("emptyState").classList.toggle("hidden",!empty);
  document.getElementById("resultCount").textContent=`${list.length} ${list.length===1?"film":"films"}`;
}
function updateStats(){
  document.getElementById("totalCount").textContent=movies.length;
  document.getElementById("watchedCount").textContent=movies.filter(m=>m.watched).length;
  document.getElementById("queueCount").textContent=movies.filter(m=>!m.watched).length;
  document.getElementById("favoriteCount").textContent=movies.filter(m=>m.favorite).length;
}
function applyFilters(){
  const query=searchInput.value.trim().toLowerCase(), filter=filterSelect.value;
  let list=movies.filter(m=>{
    const haystack=[m.title,m.genre,m.year,m.actors].join(" ").toLowerCase();
    return haystack.includes(query) && (filter==="all" || (filter==="watched"&&m.watched) || (filter==="watchlist"&&!m.watched) || (filter==="favorites"&&m.favorite));
  });
  if(sortSelect.value==="title")list.sort((a,b)=>a.title.localeCompare(b.title));
  if(sortSelect.value==="rating")list.sort((a,b)=>(Number(b.rating)||0)-(Number(a.rating)||0));
  if(sortSelect.value==="year")list.sort((a,b)=>(Number(b.year)||0)-(Number(a.year)||0));
  render(list);
}
function setView(view){
  currentView=view;filterSelect.value=view;
  document.querySelectorAll(".nav").forEach(btn=>btn.classList.toggle("active",btn.dataset.view===view));
  document.getElementById("viewTitle").textContent=({all:"All films",watched:"Watched films",watchlist:"Films to watch",favorites:"Favorite films"})[view]||"All films";
  applyFilters();
}
function toggleWatched(id){
  const movie=movies.find(m=>m.id===Number(id));if(!movie)return;
  movie.watched=!movie.watched;
  movie.watchedDate=movie.watched?(movie.watchedDate||new Date().toISOString().slice(0,10)):"";
  saveMovies();updateStats();applyFilters();
}
function toggleFavorite(id){
  const movie=movies.find(m=>m.id===Number(id));if(!movie)return;
  movie.favorite=!movie.favorite;saveMovies();updateStats();applyFilters();
}
function addMovie(data){
  const title=data.get("title").trim(), ratingRaw=data.get("rating"), runtimeRaw=data.get("runtime");
  const rating=ratingRaw===""?null:Number(ratingRaw),runtime=runtimeRaw===""?null:Number(runtimeRaw);
  if(!title){alert("Please enter a movie title.");return;}
  if(rating!==null&&(!Number.isFinite(rating)||rating<0||rating>10)){alert("Rating must be between 0 and 10.");return;}
  if(runtime!==null&&(!Number.isFinite(runtime)||runtime<1)){alert("Runtime must be a positive number.");return;}
  const date=data.get("date"), yearRaw=data.get("year");
  movies.unshift({id:Date.now() + Math.floor(Math.random() * 1000),title,year:yearRaw?Number(yearRaw):(date?Number(date.slice(0,4)):null),date,genre:data.get("genre").trim(),rating,runtime,actors:data.get("actors").trim(),poster:safeURL(data.get("poster")),link:safeURL(data.get("link")),review:data.get("review").trim(),watched:data.get("watched")==="on",watchedDate:"",favorite:false});
  saveMovies();updateStats();form.reset();dialog.close();searchInput.value="";setView("all");
}
function setTheme(light){
  document.body.classList.toggle("light",light);
  document.getElementById("themeToggle").textContent=light?"☾ Dark mode":"☼ Light mode";
  try{localStorage.setItem(STORAGE_KEY+"-theme",light?"light":"dark");}catch{}
}
function initTheme(){
  let theme="dark";try{theme=localStorage.getItem(STORAGE_KEY+"-theme")||"dark";}catch{}
  setTheme(theme==="light");
}
grid.addEventListener("click",event=>{
  const btn = event.target.closest("button[data-action]");
  if (!btn || !grid.contains(btn)) return;
  const {action,id}=btn.dataset;
  if(action==="watched")toggleWatched(id);
  if(action==="favorite")toggleFavorite(id);
  if (action === "copy-link") {
    const movie = movies.find(m => m.id === Number(id));
    if (movie) {
      const url = safeURL(movie.link) ||
        `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + " full movie")}`;

      const showCopied = () => {
        btn.textContent = "Copied!";
        btn.classList.add("copy-success");
        window.setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("copy-success");
        }, 1400);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(showCopied).catch(() => fallbackCopy(url));
      } else {
        fallbackCopy(url);
      }

      function fallbackCopy(text) {
        const temporary = document.createElement("textarea");
        temporary.value = text;
        temporary.setAttribute("readonly", "");
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.appendChild(temporary);
        temporary.select();
        temporary.setSelectionRange(0, temporary.value.length);

        let copied = false;
        try {
          copied = document.execCommand("copy");
        } catch (error) {
          copied = false;
        }
        temporary.remove();

        if (copied) {
          showCopied();
        } else {
          const field = document.getElementById(`yt-${movie.id}`);
          if (field) {
            field.focus();
            field.select();
          }
          alert("The link is selected. Press Ctrl+C to copy it.");
        }
      }
    }
  }
  if(action==="remove"){
    const movie=movies.find(m=>m.id===Number(id));
    if(movie&&confirm(`Remove "${movie.title}" from your collection?`)){movies=movies.filter(m=>m.id!==Number(id));saveMovies();updateStats();applyFilters();}
  }
});
document.querySelectorAll(".nav").forEach(btn=>btn.addEventListener("click",()=>setView(btn.dataset.view)));
searchInput.addEventListener("input",applyFilters);
filterSelect.addEventListener("change",()=>setView(filterSelect.value));
sortSelect.addEventListener("change",applyFilters);
function openDialog(){dialog.showModal();}
document.getElementById("addOpen").addEventListener("click",openDialog);
document.getElementById("emptyAdd").addEventListener("click",openDialog);
document.getElementById("closeDialog").addEventListener("click",()=>dialog.close());
form.addEventListener("submit",event=>{event.preventDefault();addMovie(new FormData(form));});
document.getElementById("themeToggle").addEventListener("click",()=>setTheme(!document.body.classList.contains("light")));
initTheme();updateStats();setView(currentView);
