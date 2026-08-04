// ---- Configuración de la API ----
const API_KEY = "WZLHkV6aLcyT6hcU85Y2fbQ9kibjGSIO5MGzxuJN";
const URL_BASE = "https://api.nasa.gov/planetary/apod";


const inputFecha = document.getElementById("date-input");
const btnBuscar = document.getElementById("search-btn");
const statusMessage = document.getElementById("status-message");

const apodContainer = document.getElementById("apod-container");
const mediaBox = document.getElementById("media-box");
const titulo = document.getElementById("title");
const fecha = document.getElementById("date");
const explicacion = document.getElementById("explanation");



let apodActual = null;
const hoy = new Date().toISOString().split("T")[0];
inputFecha.max = hoy;
inputFecha.value = hoy;


btnBuscar.addEventListener("click", buscarImagenDelDia);

inputFecha.addEventListener("keyup", (evento) => {
    if (evento.key === "Enter") buscarImagenDelDia();
});

btnAddFav.addEventListener("click", guardarEnFavoritos);


async function buscarImagenDelDia() {
    const fechaSeleccionada = inputFecha.value;

    if (!fechaSeleccionada) {
        mostrarMensaje("Por favor selecciona una fecha.");
        return;
    }

    apodContainer.style.display = "none";
    mostrarMensaje("Cargando...");

    try {
        const url = `${URL_BASE}?api_key=${API_KEY}&date=${fechaSeleccionada}`;
        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error("No se encontraron datos para esa fecha.");
        }

        const datos = await respuesta.json();
        apodActual = datos; // la guardamos para el botón de favoritos
        mostrarResultado(datos);
        mostrarMensaje("");

    } catch (error) {
        mostrarMensaje("Ocurrió un error: " + error.message);
    }
}

function mostrarMensaje(texto) {
    statusMessage.textContent = texto;
}

function mostrarResultado(datos) {
    titulo.textContent = datos.title;
    fecha.textContent = "Fecha: " + datos.date;
    explicacion.textContent = datos.explanation;

    mediaBox.innerHTML = "";
    
    const img = document.createElement("img");
    img.src = datos.hdurl || datos.url;
    img.alt = datos.title;
    mediaBox.appendChild(img);

    apodContainer.style.display = "block";
}


