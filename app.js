/* ---------------------------------------------
   1️⃣  Dane przykładowe – kod → opis win
--------------------------------------------- */
const wineDB = {
    // Kod EAN‑13 / UPC‑12 : { nazwa, smak }
    "0123456789052": { name: "Chianti Classico", taste: "Wytrawne" },
    "9876543210005": { name: "Prosecco Brut", taste: "Słodkie" },
    "1234567890123": { name: "Barolo", taste: "Pół‑wytrawne" },
    // Dodaj kolejne rekordy wg potrzeb
};

/* ---------------------------------------------
   2️⃣  Inicjalizacja Quagga – start kamery i skanowania
--------------------------------------------- */
function initScanner() {
    const constraints = { video: { facingMode: "environment" } }; // tylna kamera

    navigator.mediaDevices.getUserMedia(constraints)
        .then(stream => {
            document.querySelector('#video').srcObject = stream;

            Quagga.init({
                inputStream: {
                    name: "Live",
                    type: "LiveStream",
                    target: document.querySelector('#video'),
                    constraints: { facingMode: "environment" }
                },
                decoder: { readers: ["ean_reader", "upc_reader"] } // obsługa EAN/UPC
            }, function(err) {
                if (err) { console.error(err); return; }
                Quagga.start();
            });

            Quagga.onDetected(processBarcode);
        })
        .catch(err => {
            alert("Nie udało się uzyskać dostępu do kamery: " + err);
        });
}

/* ---------------------------------------------
   3️⃣  Przetwarzanie wykrytego kodu
--------------------------------------------- */
function processBarcode(result) {
    const code = result.codeResult.code;
    console.log("Znaleziono:", code);

    // Zatrzymujemy skanowanie, żeby uniknąć powtarzających się wyników
    Quagga.stop();

    const wineInfo = wineDB[code];
    const display = document.querySelector('#result');

    if (wineInfo) {
        display.innerHTML =
            `<strong>${wineInfo.name}</strong><br>` +
            `Smak: <em>${wineInfo.taste}</em>`;
    } else {
        display.textContent = "Nieznany kod. Spróbuj innego wina.";
    }

    // Po 5 sek – wracamy do skanowania
    setTimeout(() => {
        display.innerHTML = "";
        Quagga.start();
    }, 5000);
}

/* ---------------------------------------------
   4️⃣  Uruchomienie po załadowaniu strony
--------------------------------------------- */
window.addEventListener('load', initScanner);
