const mineflayer = require('mineflayer');

// --- ⚠️ MODIFIE UNIQUEMENT L'IP CI-DESSOUS ⚠️ ---
const serverIP = 'ton-serveur.aternos.me'; // Remplace par l'IP de ton serveur
const versionMinecraft = '1.21.1';        // Déjà configuré pour ton serveur viaversion

// Fonction qui gère chaque bot de manière indépendante
function lancerBot(pseudo) {
    console.log(`[${pseudo}] Connexion en cours sur ${serverIP} (Version ${versionMinecraft})...`);

    const bot = mineflayer.createBot({
        host: serverIP,
        username: pseudo,
        version: versionMinecraft,
        auth: 'offline' // Obligatoire pour Aternos et serveurs crackés
    });

    // Quand le bot entre sur le serveur
    bot.on('spawn', () => {
        console.log(`[${pseudo}] Connecté avec succès ! Activation du saut anti-AFK.`);
        
        // Le bot saute toutes les 15 secondes pour bloquer le kick d'inactivité
        const afkTimer = setInterval(() => {
            if (bot && bot.entity) {
                bot.setControlState('jump', true);
                setTimeout(() => bot.setControlState('jump', false), 500);
            }
        }, 15000);

        // Si le bot est déconnecté, on stoppe son chrono
        bot.on('end', () => clearInterval(afkTimer));
    });

    // RECONNEXION AUTOMATIQUE (Dès qu'il se fait kick)
    bot.on('end', (reason) => {
        console.log(`[${pseudo}] Déconnecté du serveur. Raison : ${reason}`);
        console.log(`[${pseudo}] Relance automatique dans 10 secondes...`);
        
        // Le bot attend 10 secondes de sécurité et se reconnecte TOUT SEUL
        setTimeout(() => {
            lancerBot(pseudo);
        }, 10000);
    });

    // Évite que le script s'arrête en cas de bug de connexion
    bot.on('error', (err) => {
        console.log(`[${pseudo}] Erreur système : ${err.message}`);
    });
}

// --- DÉMARRAGE DES DEUX BOTS ---

// 1. Le premier bot se connecte immédiatement
lancerBot('BotAFK_Perso1');

// 2. Le deuxième bot se connecte 2 minutes plus tard (120 000 ms) pour décaler les arrivées
setTimeout(() => {
    lancerBot('BotAFK_Perso2');
}, 120000);