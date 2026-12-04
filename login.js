
import { verificarRequisitos } from './forja.js';
import { cadastrar, entrar, verificarIdentidade, solicitarRecuperacao } from './auth.js';

// ==========================================
// LEGIÃO DE SANGUE
// CONTROLADOR DE AUTENTICAÇÃO IMPERIAL
// ==========================================

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const loginStatus = document.getElementById('login-status');
const registerStatus = document.getElementById('register-status');

// Exibir mensagens do sistema
function mensagem(elemento, texto, sucesso = false) {
    elemento.textContent = texto;
    elemento.style.color = sucesso ? '#d4af37' : '#e57373';
}

// ==========================================
// RECRUTAMENTO IMPERIAL
// ==========================================

registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const username = document.getElementById('register-username').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const senha = document.getElementById('register-password').value;

    const botao = registerForm.querySelector('button[type="submit"]');

    if (!username || !email || !Object.values(verificarRequisitos(senha)).every(Boolean)) {
        mensagem(registerStatus, 'Preencha todos os campos e cumpra os requisitos da Forja.');
        window.ImperialSound?.play('error');
        return;
    }

    if (botao.disabled) return;
    botao.disabled = true;
    botao.textContent = 'Registrando juramento...';

    mensagem(registerStatus, 'O Império está processando teu juramento.', true);

    try {
        const { data, error } = await cadastrar(email, senha, username);

        if (error) {
            console.error(
    'Falha no recrutamento:',
    error.code,
    error.status,
    error.message
);
            mensagem(registerStatus, 'Não foi possível concluir o recrutamento. Verifique os dados ou tente novamente mais tarde.');
            return;
        }

        if (data.session) {
            mensagem(registerStatus, 'Cadastro realizado com sucesso.', true);
        } else {
            mensagem(registerStatus, 'Se o cadastro for elegível, receberás o Juramento de Sangue por e-mail. Verifica também a caixa de spam.', true);
        }

        document.querySelector('.imperial-mail-dialog').showModal();
        registerForm.reset();

    } catch (error) {
        mensagem(registerStatus, 'Falha na comunicação com a Fortaleza. Tente novamente.');
    } finally {
        botao.disabled = false;
        botao.textContent = 'Jurar Lealdade';
    }
});

// ==========================================
// ACESSO À FORTALEZA
// ==========================================

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const senha = document.getElementById('login-password').value;

    const botao = loginForm.querySelector('button[type="submit"]');

    if (botao.disabled) return;
    botao.disabled = true;
    botao.textContent = 'Verificando identidade...';

    mensagem(loginStatus, 'O Sistema de Defesa Imperial está verificando tua identidade.', true);

    try {
        const { data, error } = await entrar(email, senha);

        if (error) {
            if (error.code === 'email_not_confirmed') {
                mensagem(loginStatus, 'Teu juramento ainda não foi confirmado. Verifica teu e-mail.');
            } else {
                mensagem(loginStatus, 'Acesso negado. Verifique suas credenciais ou tente novamente mais tarde.');
            }
            return;
        }

        if (data.session) {
            mensagem(loginStatus, 'Identidade confirmada. Bem-vindo à Fortaleza, guerreiro!', true);

            setTimeout(() => {
                window.location.replace('./index.html');
            }, 1500);
        }

    } catch (error) {
        mensagem(loginStatus, 'Falha na comunicação com a Fortaleza. Tente novamente.');
    } finally {
        botao.disabled = false;
        botao.textContent = 'Entrar na Fortaleza';
    }
});

console.log('Sistema de Autenticação Imperial carregado.');


// AUTENTICAÇÃO IMPERIAL V2 — interface e orientação
const visitKey = 'imperialAuthVisited';
let returning = false;
try {
    returning = localStorage.getItem(visitKey) === 'true';
    localStorage.setItem(visitKey, 'true');
} catch { /* Navegação privada ou armazenamento indisponível. */ }
const guidance = document.getElementById('imperial-guidance');
const guidanceTitle = document.getElementById('guidance-title');
const guidanceText = document.getElementById('guidance-text');
const tips = {
    'recovery-email': ['Recupera tua identidade', 'Utilize o e-mail informado durante teu recrutamento. Verifica também a caixa de spam.'],
    'register-username': ['Sua identidade na Fortaleza', 'Utilize um apelido, nickname ou nome pelo qual gostarias de ser chamado por teus irmãos de guerra. Evite teu nome real ou informações pessoais.\n\nExemplos: Dark Knight, Shadow Blade, Guerreiro Sombrio.'],
    'register-email': ['Teu endereço de e-mail', 'Utilize um e-mail válido ao qual tenhas acesso.\n\nProvedores planejados: Gmail, Outlook, Hotmail, Yahoo, Proton Mail, iCloud, Tuta, AOL, GMX, Mail.com e Zoho.'],
    'register-password': ['Protege tua identidade', 'Mínimo de 8 caracteres, com letras maiúsculas, minúsculas, números e símbolos especiais.\n\nRecomendado: 16 a 20 caracteres ou mais. Nunca reutilize uma senha de outra conta.'],
    'login-email': ['Teu e-mail de acesso', 'Utilize o mesmo endereço de e-mail informado durante teu recrutamento.'],
    'login-password': ['Tua senha de acesso', 'Utilize a senha definida durante teu recrutamento. Nunca compartilhe tua senha com outros guerreiros.']
};
let activeMode;
function showMode(mode) {
    activeMode = mode;
    document.getElementById('recovery-panel').hidden = mode !== 'recovery';
    document.getElementById('login-panel').hidden = mode !== 'login';
    document.getElementById('register-panel').hidden = mode !== 'register';
    guidance.hidden = true;
}
document.querySelectorAll('[data-mode]').forEach(button => {
    button.addEventListener('click', () => {
        showMode(button.dataset.mode);
        document.getElementById(button.dataset.mode + '-panel').querySelector('input').focus();
    });
});
Object.entries(tips).forEach(([id, [title, text]]) => {
    const field = document.getElementById(id);
    field.addEventListener('focus', () => {
        guidanceTitle.textContent = title;
        guidanceText.textContent = text;
        guidance.hidden = false;
    });
    field.addEventListener('blur', () => { guidance.hidden = true; });
});
showMode(returning ? 'login' : 'register');

// Uma sessão válida não precisa de novo login.
async function conferirEntrada() {
    try {
        const { data, error } = await verificarIdentidade();
        if (activeMode !== 'recovery' && !error && data.user?.email_confirmed_at) window.location.replace('./index.html');
    } catch { /* Permite nova autenticação se a verificação falhar. */ }
}
window.addEventListener('pageshow', conferirEntrada);

const recoveryForm = document.getElementById('recovery-form');
recoveryForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = recoveryForm.querySelector('button');
    const status = document.getElementById('recovery-status');
    if (button.disabled) return;
    button.disabled = true;
    try {
        const { error } = await solicitarRecuperacao(document.getElementById('recovery-email').value.trim());
        if (error && (error.status === 429 || error.status >= 500)) {
            mensagem(status, 'Aguarda alguns instantes antes de tentar novamente.');
        } else {
            mensagem(status, 'Se o endereço estiver cadastrado e elegível, receberás um link de recuperação. Verifica também o spam.', true);
        }
    } catch { mensagem(status, 'Falha na comunicação. Tente novamente.'); }
    finally { button.disabled = false; }
});

// ==========================================
// LEGIÃO DE SANGUE
// FORJA V2 - VISIBILIDADE DA SENHA
// ==========================================

const senhaImperial = document.getElementById('register-password');

const olhoImperial = document.getElementById('register-password-toggle');

function alterarVisibilidadeImperial(visivel) {

    senhaImperial.type = visivel ? 'text' : 'password';

    const texto = visivel ? 'Ocultar senha' : 'Mostrar senha';

    olhoImperial.setAttribute('aria-label', texto);
    olhoImperial.setAttribute('aria-pressed', String(visivel));
    olhoImperial.title = texto;

    olhoImperial.innerHTML = `
        <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
            <circle cx="12" cy="12" r="3"/>

            ${visivel ? '<path d="M3 3L21 21"/>' : ''}
        </svg>
    `;
}

if (senhaImperial && olhoImperial) {

    olhoImperial.addEventListener('click', () => {

        const mostrar = senhaImperial.type === 'password';

        alterarVisibilidadeImperial(mostrar);

    });

    senhaImperial.form?.addEventListener('reset', () => {

        alterarVisibilidadeImperial(false);

    });

}

// ==========================================
// LEGIÃO DE SANGUE
// VISIBILIDADE DA SENHA - LOGIN IMPERIAL
// ==========================================

const senhaLoginImperial = document.getElementById('login-password');

const olhoLoginImperial = document.getElementById('login-password-toggle');

function alterarVisibilidadeLogin(visivel) {

    senhaLoginImperial.type = visivel ? 'text' : 'password';

    const texto = visivel ? 'Ocultar senha' : 'Mostrar senha';

    olhoLoginImperial.setAttribute('aria-label', texto);
    olhoLoginImperial.setAttribute('aria-pressed', String(visivel));
    olhoLoginImperial.title = texto;

    olhoLoginImperial.innerHTML = `
        <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
            <circle cx="12" cy="12" r="3"/>

            ${visivel ? '<path d="M3 3L21 21"/>' : ''}
        </svg>
    `;
}

if (senhaLoginImperial && olhoLoginImperial) {

    olhoLoginImperial.addEventListener('click', () => {

        alterarVisibilidadeLogin(
            senhaLoginImperial.type === 'password'
        );

    });

    loginForm.addEventListener('submit', () => {
        alterarVisibilidadeLogin(false);
    });

    loginForm.addEventListener('reset', () => {
        alterarVisibilidadeLogin(false);
    });

    document.querySelectorAll('[data-mode]').forEach(botao => {
        botao.addEventListener('click', () => {
            alterarVisibilidadeLogin(false);
        });
    });

}

// ==========================================
// LEGIÃO DE SANGUE
// FORJA V2 - COPIAR SENHA
// ==========================================

const botaoCopiarForja = document.getElementById('forja-copiar');
const campoSenhaForja = document.getElementById('register-password');
const statusCopiaForja = document.getElementById('forja-copia-status');

let temporizadorCopiaForja;

if (botaoCopiarForja && campoSenhaForja && statusCopiaForja) {

    botaoCopiarForja.addEventListener('click', async () => {

        clearTimeout(temporizadorCopiaForja);

        if (!campoSenhaForja.value) {
            statusCopiaForja.textContent = 'Forje ou digite uma senha primeiro.';
            statusCopiaForja.style.color = '#e57373';
            return;
        }

        try {

            await navigator.clipboard.writeText(campoSenhaForja.value);

            statusCopiaForja.textContent = '✓ Senha copiada com sucesso!';
            statusCopiaForja.style.color = '#43d47b';

        } catch {

            statusCopiaForja.textContent = 'Não foi possível copiar. Utilize o olhinho e copie manualmente.';
            statusCopiaForja.style.color = '#e57373';

        }

        temporizadorCopiaForja = setTimeout(() => {
            statusCopiaForja.textContent = '';
        }, 5000);

    });

    campoSenhaForja.addEventListener('input', () => {
        statusCopiaForja.textContent = '';
    });

    registerForm.addEventListener('reset', () => {
        clearTimeout(temporizadorCopiaForja);
        statusCopiaForja.textContent = '';
    });

}