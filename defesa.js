import { verificarIdentidade, observarAutenticacao, sair } from './auth.js';
const content = document.getElementById('fortaleza-content');
const status = document.getElementById('gate-status');
const dialog = document.getElementById('logout-dialog');
const confirm = document.getElementById('logout-confirm');
const cancel = document.getElementById('logout-cancel');
let generation = 0, leaving = false, initialized = false, busy = false;
function lock() {
    content.hidden = true;
    content.inert = true;
    status.hidden = false;
    document.getElementById('ambient').pause();
}
function redirect() {
    leaving = true;
    ++generation;
    lock();
    if (dialog.open) dialog.close();
    location.replace('./login.html');
}
async function check() {
    if (leaving || busy) return;
    const current = ++generation;
    lock();
    try {
        const { data, error } = await verificarIdentidade();
        if (current !== generation || leaving) return;
        if (error || !data.user?.email_confirmed_at) { redirect(); return; }
        if (!initialized) {
            await import('./app.js');
            initialized = true;
        }
        if (current !== generation || leaving) return;
        content.hidden = false;
        content.inert = false;
        status.hidden = true;
    } catch { if (current === generation) redirect(); }
}
observarAutenticacao((event) => {
    if (event === 'SIGNED_OUT') redirect();
});
window.addEventListener('pagehide', () => { ++generation; lock(); });
window.addEventListener('pageshow', check);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check();
});
document.getElementById('logout-open').addEventListener('click', () => {
    document.getElementById('logout-status').textContent = '';
    dialog.showModal();
});
cancel.addEventListener('click', () => dialog.close());
dialog.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
confirm.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    ++generation;
    confirm.disabled = cancel.disabled = true;
    try {
        const { error } = await sair();
        if (error) throw error;
        redirect();
    } catch {
        document.getElementById('logout-status').textContent = 'Não foi possível encerrar tua sessão. Tente novamente.';
    } finally {
        busy = false;
        confirm.disabled = cancel.disabled = false;
    }
});
