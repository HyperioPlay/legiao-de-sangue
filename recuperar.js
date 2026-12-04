import {
    observarAutenticacao,
    verificarIdentidade,
    redefinirSenha,
    sair
} from './auth.js';

// ==========================================
// LEGIÃO DE SANGUE
// SISTEMA DE RECUPERAÇÃO IMPERIAL V2
// ==========================================

const form = document.getElementById('reset-form');
const status = document.getElementById('reset-status');
const exit = document.getElementById('reset-exit');

const botaoEnviar = form.querySelector('button[type="submit"]');

let authorized = false;
let changed = false;
let busy = false;

// ==========================================
// VISIBILIDADE DAS SENHAS
// ==========================================

function configurarOlhinho(campoId, botaoId, descricao) {

    const campo = document.getElementById(campoId);
    const botao = document.getElementById(botaoId);

    if (!campo || !botao) return;

    function alterarVisibilidade(visivel) {

        campo.type = visivel ? 'text' : 'password';

        const texto = visivel
            ? `Ocultar ${descricao}`
            : `Mostrar ${descricao}`;

        botao.setAttribute('aria-label', texto);
        botao.setAttribute('aria-pressed', String(visivel));
        botao.title = texto;

        botao.innerHTML = `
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

    botao.addEventListener('click', () => {
        alterarVisibilidade(campo.type === 'password');
    });

    form.addEventListener('submit', () => {
        alterarVisibilidade(false);
    });

    form.addEventListener('reset', () => {
        alterarVisibilidade(false);
    });

    exit.addEventListener('click', () => {
        alterarVisibilidade(false);
    });

    return () => alterarVisibilidade(false);
}

const ocultarNovaSenha = configurarOlhinho(
    'new-password',
    'new-password-toggle',
    'nova senha'
);

const ocultarConfirmacao = configurarOlhinho(
    'confirm-password',
    'confirm-password-toggle',
    'confirmação da senha'
);

// ==========================================
// SISTEMA DE MENSAGENS
// ==========================================

function message(text) {
    status.textContent = text;
}

function hide() {

    ocultarNovaSenha?.();
    ocultarConfirmacao?.();

    form.hidden = true;
    form.style.display = 'none';
}

// ==========================================
// VALIDAÇÃO DO LINK DE RECUPERAÇÃO
// ==========================================

const timer = setTimeout(() => {

    if (!authorized) {
        message(
            'Link inválido, expirado ou já utilizado. Solicita uma nova recuperação.'
        );
    }

}, 12000);

observarAutenticacao((event, session) => {

    if (event === 'PASSWORD_RECOVERY' && session) {

        setTimeout(async () => {

            try {

                const { data, error } =
                    await verificarIdentidade();

                if (error || data.user?.id !== session.user.id) {
                    throw Error();
                }

                authorized = true;

                clearTimeout(timer);

                form.hidden = false;
                form.style.display = 'flex';

                message(
                    'Identidade verificada. Estabelece tua nova senha.'
                );

            } catch {

                message(
                    'Não foi possível validar teu link. Solicita outro.'
                );

            }

        }, 0);

    }

    if (event === 'SIGNED_OUT') {

        authorized = false;
        form.reset();
        hide();

    }

});

// ==========================================
// ENCERRAMENTO DA SESSÃO
// ==========================================

async function finish() {

    const { error } = await sair();

    if (error) throw error;

    location.replace('./login.html');

}

exit.addEventListener('click', async () => {

    if (busy) return;

    try {

        if (authorized || changed) {
            await finish();
        } else {
            location.replace('./login.html');
        }

    } catch {

        message(
            'Não foi possível encerrar a sessão. Tente novamente.'
        );

    }

});

// ==========================================
// REDEFINIÇÃO DA SENHA
// ==========================================

form.addEventListener('submit', async event => {

    event.preventDefault();

    if (!authorized || busy || changed) return;

    const password =
        document.getElementById('new-password').value;

    const confirmacao =
        document.getElementById('confirm-password').value;

    if (password !== confirmacao) {
        return message('As senhas não coincidem.');
    }

    if (
        password.length < 8 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password) ||
        !/[0-9]/.test(password) ||
        !/[^A-Za-z0-9\s]/.test(password)
    ) {
        return message(
            'A senha precisa cumprir todos os requisitos.'
        );
    }

    busy = true;

    exit.disabled = true;
    botaoEnviar.disabled = true;

    try {

        const { error } = await redefinirSenha(password);

        if (error) {

            message(
                'Não foi possível alterar a senha. Escolhe uma senha nova ou solicita outro link.'
            );

            return;

        }

        changed = true;

        form.reset();
        hide();

        message(
            'Senha restaurada. Encerrando a sessão de recuperação...'
        );

        await finish();

    } catch {

        message(
            changed
                ? 'Senha alterada. Clique em Retomar o login para encerrar a sessão.'
                : 'Falha na comunicação. Tente novamente.'
        );

    } finally {

        busy = false;

        exit.disabled = false;
        botaoEnviar.disabled = false;

    }

});

console.log('Sistema de Recuperação Imperial V2 carregado.');