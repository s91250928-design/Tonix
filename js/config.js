/* =====================================================
   TONIX — config.js
   Все настройки проекта в одном месте.
   Меняешь здесь — работает везде.
   ===================================================== */

// Supabase — база данных платформы.
// Аккаунты, чаты и гильдии общие для мессенджера и платформы.
const TONIX_CONFIG = {
    // Сеть для авто-деплоя контрактов при создании DAO.
    // true = testnet (для проверки), false = mainnet (боевой запуск).
    deployTestnet: false,

    supabase: {
        url: "https://uiguvfkpbbyvbrabjvso.supabase.co",
        anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZ3V2ZmtwYmJ5dmJyYWJqdnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4NjkzNjIsImV4cCI6MjA4NzQ0NTM2Mn0.lqRTJJlX7erVRVhtHe-S4UNYf9r7Kk8-3_9PiwpVpCI"
    },

    // Storage-бакет для медиа и голосовых 
    mediaBucket: "chat-media",

    // Админские UID
    admins: [
        "5517e2d5-c502-4070-b9a1-158f13948a0c", // ПК (Mexc38)
        "63896ff1-c34b-4f44-bf31-cc3a5fa424a2"  // iPhone (Tus200)
    ],

    // Карта: какой DAO подключён к какому чату в базе.
    // Ключ — id DAO в интерфейсе Tonix, значение — chat_id из таблицы chats.
    // Чат создаётся автоматически при первом входе (см. chat.js → ensureDaoChat).
    daoChats: {
        "crypto-otc": "97f1e647-daa9-4811-aab8-f1a32f04cabe"
    },

    // Он-чейн казна DAO: multisig-контракт (официальный Multisig v2 от TON).
    // Ключ — id DAO, address — адрес мультисига, testnet: true = тестовая сеть.
    // Баланс читается прямо из блокчейна (см. js/treasury.js). Только чтение.
    daoTreasury: {
        "crypto-otc": {
            address: "EQBDIy4Ec4MCm1dYMht-4Rp6KMPhvWRunGOHg-x10cAdcNHP",
            testnet: false
        }
    },

    // Поддержка — Telegram (почта провайдера сейчас недоступна)
    supportTg: "@tonix_DAO_platform"
};

/* Как узнать chat_id гильдии:
   1. Открой приложение, зайди в гильдию.
   2. В консоли браузера (F12) выполни:
      sb.from('guild_channels').select('*').eq('guild_id', 'ID_ГИЛЬДИИ').then(r => console.log(r.data))
   3. Скопируй chat_id нужного канала и вставь в daoChats выше. */

/* Тяжёлые библиотеки не блокируют первый экран.
   Подгружаются, когда человек подключает кошелёк или создаёт казну. */
function tonixLoadScript(src) {
    if (!window.__tonixScripts) window.__tonixScripts = {};
    if (window.__tonixScripts[src]) return window.__tonixScripts[src];
    window.__tonixScripts[src] = new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = function () { resolve(); };
        s.onerror = function () { window.__tonixScripts[src] = null; reject(new Error(src)); };
        document.head.appendChild(s);
    });
    return window.__tonixScripts[src];
}
function tonixEnsureTonCore() {
    if (window.TonCore) return Promise.resolve(window.TonCore);
    return tonixLoadScript("js/ton-core.bundle.js?v=20260719-11").then(function () {
        if (!window.TonCore) throw new Error("ton-core");
        return window.TonCore;
    });
}
