
/* ==========================================
   LEGIÃO DE SANGUE — MOTOR SONORO IMPERIAL
   BloodCrown Gaming | A Fortaleza
   ========================================== */

const ImperialSound = (() => {

    const PATH = "assets/sounds/";

    // Configuração individual dos áudios
    const config = {
        fire:     { volume: 0.55, loop: true },
        wind:     { volume: 0.12, loop: true },
        imperial: { volume: 0.30, loop: true },
        hover:    { volume: 0.10, loop: false },
        click:    { volume: 0.22, loop: false },
        gate:     { volume: 0.30, loop: false },
        seal:     { volume: 0.35, loop: false },
        error:    { volume: 0.18, loop: false }
    };

    const sounds = {};
    const ambience = ["fire", "wind", "imperial"];
    const fades = new Map();

    let enabled = false;
    let savedPreference = null;
    let masterVolume = 1;
    let lastHover = 0;
    let hoverTimer;

    // Carregamento da biblioteca sonora
    Object.entries(config).forEach(([name, settings]) => {

        const audio = new Audio(`${PATH}${name}.mp3`);

        audio.loop = settings.loop;
        audio.volume = 0;
        audio.preload = "auto";

        sounds[name] = audio;
    });

    // Volume individual
    function targetVolume(name) {
        return config[name].volume * masterVolume;
    }

    // Transição suave de volume
    function fade(audio, target, duration = 1500) {

        cancelAnimationFrame(fades.get(audio));

        const initial = audio.volume;
        const start = performance.now();

        function animate(now) {

            const progress = Math.min(
                (now - start) / duration, 1
            );

            audio.volume = Math.max(0, Math.min(1,
                initial + (target - initial) * progress
            ));

            if (progress < 1) {
                fades.set(audio, requestAnimationFrame(animate));
            } else {
                fades.delete(audio);

                if (target === 0 && !enabled) {
                    audio.pause();
                }
            }
        }

        fades.set(audio, requestAnimationFrame(animate));
    }

    // Ativar ambiente imperial

// Ativar ambiente imperial
async function start() {

    savedPreference = true;
    savePreference();

    if (enabled) return true;

    const results = await Promise.allSettled(
        ambience.map(name => sounds[name].play())
    );

    // Respeitar uma escolha de silêncio durante o carregamento
    if (savedPreference !== true) {

        ambience.forEach(name => {
            sounds[name].pause();
        });

        return false;
    }

    const started = results.every(
        result => result.status === "fulfilled"
    );

    if (!started) {

        enabled = false;

        ambience.forEach(name => {

            const audio = sounds[name];

            cancelAnimationFrame(fades.get(audio));
            fades.delete(audio);

            audio.pause();
            audio.volume = 0;
        });

        console.info(
            "🔇 Aguardando interação para iniciar a ambiência."
        );

        return false;
    }

    enabled = true;

    ambience.forEach(name => {

        fade(
            sounds[name],
            targetVolume(name),
            3000
        );
    });

    console.log("👑 Ambiência Imperial ativada.");

    return true;
}

    // Desativar todos os sons
 function stop() {

    savedPreference = false;

    enabled = false;

        clearTimeout(hoverTimer);

        Object.entries(sounds).forEach(([name, audio]) => {

            if (ambience.includes(name)) {
                fade(audio, 0, 1000);
            } else {
                audio.pause();
                audio.currentTime = 0;
            }
        });

        savePreference();
    }

    // Alternar áudio

    async function toggle() {

    if (enabled) {

        stop();
        return false;

    }

    return await start();
}

    // Reproduzir efeitos individuais
    function play(name) {

        if (!enabled || !sounds[name]) return;

        if (ambience.includes(name)) return;

        const audio = sounds[name];

        // Proteção contra excesso de hover
        if (name === "hover") {

            const now = performance.now();

            if (now - lastHover < 350) return;

            lastHover = now;
            clearTimeout(hoverTimer);
        }

        audio.pause();
        audio.currentTime = 0;
        audio.volume = targetVolume(name);

        audio.play().catch(error => {
            console.warn("Falha no efeito:", name, error);
        });

        // Limitar duração do hover
        if (name === "hover") {

            hoverTimer = setTimeout(() => {
                audio.pause();
                audio.currentTime = 0;
            }, 450);
        }
    }

    // Controle geral de volume
    function setVolume(value) {

        const number = Number(value);

        if (!Number.isFinite(number)) return;

        masterVolume = Math.max(0, Math.min(1, number));

        Object.keys(sounds).forEach(name => {

            if (enabled && ambience.includes(name)) {
                fade(sounds[name], targetVolume(name), 300);
            } else if (!ambience.includes(name)) {
                sounds[name].volume = targetVolume(name);
            }
        });

        savePreference();
    }

    // Salvar preferência do visitante
   
// Salvar preferências do visitante
function savePreference() {

    try {

        if (savedPreference !== null) {

            localStorage.setItem(
                "imperialSoundEnabled",
                String(savedPreference)
            );

        }

        localStorage.setItem(
            "imperialSoundVolume",
            String(masterVolume)
        );

    } catch (error) {

        console.warn(
            "Preferências sonoras não salvas."
        );

    }
}

    // Recuperar volume salvo
   // Recuperar preferências sonoras
try {

    const storedPreference = localStorage.getItem(
        "imperialSoundEnabled"
    );

    if (storedPreference === "true") {
        savedPreference = true;
    } else if (storedPreference === "false") {
        savedPreference = false;
    }

    const savedVolume = localStorage.getItem(
        "imperialSoundVolume"
    );

        if (savedVolume !== null) {

            const value = Number(savedVolume);

            if (Number.isFinite(value)) {
                masterVolume = Math.max(0, Math.min(1, value));
            }
        }

    } catch (error) {
        console.warn("Preferência sonora indisponível.");
    }

    // Interface pública do motor sonoro

return {
    start,
    stop,
    toggle,
    play,
    setVolume,
    isEnabled: () => enabled,
    getVolume: () => masterVolume,
    getPreference: () => savedPreference
};

})();

window.ImperialSound = ImperialSound;

console.log("⚔️ Motor Sonoro Imperial carregado.");

/* ==========================================
   INTERFACE DO BRASÃO SONORO IMPERIAL
   ========================================== */

function initializeImperialSoundUI() {

    const widget = document.querySelector(
        ".imperial-sound-widget"
    );

    const emblem = document.getElementById(
        "imperial-sound-emblem"
    );

    const menu = document.getElementById(
        "imperial-sound-menu"
    );

    const toggle = document.getElementById(
        "imperial-sound-toggle"
    );

    const settingsToggle = document.getElementById(
        "imperial-settings-toggle"
    );

    const settings = document.getElementById(
        "imperial-sound-settings"
    );

    const volume = document.getElementById(
        "imperial-volume"
    );

    const volumeValue = document.getElementById(
        "imperial-volume-value"
    );

    const waves = document.getElementById(
        "imperial-sound-waves"
    );

    const muted = document.getElementById(
        "imperial-sound-muted"
    );

    // Verificar se todos os elementos existem

    if (
        !widget || !emblem || !menu ||
        !toggle || !settingsToggle || !settings ||
        !volume || !volumeValue || !waves || !muted
    ) {
        console.warn("Interface sonora incompleta.");
        return;
    }

    // Atualizar aparência do brasão

    function updateSoundUI() {

        const active = ImperialSound.isEnabled();

        emblem.classList.toggle("is-active", active);

        waves.toggleAttribute("hidden", !active);
        muted.toggleAttribute("hidden", active);

        toggle.setAttribute(
            "aria-pressed", String(active)
        );

        toggle.textContent = active
            ? "🔇 Silenciar ambiência"
            : "🔊 Ativar ambiência";

        emblem.title = active
            ? "Ambiência Imperial — Ativa"
            : "Ambiência Imperial — Silenciada";
    }

    // Abrir ou fechar o menu

    function setMenu(open) {

        menu.hidden = !open;

        emblem.setAttribute(
            "aria-expanded", String(open)
        );

        emblem.setAttribute(
            "aria-label",
            open
                ? "Fechar menu de áudio imperial"
                : "Abrir menu de áudio imperial"
        );
    }

    emblem.addEventListener("click", () => {

        setMenu(menu.hidden);
    });

// Ativar ou silenciar o áudio

toggle.addEventListener("click", async () => {

    toggle.disabled = true;

    try {

        await ImperialSound.toggle();

    } finally {

        updateSoundUI();

        toggle.disabled = false;
    }
});

    // Abrir configurações

    settingsToggle.addEventListener("click", () => {

        const open = settings.hidden;

        settings.hidden = !open;

        settingsToggle.setAttribute(
            "aria-expanded", String(open)
        );
    });

    // Recuperar volume salvo

    volume.value = Math.round(
        ImperialSound.getVolume() * 100
    );

    volumeValue.textContent = `${volume.value}%`;

    // Alterar volume geral

    volume.addEventListener("input", () => {

        const value = Number(volume.value);

        ImperialSound.setVolume(value / 100);

        volumeValue.textContent = `${value}%`;
    });

    // Fechar menu ao clicar fora

    document.addEventListener("click", event => {

        if (!widget.contains(event.target)) {

            setMenu(false);
        }
    });

    // Fechar menu pressionando ESC

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && !menu.hidden) {

            setMenu(false);

            emblem.focus();
        }
    });

    // Sincronizar aparência inicial

   
// Sincronizar aparência inicial
updateSoundUI();

// Inicialização automática inteligente
let restoringAudio = false;

async function restoreAudio() {

    if (
        restoringAudio ||
        ImperialSound.isEnabled() ||
        ImperialSound.getPreference() !== true
    ) {
        return;
    }

    restoringAudio = true;
    toggle.disabled = true;

    try {

        await ImperialSound.start();

    } finally {

        restoringAudio = false;
        toggle.disabled = false;

        updateSoundUI();
    }
}

// Recuperar preferência do visitante
if (ImperialSound.getPreference() === true) {

    restoreAudio();
}

// Retomar áudio após interação autorizada
function resumeAudio(event) {

    if (!event.isTrusted) return;

    if (widget.contains(event.target)) return;

    if (event.key === "Escape") return;

    if (event.repeat) return;

    restoreAudio();
}

document.addEventListener("click", resumeAudio);
document.addEventListener("keydown", resumeAudio);


// ==========================================
// OS ECOS DA FORTALEZA
// Convite de ambientação imperial
// ==========================================

const invitation = document.getElementById(
    "imperial-sound-invitation"
);

const invitationAccept = document.getElementById(
    "imperial-invitation-accept"
);

const invitationDecline = document.getElementById(
    "imperial-invitation-decline"
);

if (invitation && invitationAccept && invitationDecline) {

    // Exibir convite somente para novos visitantes

    if (ImperialSound.getPreference() === null) {

        invitation.showModal();
    }


    // Despertar a Fortaleza

    invitationAccept.addEventListener("click", async () => {

        invitationAccept.disabled = true;
        invitationDecline.disabled = true;

        try {

            await ImperialSound.start();

        } finally {

            updateSoundUI();

            invitation.close();

            invitationAccept.disabled = false;
            invitationDecline.disabled = false;
        }
    });


    // Prosseguir em silêncio

    invitationDecline.addEventListener("click", () => {

        ImperialSound.stop();

        updateSoundUI();

        invitation.close();
    });


    // Respeitar o silêncio ao pressionar ESC

    invitation.addEventListener("cancel", event => {

        event.preventDefault();

        if (invitationAccept.disabled) return;

        ImperialSound.stop();

        updateSoundUI();

        invitation.close();
    });
}


    console.log("👑 Brasão Sonoro Imperial conectado.");

}

// Inicializar interface

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeImperialSoundUI
    );

} else {

    initializeImperialSoundUI();
}
