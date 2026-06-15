const mineflayer = require('mineflayer');
const express = require('express');
const app = express();

// ==========================================
// 1. LE FIL DE VIE POUR RENDER (Anti-crash)
// ==========================================
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => {
    res.send('NovaFantasia Bots : Mode Patrouille Activé ! 👮‍♂️🤖');
});
app.listen(PORT, () => {
    console.log(`[Render] Serveur web activé sur le port ${PORT}`);
});

// ==========================================
// 2. CONFIGURATION DU TRAJET (Coordonnées)
// ==========================================
const config = {
    host: 'novafantasia.falixsrv.me',
};

// ICI : Tu peux modifier les coordonnées (X et Z) pour changer leur chemin !
// Actuellement, ça fait un carré de 6 blocs autour de leur spawn.
const trajet = [
    { x: 73.5, z: -117.5 },  // Point 1
    { x: 73.5, z: -123.5 },  // Point 2
    { x: 67.5, z: -123.5 },  // Point 3
    { x: 67.5, z: -117.5 }   // Point 4
];

const botNames = ['NovaBot_1', 'NovaBot_2', 'NovaBot_3'];
const bots = {};

// ==========================================
// 3. FONCTION DE CRÉATION D'UN BOT
// ==========================================
function startBot(name) {
    console.log(`[${name}] Tentative de connexion...`);

    const bot = mineflayer.createBot({
        host: config.host,
        username: name
    });

    // Chaque bot commence au premier point du trajet
    bot.currentPointIndex = 0;

    bot.on('spawn', () => {
        console.log(`[${name}] 🟢 Connecté, début de la patrouille !`);
        
        // Boucle de déplacement toutes les 200ms (très fluide)
        if (!bot.patrolInterval) {
            bot.patrolInterval = setInterval(() => {
                if (!bot.entity || !bot.entity.position) return;

                // Sélection du point cible actuel
                const cible = trajet[bot.currentPointIndex];
                
                // Calcul de la distance entre le bot et la cible
                const dx = cible.x - bot.entity.position.x;
                const dz = cible.z - bot.entity.position.z;
                const distance = Math.sqrt(dx * dx + dz * dz);

                // Si le bot est assez proche du point (moins de 1.5 bloc)
                if (distance < 1.5) {
                    // Il passe au point suivant du trajet
                    bot.currentPointIndex = (bot.currentPointIndex + 1) % trajet.length;
                    console.log(`[${name}] Étape atteinte. Direction le point suivant !`);
                } else {
                    // Sinon, il regarde vers le point et avance
                    const yaw = Math.atan2(-dx, -dz);
                    bot.look(yaw, 0, true); // Aligne le regard instantanément
                    bot.setControlState('forward', true);

                    // Petit anti-bloquage : 5% de chance de sauter s'il y a un demi-bloc ou un obstacle
                    if (Math.random() < 0.05) {
                        bot.setControlState('jump', true);
                        setTimeout(() => bot.setControlState('jump', false), 400);
                    }
                }
            }, 200);
        }
    });

    // En cas de déconnexion
    bot.on('end', (reason) => {
        console.log(`[${name}] 🔴 Déconnecté (${reason})`);
        clearInterval(bot.patrolInterval);
        bot.patrolInterval = null;

        console.log(`[${name}] Relance automatique dans 15 secondes...`);
        setTimeout(() => {
            startBot(name);
        }, 15000);
    });

    bot.on('error', (err) => {
        console.error(`[${name}] ⚠️ Erreur :`, err.message);
    });

    bots[name] = bot;
}

// ==========================================
// 4. LANCEMENT PROGRESSIF DES 3 BOTS
// ==========================================
// Les bots se connectent avec 1 minute d'écart. 
// Ils vont donc se suivre à la queue leu leu sur le trajet sans se rentrer dedans !
botNames.forEach((name, index) => {
    setTimeout(() => {
        startBot(name);
    }, index * 60000); 
});