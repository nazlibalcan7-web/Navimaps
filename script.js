let takipAktif = false;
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
