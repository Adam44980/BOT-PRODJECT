const mineflayer = require('mineflayer');
const http = require('http');

// --- 1. SYSTÈME ANTI-SOMMEIL (POUR RENDER) ---
// Crée un mini-site web invisible pour empêcher Render d'endormir tes bots
http.createServer((req, res) => {
    res.write("Les bots de NovaFantasia sont en ligne H24 !");
    res.end();
}).listen(process.env.PORT || 3000, () => {
    console.log("[Système] Serveur web de maintien en vie activé.");
});

// --- 2. CONFIGURATION DE TON SERVEUR MINECRAFT ---
const serverIP = 'novafantasia.falixsrv.me'; // Ton adresse est intégrée ici !
const versionMinecraft = '1.21.1';          // Ta version de jeu

// Fonction qui gère chaque bot de manière 100% indépendante
function lancerBot(pseudo) {
    console.log(`[${pseudo}] Connexion en cours sur ${serverIP}...`);

    const bot = mineflayer.createBot({
        host: serverIP,
        username: pseudo,
        version: versionMinecraft,
        auth: 'offline' // Obligatoire pour se connecter sans vrai compte Microsoft
    });

    // Quand le bot entre en jeu
    bot.on('spawn', () => {
        console.log(`[${pseudo}] Connecté sur NovaFantasia ! Activation du saut anti-AFK.`);
        
        // Petit saut toutes les 15 secondes pour bloquer le kick d'inactivité
        const afkTimer = setInterval(() => {
            if (bot && bot.entity) {
                bot.setControlState('jump', true);
                setTimeout(() => bot.setControlState('jump', false), 500);
            }
        }, 15000);

        // Si le bot est déco, on coupe son chrono pour éviter les bugs
        bot.on('end', () => clearInterval(afkTimer));
    });

    // RECONNEXION AUTOMATIQUE INDÉPENDANTE (Dès qu'il se fait kick)
    bot.on('end', (reason) => {
        console.log(`[${pseudo}] Déconnecté. Raison : ${reason}`);
        console.log(`[${pseudo}] Relance automatique dans 10 secondes...`);
        
        // Le bot attend 10 secondes et se reconnecte tout seul de son côté
        setTimeout(() => {
            lancerBot(pseudo);
        }, 10000);
    });

    // Gestion des erreurs pour éviter que le script ne plante
    bot.on('error', (err) => {
        console.log(`[${pseudo}] Erreur système : ${err.message}`);
    });
}

// --- DÉMARRAGE DES DEUX BOTS ---

// Le premier bot se connecte immédiatement
lancerBot('NovaBot_1');

// Le deuxième bot se connecte 2 minutes plus tard (120 000 ms)
setTimeout(() => {
    lancerBot('NovaBot_2');
}, 120000);