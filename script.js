// ---- Configuración de la API ----
const API_KEY = 'WZLHkV6aLcyT6hcU85Y2fbQ9kibjGSIO5MGzxuJN';
const URL_BASE = 'https://api.nasa.gov/planetary/apod';
const inputFecha = document.getElementById('date-input');
const btnBuscar = document.getElementById('search-btn');
const statusMessage = document.getElementById('status-message');
const apodContainer = document.getElementById('apod-container');
const mediaBox = document.getElementById('media-box');
const titulo = document.getElementById('title');
const fecha = document.getElementById('date');
const explicacion = document.getElementById('explanation');
const dateInput = document.getElementById('date-input');
const searchBtn = document.getElementById('search-btn');
const today = new Date().toISOString().split('T')[0];
const favGrid = document.getElementById('fav-grid');
const addFavBtn = document.getElementById('add-fav-btn');

// dateInput.max = today;

searchBtn.addEventListener('click', () => {
	const selectedDate = dateInput.value;

	statusMessage.textContent = '';

	if (!selectedDate) {
		statusMessage.textContent = 'Por favor, selecciona una fecha.';
		statusMessage.style.color = 'red';
		return;
	}

	if (selectedDate > today) {
		statusMessage.textContent =
			'La fecha seleccionada no está disponible aún.';
		statusMessage.style.color = 'red';
		return;
	}

	fetchApodByDate(selectedDate);
});

async function fetchApodByDate(date) {
	statusMessage.textContent = 'Buscando imagen...';
	statusMessage.style.color = 'blue';

	const url = `${URL_BASE}?api_key=${API_KEY}&date=${fechaSeleccionada}&thumbs=true`;

	try {
		const response = await fetch(url);

		if (!response.ok) {
			throw new Error(
				'No se pudo obtener la información para esta fecha.',
			);
		}

		const data = await response.json();

		statusMessage.textContent = '';

		console.log('Datos de la APOD:', data);
	} catch (error) {
		console.error('Error:', error);
		statusMessage.textContent =
			'Hubo un error al cargar la APOD de esta fecha.';
		statusMessage.style.color = 'red';
	}
}

let apodActual = null;
const hoy = new Date().toISOString().split('T')[0];
inputFecha.max = hoy;
inputFecha.value = hoy;

btnBuscar.addEventListener('click', buscarImagenDelDia);

inputFecha.addEventListener('keyup', (evento) => {
	if (evento.key === 'Enter') buscarImagenDelDia();
});

async function buscarImagenDelDia() {
	const fechaSeleccionada = inputFecha.value;

	if (!fechaSeleccionada) {
		mostrarMensaje('Por favor selecciona una fecha.');
		return;
	}

	apodContainer.style.display = 'none';
	mostrarMensaje('Cargando...');

	try {
		const url = `${URL_BASE}?api_key=${API_KEY}&date=${fechaSeleccionada}`;
		const respuesta = await fetch(url);

		if (!respuesta.ok) {
			throw new Error('No se encontraron datos para esa fecha.');
		}

		const datos = await respuesta.json();
		apodActual = datos; // la guardamos para el botón de favoritos
		mostrarResultado(datos);
		mostrarMensaje('');
	} catch (error) {
		mostrarMensaje('Ocurrió un error: ' + error.message);
	}
}

function mostrarMensaje(texto) {
	statusMessage.textContent = texto;
}

function mostrarResultado(datos) {
	titulo.textContent = datos.title;
	fecha.textContent = 'Fecha: ' + datos.date;
	explicacion.textContent = datos.explanation;

	mediaBox.innerHTML = '';

	if (datos.media_type === 'image') {
		const img = document.createElement('img');
		img.src = datos.hdurl || datos.url;
		img.alt = datos.title;
		mediaBox.appendChild(img);
	} else if (datos.media_type === 'video') {
		const iframe = document.createElement('iframe');
		iframe.src = datos.url;
		iframe.setAttribute('frameborder', '0');
		iframe.setAttribute('allowfullscreen', 'true');
		mediaBox.appendChild(iframe);
	}

	apodContainer.style.display = 'block';
}
// --- FAVORITOS ---

favGrid.addEventListener('click', function (evento) {
	const btnEliminar = evento.target.closest('.btn-remove');
	if (btnEliminar) {
		const fechaParaEliminar = btnEliminar.dataset.date;
		eliminarFavorito(fechaParaEliminar);
	}
});

function obtenerFavoritos() {
	const favs = localStorage.getItem('apod_favorites');
	return favs ? JSON.parse(favs) : [];
}

function guardarFavoritosStorage(favoritos) {
	localStorage.setItem('apod_favorites', JSON.stringify(favoritos));
}

function guardarEnFavoritos() {
	if (!apodActual) return;

	const favoritos = obtenerFavoritos();
	const yaExiste = favoritos.some(function (item) {
		return item.date === apodActual.date;
	});

	if (yaExiste) {
		alert('Esta imagen ya está en tus favoritos.');
		return;
	}

	const nuevoFavorito = {
		date: apodActual.date,
		title: apodActual.title,
		url:
			apodActual.media_type === 'image'
				? apodActual.hdurl || apodActual.url
				: apodActual.thumbnail_url || apodActual.url,
		media_type: apodActual.media_type,
	};

	favoritos.push(nuevoFavorito);
	guardarFavoritosStorage(favoritos);
	renderizarFavoritos();
}

function eliminarFavorito(fechaParaEliminar) {
	const favoritosFiltrados = obtenerFavoritos().filter(function (item) {
		return item.date !== fechaParaEliminar;
	});

	guardarFavoritosStorage(favoritosFiltrados);
	renderizarFavoritos();
}

function renderizarFavoritos() {
	const favoritos = obtenerFavoritos();
	favGrid.innerHTML = '';

	if (favoritos.length === 0) {
		const mensajeVacio = document.createElement('p');
		mensajeVacio.className = 'empty-msg';
		mensajeVacio.textContent = 'No tienes favoritos guardados.';
		favGrid.appendChild(mensajeVacio);
		return;
	}

	const fragmento = document.createDocumentFragment();

	favoritos.forEach(function (fav) {
		const itemDiv = document.createElement('div');
		itemDiv.className = 'fav-item';

		const imgSrc = fav.url;

		itemDiv.innerHTML = `
            <img src="${imgSrc}" alt="${fav.title}">
            <p class="fav-date">${fav.date}</p>
            <h4 title="${fav.title}">${fav.title}</h4>
            <button class="btn-remove" data-date="${fav.date}">Eliminar</button>
        `;

		fragmento.appendChild(itemDiv);
	});

	favGrid.appendChild(fragmento);
}

addFavBtn.addEventListener('click', guardarEnFavoritos);
renderizarFavoritos();
buscarImagenDelDia();
