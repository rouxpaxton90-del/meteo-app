// ============================================
// 🌤️ PROJET MÉTÉO - Roux De Paxton
// ============================================

// 🔑 Votre clé API OpenWeatherMap
const API_KEY = "ff9a6f9c1591e21da2b07b00f78d479a";
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

// Éléments HTML
const resultat = document.getElementById('resultat');
const champVille = document.getElementById('ville');

// ===== FONCTION PRINCIPALE =====
async function getMeteo() {
    const ville = champVille.value.trim();
    
    if (ville === '') {
        resultat.innerHTML = `<div class="error">⚠️ Veuillez entrer le nom d'une ville.</div>`;
        return;
    }

    // Sauvegarder dans l'historique
    sauvegarderHistorique(ville);

    resultat.innerHTML = `<div class="loading">⏳ Recherche de la météo</div>`;

    try {
        const url = `${API_URL}?q=${ville}&appid=${API_KEY}&units=metric&lang=fr`;
        const reponse = await fetch(url);
        
        if (!reponse.ok) {
            if (reponse.status === 404) {
                resultat.innerHTML = `<div class="error">❌ Ville "${ville}" non trouvée.</div>`;
                return;
            }
            throw new Error('Erreur de connexion');
        }

        const donnees = await reponse.json();
        afficherMeteo(donnees);
        
        // Récupérer les prévisions
        const previsions = await getPrevisions(ville);
        if (previsions) {
            const previsionsHTML = afficherPrevisions(previsions);
            const conteneur = document.getElementById('resultat');
            const divPrevisions = document.createElement('div');
            divPrevisions.innerHTML = previsionsHTML;
            conteneur.appendChild(divPrevisions.firstElementChild);
        }
        
        console.log('🌤️ Données météo reçues :', donnees);

    } catch (erreur) {
        console.error('Erreur :', erreur);
        resultat.innerHTML = `<div class="error">❌ Une erreur est survenue.</div>`;
    }
}

// ===== AFFICHER LA MÉTÉO ACTUELLE =====
function afficherMeteo(data) {
    changerFond(data.weather[0].description, data.main.temp);
    
    const ville = data.name;
    const pays = data.sys.country;
    const temperature = Math.round(data.main.temp);
    const ressenti = Math.round(data.main.feels_like);
    const description = data.weather[0].description;
    const icone = data.weather[0].icon;
    const humidite = data.main.humidity;
    const vent = Math.round(data.wind.speed * 3.6);
    const pression = data.main.pressure;
    const iconeUrl = `https://openweathermap.org/img/wn/${icone}@4x.png`;

    resultat.innerHTML = `
        <div class="meteo-card">
            <div class="ville">${ville}</div>
            <div class="pays">${pays}</div>
            <div class="temperature">
                ${temperature}<span class="celsius">°C</span>
            </div>
            <div class="description">
                <img src="${iconeUrl}" alt="${description}" style="width: 50px; vertical-align: middle;">
                ${description}
            </div>
            <div class="meteo-details">
                <div class="detail">
                    <div class="label">🌡️ Ressenti</div>
                    <div class="value">${ressenti}°C</div>
                </div>
                <div class="detail">
                    <div class="label">💧 Humidité</div>
                    <div class="value">${humidite}%</div>
                </div>
                <div class="detail">
                    <div class="label">💨 Vent</div>
                    <div class="value">${vent} km/h</div>
                </div>
                <div class="detail">
                    <div class="label">📊 Pression</div>
                    <div class="value">${pression} hPa</div>
                </div>
                <div class="detail" style="grid-column: span 2;">
                    <div class="label">📅 Mise à jour</div>
                    <div class="value">${new Date().toLocaleString('fr-FR')}</div>
                </div>
            </div>
        </div>
    `;
}

// ===== PRÉVISIONS 5 JOURS =====
async function getPrevisions(ville) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${ville}&appid=${API_KEY}&units=metric&lang=fr`;
    
    try {
        const reponse = await fetch(url);
        const donnees = await reponse.json();
        
        const previsionsParJour = {};
        
        donnees.list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const jour = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });
            
            if (!previsionsParJour[jour]) {
                previsionsParJour[jour] = {
                    temps: [],
                    tempMin: Infinity,
                    tempMax: -Infinity,
                    icone: item.weather[0].icon,
                    description: item.weather[0].description
                };
            }
            
            previsionsParJour[jour].temps.push(item.main.temp);
            previsionsParJour[jour].tempMin = Math.min(previsionsParJour[jour].tempMin, item.main.temp);
            previsionsParJour[jour].tempMax = Math.max(previsionsParJour[jour].tempMax, item.main.temp);
        });
        
        return previsionsParJour;
    } catch (erreur) {
        console.error('Erreur prévisions :', erreur);
        return null;
    }
}

function afficherPrevisions(previsions) {
    let html = '<div class="previsions"><h3>📅 Prévisions 5 jours</h3><div class="previsions-grid">';
    
    let jours = Object.keys(previsions);
    jours = jours.slice(0, 5);
    
    jours.forEach(jour => {
        const data = previsions[jour];
        const tempMoy = Math.round((data.tempMin + data.tempMax) / 2);
        const iconeUrl = `https://openweathermap.org/img/wn/${data.icone}@2x.png`;
        
        html += `
            <div class="prevision-card">
                <div class="prevision-jour">${jour}</div>
                <img src="${iconeUrl}" alt="${data.description}" class="prevision-icone">
                <div class="prevision-temp">${tempMoy}°C</div>
                <div class="prevision-description">${data.description}</div>
                <div class="prevision-minmax">
                    <span>Min ${Math.round(data.tempMin)}°</span>
                    <span>Max ${Math.round(data.tempMax)}°</span>
                </div>
            </div>
        `;
    });
    
    html += '</div></div>';
    return html;
}

// ===== FOND DYNAMIQUE =====
function changerFond(description, temperature) {
    const body = document.body;
    body.className = '';
    
    if (description.includes('pluie') || description.includes('averse')) {
        body.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #2c3e50 50%, #34495e 100%)';
        body.style.backgroundAttachment = 'fixed';
    } else if (description.includes('neige')) {
        body.style.background = 'linear-gradient(135deg, #2c3e50 0%, #4a6a7a 50%, #7a9aaa 100%)';
        body.style.backgroundAttachment = 'fixed';
    } else if (description.includes('orage')) {
        body.style.background = 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 30%, #2c3e50 100%)';
        body.style.backgroundAttachment = 'fixed';
    } else if (description.includes('nuage') || description.includes('couvert')) {
        body.style.background = 'linear-gradient(135deg, #2c3e50 0%, #4a6a7a 50%, #3a5a6a 100%)';
        body.style.backgroundAttachment = 'fixed';
    } else if (description.includes('soleil') || description.includes('dégagé') || description.includes('clair')) {
        if (temperature > 25) {
            body.style.background = 'linear-gradient(135deg, #f7971e 0%, #ffd200 50%, #f7971e 100%)';
        } else {
            body.style.background = 'linear-gradient(135deg, #2193b0 0%, #6dd5ed 50%, #2193b0 100%)';
        }
        body.style.backgroundAttachment = 'fixed';
    } else {
        body.style.background = 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%)';
        body.style.backgroundAttachment = 'fixed';
    }
}

// ===== HISTORIQUE =====
function sauvegarderHistorique(ville) {
    let historique = JSON.parse(localStorage.getItem('historiqueMeteo')) || [];
    if (!historique.includes(ville)) {
        historique.unshift(ville);
        if (historique.length > 5) historique.pop();
        localStorage.setItem('historiqueMeteo', JSON.stringify(historique));
    }
    afficherHistorique();
}

function afficherHistorique() {
    const historique = JSON.parse(localStorage.getItem('historiqueMeteo')) || [];
    const container = document.getElementById('historique');
    if (historique.length === 0) {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.3); font-size: 14px;">Aucune recherche récente</p>';
        return;
    }
    let html = '<div class="historique-list">';
    historique.forEach(ville => {
        html += `<span onclick="rechercherHistorique('${ville}')" class="historique-item">🏙️ ${ville}</span>`;
    });
    html += '</div>';
    container.innerHTML = html;
}

function rechercherHistorique(ville) {
    champVille.value = ville;
    getMeteo();
}

// ===== THÈME =====
function toggleTheme() {
    const body = document.body;
    const btn = document.getElementById('btnTheme');
    body.classList.toggle('theme-clair');
    if (body.classList.contains('theme-clair')) {
        btn.textContent = '🌙 Mode sombre';
        localStorage.setItem('theme', 'clair');
    } else {
        btn.textContent = '☀️ Mode clair';
        localStorage.setItem('theme', 'sombre');
    }
}

function chargerTheme() {
    const theme = localStorage.getItem('theme');
    const btn = document.getElementById('btnTheme');
    if (theme === 'clair') {
        document.body.classList.add('theme-clair');
        btn.textContent = '🌙 Mode sombre';
    } else {
        btn.textContent = '☀️ Mode clair';
    }
}

// ===== ÉVÉNEMENTS =====
champVille.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') getMeteo();
});

document.addEventListener('DOMContentLoaded', function() {
    chargerTheme();
    afficherHistorique();
    champVille.focus();
});

console.log('🌤️ Application Météo prête !');