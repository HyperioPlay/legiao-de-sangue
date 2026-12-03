import { observarAutenticacao, verificarIdentidade, redefinirSenha, sair } from './auth.js';
const form = document.getElementById('reset-form');
const status = document.getElementById('reset-status');
const exit = document.getElementById('reset-exit');
let authorized = false, changed = false, busy = false;
function message(text) { status.textContent = text; }
function hide() { form.hidden = true; form.style.display = 'none'; }
const timer = setTimeout(() => { if (!authorized) message('Link inválido, expirado ou já utilizado. Solicita uma nova recuperação.'); }, 12000);
observarAutenticacao((event, session) => {
    if (event === 'PASSWORD_RECOVERY' && session) {
        setTimeout(async () => {
            try {
                const {data,error} = await verificarIdentidade();
                if (error || data.user?.id !== session.user.id) throw Error();
                authorized = true; clearTimeout(timer);
                form.hidden = false; form.style.display = 'flex';
                message('Identidade verificada. Estabelece tua nova senha.');
            } catch { message('Não foi possível validar teu link. Solicita outro.'); }
        }, 0);
    }
    if (event === 'SIGNED_OUT') { authorized = false; hide(); }
});
async function finish() {
    const {error} = await sair();
    if (error) throw error;
    location.replace('./login.html');
}
exit.addEventListener('click', async () => {
    if (busy) return;
    try { if (authorized || changed) await finish(); else location.replace('./login.html'); }
    catch { message('Não foi possível encerrar a sessão. Tente novamente.'); }
});
form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!authorized || busy || changed) return;
    const password = document.getElementById('new-password').value;
    if (password !== document.getElementById('confirm-password').value) return message('As senhas não coincidem.');
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9\s]/.test(password)) return message('A senha precisa cumprir todos os requisitos.');
    busy = true; exit.disabled = true; form.querySelector('button').disabled = true;
    try {
        const {error} = await redefinirSenha(password);
        if (error) { message('Não foi possível alterar a senha. Escolhe uma senha nova ou solicita outro link.'); return; }
        changed = true; form.reset(); hide(); message('Senha restaurada. Encerrando a sessão de recuperação...');
        await finish();
    } catch { message(changed ? 'Senha alterada. Clique em Retomar o login para encerrar a sessão.' : 'Falha na comunicação. Tente novamente.'); }
    finally { busy = false; exit.disabled = false; form.querySelector('button').disabled = false; }
});
