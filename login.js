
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

    if (!username || !email || senha.length < 8) {
        mensagem(registerStatus, 'Preencha corretamente todos os campos.');
        return;
    }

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
