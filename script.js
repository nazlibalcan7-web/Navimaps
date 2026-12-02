const places = [
  { id:"entrance", name:"Ana giriş", floor:0, icon:"⌂", category:"Giriş", x:50, y:24 },
  { id:"canteen", name:"Kantin", floor:0, icon:"☕", category:"Sosyal alan", x:24, y:62 },
  { id:"library", name:"Kütüphane", floor:0, icon:"▤", category:"Çalışma alanı", x:50, y:62 },
  { id:"gym", name:"Spor salonu", floor:0, icon:"⚽", category:"Spor", x:76, y:62 },
  { id:"lab", name:"Fen laboratuvarı", floor:1, icon:"⚗", category:"Derslik", x:24, y:72 },
  { id:"class9a", name:"9-A sınıfı", floor:1, icon:"▣", category:"Sınıf", x:50, y:72 },
  { id:"class9b", name:"9-B sınıfı", floor:1, icon:"▣", category:"Sınıf", x:76, y:72 },
  { id:"staff", name:"Öğretmenler odası", floor:1, icon:"♙", category:"Personel", x:24, y:43 },
  { id:"stairs", name:"Merdiven", floor:0, icon:"⇧", category:"Geçiş", x:76, y:43 },
  { id:"computer", name:"Bilgisayar sınıfı", floor:2, icon:"▤", category:"Derslik", x:50, y:72 },
  { id:"music", name:"Müzik sınıfı", floor:2, icon:"♫", category:"Derslik", x:24, y:72 },
  { id:"principal", name:"Müdür odası", floor:2, icon:"♙", category:"Yönetim", x:76, y:43 }
];

const input = document.getElementById("destinationInput");
const suggestions = document.getElementById("suggestions");
const quickList = document.getElementById("quickList");
const routeCard = document.getElementById("routeCard");
const routePath = document.getElementById("routePath");
const routeShadow = document.getElementById("routeShadow");
const destinationMarker = document.getElementById("destinationMarker");
const youMarker = document.getElementById("youMarker");
let currentFloor = 0;
let currentStart = places[0];
let currentDestination = null;
let zoom = 1;

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

function renderQuickList() {
  quickList.innerHTML = "";
  places.filter(p => p.floor === currentFloor).slice(0,5).forEach(place => {
    const button = document.createElement("button");
    button.className = "quick-item";
    button.innerHTML = `<span class="quick-icon">${place.icon}</span><span class="quick-copy"><strong>${place.name}</strong><small>${place.category}</small></span><span class="quick-arrow">›</span>`;
    button.addEventListener("click", () => selectPlace(place));
    quickList.appendChild(button);
  });
}

function setFloor(floor) {
  currentFloor = Number(floor);
  document.querySelectorAll(".floor-button").forEach(btn => btn.classList.toggle("active", Number(btn.dataset.floor) === currentFloor));
  renderQuickList();
  document.querySelectorAll(".room").forEach(room => room.style.opacity = currentFloor === 0 ? "1" : ".38");
  if (currentDestination && currentDestination.floor === currentFloor) {
    placeMarker(destinationMarker, currentDestination);
  } else {
    destinationMarker.classList.add("hidden");
  }
}

function placeMarker(marker, place) {
  marker.style.left = `${place.x}%`;
  marker.style.top = `${place.y}%`;
}

function showSuggestions(query) {
  const q = query.trim().toLocaleLowerCase("tr");
  if (!q) { suggestions.classList.add("hidden"); return; }
  const matches = places.filter(p => p.name.toLocaleLowerCase("tr").includes(q));
  suggestions.innerHTML = "";
  matches.forEach(place => {
    const button = document.createElement("button");
    button.className = "suggestion";
    button.innerHTML = `<span>${place.icon} &nbsp; ${place.name}</span><small>${place.floor}. kat</small>`;
    button.addEventListener("click", () => selectPlace(place));
    suggestions.appendChild(button);
  });
  if (!matches.length) {
    const empty = document.createElement("div");
    empty.className = "suggestion";
    empty.textContent = "Bu isimde bir yer bulunamadı.";
    suggestions.appendChild(empty);
  }
  suggestions.classList.remove("hidden");
}

function selectPlace(place) {
  if (place.id === currentStart.id) { toast("Başlangıç ve hedef aynı yer olamaz."); return; }
  currentDestination = place;
  input.value = place.name;
  suggestions.classList.add("hidden");
  document.getElementById("clearSearch").style.display = "block";
  setFloor(place.floor);
  placeMarker(destinationMarker, place);
  destinationMarker.classList.remove("hidden");
  document.getElementById("destinationMarkerLabel").textContent = place.name;
  drawRoute(place);
  document.getElementById("routeDestination").textContent = place.name;
  const distance = Math.max(18, Math.round(Math.abs(place.x-currentStart.x)*1.3 + Math.abs(place.y-currentStart.y)*1.1 + (place.floor-currentStart.floor)*28));
  document.getElementById("routeDistance").textContent = `${distance} m`;
  document.getElementById("routeTime").textContent = `${Math.max(1,Math.ceil(distance/65))} dk`;
  const steps = [
    `Başlangıç: ${currentStart.name} noktasından yola çık.`,
    place.floor !== currentStart.floor ? `${place.floor}. kata ulaşmak için merdivenleri kullan.` : "Koridor boyunca hedefe doğru ilerle.",
    `${place.name} noktasına ulaştın.`
  ];
  document.getElementById("directions").innerHTML = steps.map(s => `<li>${s}</li>`).join("");
  routeCard.classList.remove("hidden");
  toast(`${place.name} için örnek rota oluşturuldu.`);
}

function drawRoute(place) {
  const x1 = currentStart.x * 10, y1 = currentStart.y * 7;
  const x2 = place.x * 10, y2 = place.y * 7;
  const midX = (x1+x2)/2;
  const d = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
  routePath.setAttribute("d", d);
  routeShadow.setAttribute("d", d);
}

input.addEventListener("input", () => {
  showSuggestions(input.value);
  document.getElementById("clearSearch").style.display = input.value ? "block" : "none";
});
document.getElementById("clearSearch").addEventListener("click", () => {
  input.value = ""; suggestions.classList.add("hidden");
  document.getElementById("clearSearch").style.display = "none";
  input.focus();
});
document.querySelectorAll(".floor-button").forEach(btn => btn.addEventListener("click", () => setFloor(btn.dataset.floor)));
document.getElementById("closeRoute").addEventListener("click", clearRoute);
document.getElementById("finishRoute").addEventListener("click", () => { clearRoute(); toast("Rota tamamlandı."); });
function clearRoute() {
  currentDestination = null;
  routeCard.classList.add("hidden");
  destinationMarker.classList.add("hidden");
  routePath.setAttribute("d", ""); routeShadow.setAttribute("d", "");
  input.value = ""; document.getElementById("clearSearch").style.display = "none";
}
document.getElementById("changeStart").addEventListener("click", () => {
  const options = places.map((p,i) => `${i+1}. ${p.name}`).join("\n");
  const answer = prompt(`Başlangıç noktasının numarasını yaz:\n${options}`, "1");
  const selected = places[Number(answer)-1];
  if (selected) {
    currentStart = selected;
    document.getElementById("startLabel").textContent = selected.name;
    placeMarker(youMarker, selected);
    if (currentDestination) selectPlace(currentDestination);
    toast(`Başlangıç noktası: ${selected.name}`);
  }
});
document.getElementById("locateButton").addEventListener("click", () => {
  toast("Demo sürümünde konum, başlangıç noktası seçilerek belirlenir.");
  placeMarker(youMarker, currentStart);
});
document.getElementById("resetMap").addEventListener("click", () => {
  zoom = 1; document.getElementById("mapCanvas").style.transform = "scale(1)";
  clearRoute(); setFloor(0); toast("Harita görünümü sıfırlandı.");
});
document.getElementById("zoomIn").addEventListener("click", () => {
  zoom = Math.min(1.35, zoom + .1); document.getElementById("mapCanvas").style.transform = `scale(${zoom})`;
});
document.getElementById("zoomOut").addEventListener("click", () => {
  zoom = Math.max(.85, zoom - .1); document.getElementById("mapCanvas").style.transform = `scale(${zoom})`;
});
document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.addEventListener("click", e => {
  if (!e.target.closest(".search-panel")) suggestions.classList.add("hidden");
});
placeMarker(youMarker, currentStart);
renderQuickList();let takipAktif = false;
let mevcutX = 100; // Başlangıç noktası X
let mevcutY = 200; // Başlangıç noktası Y
let yonAcisi = 0;
const adimPiksel = 7; // Harita ölçeğine göre 1 adım uzunluğu
let sonAdim = 0;

// "Konumum" butonuna tıklandığında sensör izni iste ve takibi başlat
async function sensorTakibiniBaslat() {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        try {
            const izin = await DeviceMotionEvent.requestPermission();
            if (izin === 'granted') {
                takipAktif = true;
                dinleyicileriEkle();
            } else {
                alert("Adım takibi için sensör izni vermelisiniz.");
            }
        } catch (hata) {
            console.error(hata);
        }
    } else {
        // Android ve diğer tarayıcılar için doğrudan başlat
        takipAktif = true;
        dinleyicileriEkle();
    }
}

function dinleyicileriEkle() {
    window.addEventListener('deviceorientation', (e) => {
        if (!takipAktif || e.alpha === null) return;
        yonAcisi = (e.alpha * Math.PI) / 180;
        const ikon = document.getElementById('sen-ikonu'); // Kendi ikon ID'nizi yazın
        if (ikon) ikon.style.transform = `rotate(${-e.alpha}deg)`;
    });

    window.addEventListener('devicemotion', (e) => {
        if (!takipAktif || !e.accelerationIncludingGravity) return;
        const ivme = e.accelerationIncludingGravity;
        const toplam = Math.sqrt(ivme.x ** 2 + ivme.y ** 2 + ivme.z ** 2);
        const simdi = Date.now();

        if (toplam > 13.5 && (simdi - sonAdim) > 400) {
            sonAdim = simdi;
            mevcutX += Math.sin(yonAcisi) * adimPiksel;
            mevcutY -= Math.cos(yonAcisi) * adimPiksel;

            const ikon = document.getElementById('sen-ikonu');
            if (ikon) {
                ikon.style.left = `${mevcutX}px`;
                ikon.style.top = `${mevcutY}px`;
            }
        }
    });
}
