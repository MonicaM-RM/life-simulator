// ==========================================
// LIFE SIMULATOR - Juego de Simulación de Vida
// ==========================================

// Fix altura en móviles Android
function setVH() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
setVH();
window.addEventListener('resize', setVH);
window.addEventListener('orientationchange', () => {
    setTimeout(setVH, 100);
});

// Estado del juego
let gameState = {
    player: {
        name: "",
        avatar: "👨",
        money: 500,
        debt: 0,
        debtInterest: 0,
        monthlyPayment: 0,
        hunger: 100,
        happiness: 100,
        energy: 100,
        day: 1,
        totalEarned: 0,
        workedToday: false
    },
    job: null,
    home: null,
    car: null,
    furniture: [],
    clothing: [],
    food: [],
    gymMembership: false,
    gymDaysLeft: 0
};

// Datos del juego
const JOBS = [
    { id: "repartidor", name: "🛵 Repartidor", salary: 800, requirements: null, description: "Reparte paquetes por la ciudad" },
    { id: "cajero", name: "🏪 Cajero/a", salary: 900, requirements: null, description: "Atiende en un supermercado" },
    { id: "limpiador", name: "🧹 Personal de limpieza", salary: 850, requirements: null, description: "Mantén los edificios limpios" },
    { id: "camarero", name: "🍽️ Camarero/a", salary: 950, requirements: null, description: "Sirve en restaurantes" },
    { id: "cartero", name: "📮 Cartero/a", salary: 1100, requirements: { clothing: "uniforme_basico" }, description: "Entrega el correo" },
    { id: "cocinero", name: "👨‍🍳 Cocinero/a", salary: 1300, requirements: { clothing: "uniforme_cocina" }, description: "Prepara deliciosos platos" },
    { id: "recepcionista", name: "🏨 Recepcionista", salary: 1200, requirements: { clothing: "traje_formal" }, description: "Atiende en hoteles y oficinas" },
    { id: "mecanico", name: "🔧 Mecánico/a", salary: 1400, requirements: { car: true }, description: "Repara vehículos" },
    { id: "electricista", name: "⚡ Electricista", salary: 1500, requirements: { home: "piso" }, description: "Instalaciones eléctricas" },
    { id: "profesor", name: "📚 Profesor/a", salary: 1800, requirements: { clothing: "traje_formal", home: "piso" }, description: "Enseña en colegios" },
    { id: "enfermero", name: "🏥 Enfermero/a", salary: 2000, requirements: { clothing: "uniforme_medico" }, description: "Cuida a los pacientes" },
    { id: "policia", name: "👮 Policía", salary: 2200, requirements: { clothing: "uniforme_policia", car: true }, description: "Protege a los ciudadanos" },
    { id: "bombero", name: "🚒 Bombero/a", salary: 2300, requirements: { clothing: "uniforme_bombero" }, description: "Apaga incendios y rescata" },
    { id: "programador", name: "💻 Programador/a", salary: 2800, requirements: { home: "piso", furniture: "escritorio" }, description: "Desarrolla software" },
    { id: "arquitecto", name: "📐 Arquitecto/a", salary: 3200, requirements: { home: "atico", furniture: "escritorio" }, description: "Diseña edificios" },
    { id: "abogado", name: "⚖️ Abogado/a", salary: 3500, requirements: { clothing: "traje_lujo", home: "atico" }, description: "Defiende casos legales" },
    { id: "medico", name: "👨‍⚕️ Médico/a", salary: 4500, requirements: { clothing: "uniforme_medico", home: "atico", car: true }, description: "Salva vidas" },
    { id: "empresario", name: "🏢 Empresario/a", salary: 6000, requirements: { home: "chalet", car: "coche_lujo", clothing: "traje_lujo" }, description: "Dirige tu propia empresa" }
];

const HOMES = [
    { id: "albergue", name: "🏚️ Albergue", price: 0, rent: 0, description: "Gratis pero sin comodidades", happiness: 0 },
    { id: "habitacion", name: "🚪 Habitación compartida", price: 0, rent: 200, description: "Una cama en un piso compartido", happiness: 5 },
    { id: "estudio", name: "🏠 Estudio", price: 30000, rent: 400, description: "Pequeño pero tuyo", happiness: 10 },
    { id: "piso", name: "🏢 Piso", price: 80000, rent: 700, description: "Un apartamento cómodo", happiness: 20 },
    { id: "piso_grande", name: "🏢 Piso grande", price: 150000, rent: 1000, description: "Amplio con varias habitaciones", happiness: 30 },
    { id: "atico", name: "🌆 Ático", price: 300000, rent: 1800, description: "Vistas espectaculares", happiness: 45 },
    { id: "adosado", name: "🏘️ Adosado", price: 250000, rent: 1400, description: "Casa con jardín pequeño", happiness: 40 },
    { id: "chalet", name: "🏡 Chalet", price: 500000, rent: 2500, description: "Lujo y espacio", happiness: 60 },
    { id: "mansion", name: "🏰 Mansión", price: 1500000, rent: 5000, description: "Vive como un rey", happiness: 100 }
];

const FOOD = [
    { id: "pan", name: "🍞 Pan", price: 1, hunger: 5, description: "Lo básico" },
    { id: "leche", name: "🥛 Leche", price: 2, hunger: 8, description: "Calcio para los huesos" },
    { id: "huevos", name: "🥚 Huevos (docena)", price: 3, hunger: 15, description: "Proteína pura" },
    { id: "fruta", name: "🍎 Fruta variada", price: 5, hunger: 12, description: "Vitaminas" },
    { id: "verduras", name: "🥬 Verduras", price: 6, hunger: 10, description: "Muy saludable" },
    { id: "pollo", name: "🍗 Pollo", price: 8, hunger: 25, description: "Carne blanca" },
    { id: "carne", name: "🥩 Carne de ternera", price: 15, hunger: 35, description: "Proteína de calidad" },
    { id: "pescado", name: "🐟 Pescado fresco", price: 12, hunger: 30, description: "Omega-3" },
    { id: "pasta", name: "🍝 Pasta", price: 4, hunger: 20, description: "Carbohidratos" },
    { id: "arroz", name: "🍚 Arroz", price: 3, hunger: 18, description: "Básico en la cocina" },
    { id: "pizza_congelada", name: "🍕 Pizza congelada", price: 6, hunger: 25, description: "Rápida y fácil" },
    { id: "snacks", name: "🍿 Snacks", price: 4, hunger: 10, description: "Para picar" },
    { id: "bebidas", name: "🥤 Bebidas", price: 5, hunger: 5, description: "Refrescos variados" },
    { id: "cafe", name: "☕ Café", price: 8, hunger: 3, description: "Energía instantánea" }
];

const RESTAURANT_FOOD = [
    { id: "menu_dia", name: "🍽️ Menú del día", price: 12, hunger: 50, happiness: 10, description: "Primero, segundo y postre" },
    { id: "hamburguesa", name: "🍔 Hamburguesa completa", price: 10, hunger: 40, happiness: 8, description: "Con patatas" },
    { id: "sushi", name: "🍣 Sushi variado", price: 25, hunger: 35, happiness: 15, description: "Cocina japonesa" },
    { id: "paella", name: "🥘 Paella", price: 18, hunger: 55, happiness: 12, description: "Tradicional española" },
    { id: "pizza_restaurante", name: "🍕 Pizza artesanal", price: 15, hunger: 45, happiness: 10, description: "Recién horneada" },
    { id: "cena_lujo", name: "🥂 Cena de lujo", price: 80, hunger: 60, happiness: 30, description: "Experiencia gourmet" }
];

const FURNITURE = [
    { id: "cama_basica", name: "🛏️ Cama básica", price: 200, happiness: 5, description: "Para dormir" },
    { id: "cama_doble", name: "🛏️ Cama doble", price: 500, happiness: 10, description: "Más cómoda" },
    { id: "sofa", name: "🛋️ Sofá", price: 400, happiness: 8, description: "Para relajarse" },
    { id: "sofa_grande", name: "🛋️ Sofá grande", price: 800, happiness: 15, description: "Muy cómodo" },
    { id: "mesa_comedor", name: "🪑 Mesa de comedor", price: 300, happiness: 5, description: "Para comer" },
    { id: "escritorio", name: "🖥️ Escritorio", price: 250, happiness: 5, description: "Para trabajar" },
    { id: "tv", name: "📺 Televisión", price: 400, happiness: 12, description: "Entretenimiento" },
    { id: "tv_grande", name: "📺 TV 55 pulgadas", price: 800, happiness: 20, description: "Cine en casa" },
    { id: "nevera", name: "🧊 Nevera", price: 500, happiness: 5, description: "Conserva la comida" },
    { id: "lavadora", name: "🧺 Lavadora", price: 400, happiness: 5, description: "Ropa limpia" },
    { id: "microondas", name: "📦 Microondas", price: 100, happiness: 3, description: "Calentar rápido" },
    { id: "horno", name: "🔥 Horno", price: 350, happiness: 8, description: "Cocinar mejor" },
    { id: "consola", name: "🎮 Consola de videojuegos", price: 500, happiness: 15, description: "Diversión" },
    { id: "ordenador", name: "💻 Ordenador", price: 1000, happiness: 18, description: "Trabajo y ocio" },
    { id: "jacuzzi", name: "🛁 Jacuzzi", price: 3000, happiness: 30, description: "Relax total" },
    { id: "gimnasio_casa", name: "🏋️ Gimnasio en casa", price: 2000, happiness: 20, description: "Entrena sin salir" }
];

const CLOTHING = [
    { id: "ropa_basica", name: "👕 Ropa básica", price: 30, description: "Camiseta y pantalón" },
    { id: "ropa_casual", name: "👔 Ropa casual", price: 80, description: "Para el día a día" },
    { id: "uniforme_basico", name: "🦺 Uniforme básico", price: 50, description: "Para trabajos básicos" },
    { id: "uniforme_cocina", name: "👨‍🍳 Uniforme de cocina", price: 100, description: "Delantal y gorro" },
    { id: "traje_formal", name: "🤵 Traje formal", price: 300, description: "Para trabajos de oficina" },
    { id: "uniforme_medico", name: "🥼 Uniforme médico", price: 150, description: "Bata blanca" },
    { id: "uniforme_policia", name: "👮 Uniforme de policía", price: 200, description: "Azul y distintivo" },
    { id: "uniforme_bombero", name: "🧑‍🚒 Uniforme de bombero", price: 250, description: "Resistente al fuego" },
    { id: "ropa_deportiva", name: "🏃 Ropa deportiva", price: 100, description: "Para hacer ejercicio" },
    { id: "traje_lujo", name: "🎩 Traje de lujo", price: 1000, description: "Elegancia máxima" },
    { id: "ropa_invierno", name: "🧥 Ropa de invierno", price: 200, description: "Para el frío" },
    { id: "ropa_marca", name: "✨ Ropa de marca", price: 500, description: "Prestigio" }
];

const CARS = [
    { id: "bicicleta", name: "🚲 Bicicleta", price: 200, happiness: 5, description: "Ecológica y saludable" },
    { id: "moto", name: "🏍️ Moto", price: 3000, happiness: 15, description: "Rápida y económica" },
    { id: "coche_usado", name: "🚗 Coche usado", price: 5000, happiness: 20, description: "Funciona bien" },
    { id: "coche", name: "🚙 Coche nuevo", price: 20000, happiness: 30, description: "Garantía incluida" },
    { id: "coche_familiar", name: "🚐 Coche familiar", price: 35000, happiness: 35, description: "Espacioso" },
    { id: "coche_deportivo", name: "🏎️ Coche deportivo", price: 80000, happiness: 50, description: "Velocidad pura" },
    { id: "coche_lujo", name: "🚘 Coche de lujo", price: 150000, happiness: 70, description: "El mejor" },
    { id: "superdeportivo", name: "🏁 Superdeportivo", price: 500000, happiness: 100, description: "Exclusivo" }
];

// Inicialización del juego
document.addEventListener('DOMContentLoaded', () => {
    initializeGame();
});

function initializeGame() {
    // Selección de avatar
    document.querySelectorAll('.avatar-option').forEach(avatar => {
        avatar.addEventListener('click', () => {
            document.querySelectorAll('.avatar-option').forEach(a => a.classList.remove('selected'));
            avatar.classList.add('selected');
            gameState.player.avatar = avatar.dataset.avatar;
        });
    });

    // Botón de inicio
    document.getElementById('start-game-btn').addEventListener('click', startGame);

    // Navegación por ubicaciones
    document.querySelectorAll('.location').forEach(loc => {
        loc.addEventListener('click', () => navigateTo(loc.dataset.location));
    });

    // Botones de volver
    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => showView(btn.dataset.back));
    });

    // Acciones de casa
    document.getElementById('sleep-btn').addEventListener('click', sleep);
    document.getElementById('cook-btn').addEventListener('click', cook);
    document.getElementById('relax-btn').addEventListener('click', relax);

    // Trabajo
    document.getElementById('work-btn').addEventListener('click', work);

    // Banco
    document.querySelectorAll('.loan-btn').forEach(btn => {
        btn.addEventListener('click', () => takeLoan(parseInt(btn.dataset.amount)));
    });
    document.getElementById('pay-debt-btn').addEventListener('click', payDebt);

    // Gimnasio
    document.getElementById('gym-join-btn').addEventListener('click', joinGym);
    document.getElementById('gym-workout-btn').addEventListener('click', workout);

    // Parque
    document.getElementById('walk-btn').addEventListener('click', walk);
    document.getElementById('bench-btn').addEventListener('click', sitOnBench);

    // Notificaciones
    document.getElementById('close-notification').addEventListener('click', closeNotification);

    // Reiniciar
    document.getElementById('restart-btn').addEventListener('click', () => location.reload());
}

function startGame() {
    const name = document.getElementById('player-name').value.trim();
    if (!name) {
        showNotification("Por favor, introduce tu nombre");
        return;
    }

    gameState.player.name = name;
    gameState.home = HOMES[0]; // Albergue por defecto

    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');

    updateUI();
    renderShops();

    showNotification(`¡Bienvenido/a ${name}! ${gameState.player.avatar}\n\nComienzas tu nueva vida con 500€.\nBusca un trabajo y una casa para empezar.`);
}

function showView(viewId) {
    document.querySelectorAll('.game-view').forEach(view => view.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
}

function navigateTo(location) {
    switch(location) {
        case 'home':
            showView('home-view');
            updateHomeView();
            break;
        case 'work':
            showView('work-view');
            updateWorkView();
            break;
        case 'job-center':
            showView('job-center-view');
            renderJobs();
            break;
        case 'real-estate':
            showView('real-estate-view');
            renderProperties();
            break;
        case 'supermarket':
            showView('supermarket-view');
            break;
        case 'furniture-store':
            showView('furniture-store-view');
            break;
        case 'clothing-store':
            showView('clothing-store-view');
            break;
        case 'car-dealer':
            showView('car-dealer-view');
            break;
        case 'bank':
            showView('bank-view');
            updateBankView();
            break;
        case 'restaurant':
            showView('restaurant-view');
            break;
        case 'gym':
            showView('gym-view');
            updateGymView();
            break;
        case 'park':
            showView('park-view');
            break;
    }
}

function updateUI() {
    document.getElementById('money').textContent = formatNumber(gameState.player.money);
    document.getElementById('debt').textContent = formatNumber(gameState.player.debt);
    document.getElementById('hunger').textContent = Math.round(gameState.player.hunger);
    document.getElementById('happiness').textContent = Math.round(gameState.player.happiness);
    document.getElementById('energy').textContent = Math.round(gameState.player.energy);
    document.getElementById('day').textContent = gameState.player.day;

    updateInventory();
    checkGameOver();
}

function formatNumber(num) {
    return num.toLocaleString('es-ES');
}

function updateInventory() {
    // Comida
    const foodInv = document.getElementById('food-inventory');
    if (gameState.food.length === 0) {
        foodInv.innerHTML = '<p style="color: #888; font-size: 0.9rem;">Sin comida</p>';
    } else {
        const foodCounts = {};
        gameState.food.forEach(f => {
            foodCounts[f.id] = (foodCounts[f.id] || 0) + 1;
        });
        foodInv.innerHTML = Object.keys(foodCounts).map(id => {
            const item = gameState.food.find(f => f.id === id);
            return `<div class="inventory-item">
                <span>${item.name} x${foodCounts[id]}</span>
                <button onclick="eatFood('${id}')">Comer</button>
            </div>`;
        }).join('');
    }

    // Ropa
    const clothingInv = document.getElementById('clothing-inventory');
    if (gameState.clothing.length === 0) {
        clothingInv.innerHTML = '<p style="color: #888; font-size: 0.9rem;">Sin ropa</p>';
    } else {
        clothingInv.innerHTML = gameState.clothing.map(c => 
            `<div class="inventory-item"><span>${c.name}</span></div>`
        ).join('');
    }

    // Vehículo
    const carInv = document.getElementById('car-inventory');
    if (!gameState.car) {
        carInv.innerHTML = '<p style="color: #888; font-size: 0.9rem;">Sin vehículo</p>';
    } else {
        carInv.innerHTML = `<div class="inventory-item"><span>${gameState.car.name}</span></div>`;
    }
}

function renderShops() {
    // Supermercado
    document.getElementById('food-items').innerHTML = FOOD.map(item => `
        <div class="shop-item">
            <h4>${item.name}</h4>
            <p>${item.description}</p>
            <p>🍔 +${item.hunger} hambre</p>
            <p class="price">${item.price}€</p>
            <button onclick="buyFood('${item.id}')">Comprar</button>
        </div>
    `).join('');

    // Restaurante
    document.getElementById('restaurant-items').innerHTML = RESTAURANT_FOOD.map(item => `
        <div class="shop-item">
            <h4>${item.name}</h4>
            <p>${item.description}</p>
            <p>🍔 +${item.hunger} hambre | 😊 +${item.happiness} felicidad</p>
            <p class="price">${item.price}€</p>
            <button onclick="eatAtRestaurant('${item.id}')">Comer aquí</button>
        </div>
    `).join('');

    // Muebles
    renderFurniture();

    // Ropa
    renderClothing();

    // Coches
    renderCars();
}

function renderFurniture() {
    document.getElementById('furniture-items').innerHTML = FURNITURE.map(item => {
        const owned = gameState.furniture.some(f => f.id === item.id);
        return `
            <div class="shop-item ${owned ? 'owned' : ''}">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <p>😊 +${item.happiness} felicidad</p>
                <p class="price">${formatNumber(item.price)}€</p>
                <button onclick="buyFurniture('${item.id}')" ${owned ? 'disabled' : ''}>
                    ${owned ? 'Comprado' : 'Comprar'}
                </button>
            </div>
        `;
    }).join('');
}

function renderClothing() {
    document.getElementById('clothing-items').innerHTML = CLOTHING.map(item => {
        const owned = gameState.clothing.some(c => c.id === item.id);
        return `
            <div class="shop-item ${owned ? 'owned' : ''}">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <p class="price">${formatNumber(item.price)}€</p>
                <button onclick="buyClothing('${item.id}')" ${owned ? 'disabled' : ''}>
                    ${owned ? 'Comprado' : 'Comprar'}
                </button>
            </div>
        `;
    }).join('');
}

function renderCars() {
    document.getElementById('car-items').innerHTML = CARS.map(item => {
        const owned = gameState.car && gameState.car.id === item.id;
        return `
            <div class="shop-item ${owned ? 'owned' : ''}">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <p>😊 +${item.happiness} felicidad</p>
                <p class="price">${formatNumber(item.price)}€</p>
                <button onclick="buyCar('${item.id}')" ${owned ? 'disabled' : ''}>
                    ${owned ? 'Tu vehículo' : 'Comprar'}
                </button>
            </div>
        `;
    }).join('');
}

function renderJobs() {
    document.getElementById('jobs-list').innerHTML = JOBS.map(job => {
        const isCurrentJob = gameState.job && gameState.job.id === job.id;
        const meetsRequirements = checkJobRequirements(job);
        const reqText = getRequirementsText(job);

        return `
            <div class="job-card ${isCurrentJob ? 'current-job' : ''}" style="position: relative;">
                <h4>${job.name}</h4>
                <p>${job.description}</p>
                <p class="salary">💰 ${formatNumber(job.salary)}€/mes</p>
                ${reqText ? `<p class="requirements ${meetsRequirements ? 'met' : ''}">${reqText}</p>` : ''}
                <button onclick="applyForJob('${job.id}')" ${isCurrentJob || !meetsRequirements ? 'disabled' : ''}>
                    ${isCurrentJob ? 'Tu trabajo actual' : (meetsRequirements ? 'Solicitar empleo' : 'No cumples requisitos')}
                </button>
            </div>
        `;
    }).join('');
}

function checkJobRequirements(job) {
    if (!job.requirements) return true;

    const req = job.requirements;

    if (req.clothing && !gameState.clothing.some(c => c.id === req.clothing)) return false;
    if (req.car === true && !gameState.car) return false;
    if (req.car && typeof req.car === 'string' && (!gameState.car || gameState.car.id !== req.car)) return false;
    if (req.home && !['piso', 'piso_grande', 'atico', 'adosado', 'chalet', 'mansion'].includes(gameState.home?.id)) {
        if (req.home === 'atico' && !['atico', 'chalet', 'mansion'].includes(gameState.home?.id)) return false;
        if (req.home === 'chalet' && !['chalet', 'mansion'].includes(gameState.home?.id)) return false;
        if (req.home === 'piso' && gameState.home?.id === 'albergue' || gameState.home?.id === 'habitacion' || gameState.home?.id === 'estudio') return false;
    }
    if (req.furniture && !gameState.furniture.some(f => f.id === req.furniture)) return false;

    return true;
}

function getRequirementsText(job) {
    if (!job.requirements) return '';

    const reqs = [];
    const req = job.requirements;

    if (req.clothing) {
        const clothing = CLOTHING.find(c => c.id === req.clothing);
        reqs.push(clothing ? clothing.name : req.clothing);
    }
    if (req.car) {
        if (typeof req.car === 'string') {
            const car = CARS.find(c => c.id === req.car);
            reqs.push(car ? car.name : 'Vehículo específico');
        } else {
            reqs.push('🚗 Vehículo');
        }
    }
    if (req.home) {
        const homeNames = { piso: '🏢 Piso o mejor', atico: '🌆 Ático o mejor', chalet: '🏡 Chalet o mejor' };
        reqs.push(homeNames[req.home] || req.home);
    }
    if (req.furniture) {
        const furniture = FURNITURE.find(f => f.id === req.furniture);
        reqs.push(furniture ? furniture.name : req.furniture);
    }

    return reqs.length > 0 ? 'Requisitos: ' + reqs.join(', ') : '';
}

function renderProperties() {
    document.getElementById('properties-list').innerHTML = HOMES.slice(1).map(property => {
        const isCurrentHome = gameState.home && gameState.home.id === property.id;

        return `
            <div class="property-card ${isCurrentHome ? 'owned' : ''}" style="position: relative;">
                <h4>${property.name}</h4>
                <p>${property.description}</p>
                <p>😊 +${property.happiness} felicidad</p>
                ${property.price > 0 ? `<p class="price">Comprar: ${formatNumber(property.price)}€</p>` : ''}
                <p>Alquiler: ${formatNumber(property.rent)}€/mes</p>
                ${!isCurrentHome ? `
                    <button onclick="rentProperty('${property.id}')">Alquilar</button>
                    ${property.price > 0 ? `<button onclick="buyProperty('${property.id}')" style="background: #2ecc71; margin-top: 5px;">Comprar</button>` : ''}
                ` : '<button disabled>Tu casa actual</button>'}
            </div>
        `;
    }).join('');
}

function updateHomeView() {
    const homeInfo = document.getElementById('current-home-info');
    if (gameState.home) {
        homeInfo.innerHTML = `
            <h3>${gameState.home.name}</h3>
            <p>${gameState.home.description}</p>
            <p>Alquiler mensual: ${formatNumber(gameState.home.rent)}€</p>
        `;
    }

    const furnitureDiv = document.getElementById('owned-furniture');
    if (gameState.furniture.length === 0) {
        furnitureDiv.innerHTML = '<p style="color: #888;">Sin muebles</p>';
    } else {
        furnitureDiv.innerHTML = gameState.furniture.map(f => 
            `<span class="furniture-item">${f.name}</span>`
        ).join('');
    }
}

function updateWorkView() {
    const workInfo = document.getElementById('current-job-info');
    const workBtn = document.getElementById('work-btn');

    if (!gameState.job) {
        workInfo.innerHTML = '<p>No tienes trabajo. Visita la oficina de empleo.</p>';
        workBtn.style.display = 'none';
    } else {
        const dailySalary = Math.round(gameState.job.salary / 22);
        workInfo.innerHTML = `
            <h3>${gameState.job.name}</h3>
            <div class="job-details">
                <p>${gameState.job.description}</p>
                <p>💰 Salario: ${formatNumber(gameState.job.salary)}€/mes (${dailySalary}€/día)</p>
                <p>${gameState.player.workedToday ? '✅ Ya has trabajado hoy' : '⏰ Puedes trabajar hoy'}</p>
            </div>
        `;
        workBtn.style.display = 'block';
        workBtn.disabled = gameState.player.workedToday || gameState.player.energy < 30;
    }
}

function updateBankView() {
    document.getElementById('bank-balance').textContent = formatNumber(gameState.player.money);
    document.getElementById('bank-debt').textContent = formatNumber(gameState.player.debt);
    document.getElementById('monthly-payment').textContent = formatNumber(gameState.player.monthlyPayment);
}

function updateGymView() {
    const status = document.getElementById('gym-membership-status');
    const joinBtn = document.getElementById('gym-join-btn');
    const workoutBtn = document.getElementById('gym-workout-btn');

    if (gameState.gymMembership) {
        status.textContent = `Miembro activo (${gameState.gymDaysLeft} días restantes)`;
        status.classList.add('active');
        joinBtn.style.display = 'none';
        workoutBtn.style.display = 'block';
        workoutBtn.disabled = gameState.player.energy < 20;
    } else {
        status.textContent = 'No eres miembro';
        status.classList.remove('active');
        joinBtn.style.display = 'block';
        workoutBtn.style.display = 'none';
    }
}

// ==========================================
// ACCIONES DEL JUGADOR
// ==========================================

function sleep() {
    // Pasar al siguiente día
    gameState.player.day++;
    gameState.player.energy = Math.min(100, gameState.player.energy + 50);
    gameState.player.workedToday = false;

    // Reducir estadísticas diarias
    gameState.player.hunger -= 20;
    gameState.player.happiness -= 5;

    // Gimnasio
    if (gameState.gymMembership) {
        gameState.gymDaysLeft--;
        if (gameState.gymDaysLeft <= 0) {
            gameState.gymMembership = false;
            showNotification("Tu membresía del gimnasio ha expirado.");
        }
    }

    // Cobrar alquiler cada 30 días
    if (gameState.player.day % 30 === 0) {
        const rent = gameState.home ? gameState.home.rent : 0;
        const debtPayment = gameState.player.monthlyPayment;
        const totalPayment = rent + debtPayment;

        if (gameState.player.money >= totalPayment) {
            gameState.player.money -= totalPayment;
            if (debtPayment > 0) {
                gameState.player.debt -= debtPayment;
                if (gameState.player.debt <= 0) {
                    gameState.player.debt = 0;
                    gameState.player.monthlyPayment = 0;
                    showNotification(`💰 Has pagado el alquiler (${formatNumber(rent)}€) y liquidado tu deuda. ¡Felicidades!`);
                } else {
                    showNotification(`💰 Pagos mensuales: Alquiler ${formatNumber(rent)}€ + Deuda ${formatNumber(debtPayment)}€`);
                }
            } else {
                showNotification(`💰 Has pagado el alquiler: ${formatNumber(rent)}€`);
            }
        } else {
            // No puede pagar - añadir a la deuda
            const deficit = totalPayment - gameState.player.money;
            gameState.player.money = 0;
            gameState.player.debt += deficit * 1.1; // Penalización del 10%
            showNotification(`⚠️ No pudiste pagar tus gastos. Se ha añadido ${formatNumber(Math.round(deficit * 1.1))}€ a tu deuda.`);
        }
    }

    // Interés de deuda mensual
    if (gameState.player.day % 30 === 0 && gameState.player.debt > 0) {
        const interest = gameState.player.debt * (gameState.player.debtInterest / 100);
        gameState.player.debt += interest;
    }

    updateUI();
    showNotification(`🌅 Nuevo día: Día ${gameState.player.day}`);
}

function cook() {
    if (gameState.player.energy < 10) {
        showNotification("No tienes suficiente energía para cocinar.");
        return;
    }

    if (gameState.food.length === 0) {
        showNotification("No tienes comida. Ve al supermercado.");
        return;
    }

    // Usar un item de comida
    const foodItem = gameState.food.shift();
    gameState.player.hunger = Math.min(100, gameState.player.hunger + foodItem.hunger);
    gameState.player.energy -= 10;
    gameState.player.happiness += 5;

    updateUI();
    showNotification(`Has cocinado ${foodItem.name}. 🍔 +${foodItem.hunger} hambre`);
}

function relax() {
    if (gameState.player.energy < 5) {
        showNotification("Estás demasiado cansado. Duerme primero.");
        return;
    }

    // Bonus si tienes TV
    const hasTV = gameState.furniture.some(f => f.id === 'tv' || f.id === 'tv_grande');
    const happinessGain = hasTV ? 30 : 20;

    gameState.player.happiness = Math.min(100, gameState.player.happiness + happinessGain);
    gameState.player.energy -= 5;

    updateUI();
    showNotification(`Te has relajado. 😊 +${happinessGain} felicidad`);
}

function work() {
    if (gameState.player.workedToday) {
        showNotification("Ya has trabajado hoy. Descansa y vuelve mañana.");
        return;
    }

    if (gameState.player.energy < 30) {
        showNotification("No tienes suficiente energía para trabajar.");
        return;
    }

    const dailySalary = Math.round(gameState.job.salary / 22);
    gameState.player.money += dailySalary;
    gameState.player.totalEarned += dailySalary;
    gameState.player.energy -= 40;
    gameState.player.hunger -= 15;
    gameState.player.happiness -= 10;
    gameState.player.workedToday = true;

    updateUI();
    showNotification(`💼 Has trabajado como ${gameState.job.name}.\n💰 +${dailySalary}€`);
}

function applyForJob(jobId) {
    const job = JOBS.find(j => j.id === jobId);
    if (!job) return;

    if (!checkJobRequirements(job)) {
        showNotification("No cumples los requisitos para este trabajo.");
        return;
    }

    gameState.job = job;
    updateUI();
    renderJobs();
    showNotification(`🎉 ¡Felicidades! Has conseguido el trabajo de ${job.name}.\nSalario: ${formatNumber(job.salary)}€/mes`);
}

// ==========================================
// COMPRAS
// ==========================================

function buyFood(foodId) {
    const item = FOOD.find(f => f.id === foodId);
    if (!item) return;

    if (gameState.player.money < item.price) {
        showNotification("No tienes suficiente dinero.");
        return;
    }

    gameState.player.money -= item.price;
    gameState.food.push({ ...item });
    updateUI();
    showNotification(`Has comprado ${item.name}`);
}

function eatFood(foodId) {
    const index = gameState.food.findIndex(f => f.id === foodId);
    if (index === -1) return;

    const item = gameState.food.splice(index, 1)[0];
    gameState.player.hunger = Math.min(100, gameState.player.hunger + item.hunger);
    updateUI();
    showNotification(`Has comido ${item.name}. 🍔 +${item.hunger} hambre`);
}

function eatAtRestaurant(itemId) {
    const item = RESTAURANT_FOOD.find(f => f.id === itemId);
    if (!item) return;

    if (gameState.player.money < item.price) {
        showNotification("No tienes suficiente dinero.");
        return;
    }

    gameState.player.money -= item.price;
    gameState.player.hunger = Math.min(100, gameState.player.hunger + item.hunger);
    gameState.player.happiness = Math.min(100, gameState.player.happiness + item.happiness);
    updateUI();
    showNotification(`Has disfrutado de ${item.name}. 🍔 +${item.hunger} hambre, 😊 +${item.happiness} felicidad`);
}

function buyFurniture(furnitureId) {
    const item = FURNITURE.find(f => f.id === furnitureId);
    if (!item) return;

    if (gameState.furniture.some(f => f.id === furnitureId)) {
        showNotification("Ya tienes este mueble.");
        return;
    }

    if (gameState.home?.id === 'albergue' || gameState.home?.id === 'habitacion') {
        showNotification("Necesitas una casa propia para comprar muebles.");
        return;
    }

    if (gameState.player.money < item.price) {
        showNotification("No tienes suficiente dinero.");
        return;
    }

    gameState.player.money -= item.price;
    gameState.furniture.push({ ...item });
    gameState.player.happiness = Math.min(100, gameState.player.happiness + item.happiness);
    updateUI();
    renderFurniture();
    showNotification(`Has comprado ${item.name}. 😊 +${item.happiness} felicidad`);
}

function buyClothing(clothingId) {
    const item = CLOTHING.find(c => c.id === clothingId);
    if (!item) return;

    if (gameState.clothing.some(c => c.id === clothingId)) {
        showNotification("Ya tienes esta ropa.");
        return;
    }

    if (gameState.player.money < item.price) {
        showNotification("No tienes suficiente dinero.");
        return;
    }

    gameState.player.money -= item.price;
    gameState.clothing.push({ ...item });
    updateUI();
    renderClothing();
    showNotification(`Has comprado ${item.name}`);
}

function buyCar(carId) {
    const item = CARS.find(c => c.id === carId);
    if (!item) return;

    if (gameState.player.money < item.price) {
        showNotification("No tienes suficiente dinero.");
        return;
    }

    gameState.player.money -= item.price;
    gameState.car = { ...item };
    gameState.player.happiness = Math.min(100, gameState.player.happiness + item.happiness);
    updateUI();
    renderCars();
    showNotification(`¡Has comprado ${item.name}! 😊 +${item.happiness} felicidad`);
}

function rentProperty(propertyId) {
    const property = HOMES.find(h => h.id === propertyId);
    if (!property) return;

    // Primera mensualidad + fianza
    const initialCost = property.rent * 2;
    if (gameState.player.money < initialCost) {
        showNotification(`Necesitas ${formatNumber(initialCost)}€ (primer mes + fianza)`);
        return;
    }

    gameState.player.money -= initialCost;
    gameState.home = property;
    gameState.player.happiness = Math.min(100, gameState.player.happiness + property.happiness);
    updateUI();
    renderProperties();
    showNotification(`🏠 Te has mudado a ${property.name}.\nPagaste ${formatNumber(initialCost)}€ (primer mes + fianza)`);
}

function buyProperty(propertyId) {
    const property = HOMES.find(h => h.id === propertyId);
    if (!property) return;

    if (gameState.player.money < property.price) {
        showNotification("No tienes suficiente dinero. Pide un préstamo en el banco.");
        return;
    }

    gameState.player.money -= property.price;
    // Al comprar, el alquiler es 0
    gameState.home = { ...property, rent: 0 };
    gameState.player.happiness = Math.min(100, gameState.player.happiness + property.happiness * 2);
    updateUI();
    renderProperties();
    showNotification(`🎉 ¡Felicidades! Has comprado ${property.name}.\n¡Ya no pagarás alquiler!`);
}

// ==========================================
// BANCO
// ==========================================

function takeLoan(amount) {
    let interest;
    if (amount <= 1000) interest = 5;
    else if (amount <= 5000) interest = 7;
    else if (amount <= 10000) interest = 10;
    else interest = 12;

    const totalDebt = amount * (1 + interest / 100);
    const monthlyPayment = Math.round(totalDebt / 12);

    gameState.player.money += amount;
    gameState.player.debt += totalDebt;
    gameState.player.debtInterest = interest;
    gameState.player.monthlyPayment = monthlyPayment;

    updateUI();
    updateBankView();
    showNotification(`💳 Has solicitado un préstamo de ${formatNumber(amount)}€.\nDeuda total: ${formatNumber(Math.round(totalDebt))}€\nPago mensual: ${formatNumber(monthlyPayment)}€`);
}

function payDebt() {
    const amount = parseInt(document.getElementById('pay-debt-amount').value);

    if (!amount || amount <= 0) {
        showNotification("Introduce una cantidad válida.");
        return;
    }

    if (amount > gameState.player.money) {
        showNotification("No tienes suficiente dinero.");
        return;
    }

    if (amount > gameState.player.debt) {
        showNotification(`Tu deuda es de ${formatNumber(gameState.player.debt)}€`);
        return;
    }

    gameState.player.money -= amount;
    gameState.player.debt -= amount;

    if (gameState.player.debt <= 0) {
        gameState.player.debt = 0;
        gameState.player.monthlyPayment = 0;
        showNotification("🎉 ¡Has pagado toda tu deuda!");
    } else {
        gameState.player.monthlyPayment = Math.round(gameState.player.debt / 12);
        showNotification(`Has pagado ${formatNumber(amount)}€. Deuda restante: ${formatNumber(gameState.player.debt)}€`);
    }

    document.getElementById('pay-debt-amount').value = '';
    updateUI();
    updateBankView();
}

// ==========================================
// GIMNASIO Y PARQUE
// ==========================================

function joinGym() {
    if (gameState.player.money < 30) {
        showNotification("No tienes suficiente dinero. La cuota es 30€/mes.");
        return;
    }

    gameState.player.money -= 30;
    gameState.gymMembership = true;
    gameState.gymDaysLeft = 30;
    updateUI();
    updateGymView();
    showNotification("🏋️ ¡Te has unido al gimnasio! Membresía de 30 días.");
}

function workout() {
    if (gameState.player.energy < 20) {
        showNotification("No tienes suficiente energía.");
        return;
    }

    gameState.player.energy -= 20;
    gameState.player.hunger -= 10;
    gameState.player.happiness = Math.min(100, gameState.player.happiness + 15);
    updateUI();
    showNotification("💪 ¡Buen entrenamiento! 😊 +15 felicidad, ⚡ -20 energía, 🍔 -10 hambre");
}

function walk() {
    if (gameState.player.energy < 5) {
        showNotification("Estás muy cansado para pasear.");
        return;
    }

    gameState.player.energy -= 5;
    gameState.player.happiness = Math.min(100, gameState.player.happiness + 10);
    updateUI();
    showNotification("🚶 Has dado un paseo relajante. 😊 +10 felicidad");
}

function sitOnBench() {
    gameState.player.energy = Math.min(100, gameState.player.energy + 5);
    gameState.player.happiness = Math.min(100, gameState.player.happiness + 15);
    updateUI();
    showNotification("🪑 Te has sentado a descansar. 😊 +15 felicidad, ⚡ +5 energía");
}

// ==========================================
// NOTIFICACIONES Y GAME OVER
// ==========================================

function showNotification(message) {
    document.getElementById('notification-text').textContent = message;
    document.getElementById('notification-modal').classList.add('active');
}

function closeNotification() {
    document.getElementById('notification-modal').classList.remove('active');
}

function checkGameOver() {
    let reason = null;

    if (gameState.player.hunger <= 0) {
        reason = "Has muerto de hambre. Necesitas comprar comida y comer regularmente.";
    } else if (gameState.player.happiness <= 0) {
        reason = "Has caído en una profunda depresión. Necesitas actividades que te hagan feliz.";
    } else if (gameState.player.debt > 100000 && gameState.player.money <= 0) {
        reason = "Estás en bancarrota total. Tu deuda es impagable.";
    }

    if (reason) {
        gameOver(reason);
    }
}

function gameOver(reason) {
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('gameover-screen').classList.add('active');
    document.getElementById('gameover-reason').textContent = reason;
    document.getElementById('final-days').textContent = gameState.player.day;
    document.getElementById('final-money').textContent = formatNumber(gameState.player.totalEarned);
}

// Exponer funciones globalmente para los onclick
window.buyFood = buyFood;
window.eatFood = eatFood;
window.eatAtRestaurant = eatAtRestaurant;
window.buyFurniture = buyFurniture;
window.buyClothing = buyClothing;
window.buyCar = buyCar;
window.applyForJob = applyForJob;
window.rentProperty = rentProperty;
window.buyProperty = buyProperty;
