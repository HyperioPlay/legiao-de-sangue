
/* ==========================================
   LEGIÃO DE SANGUE
   FORJA DE SENHAS LENDÁRIAS
   Motor de segurança imperial
========================================== */

const NIVEIS_FORJA = [
    {
        nome: 'Fraca',
        cor: '#e33d3d',
        mensagem: 'Tua defesa está vulnerável.'
    },
    {
        nome: 'Em evolução',
        cor: '#ed8b32',
        mensagem: 'Tua defesa começa a tomar forma.'
    },
    {
        nome: 'Resistente',
        cor: '#e3c84c',
        mensagem: 'Tua defesa está ganhando resistência.'
    },
    {
        nome: 'Forte',
        cor: '#43d47b',
        mensagem: 'Uma defesa digna de um guerreiro.'
    },
    {
        nome: 'Lendária',
        cor: '#ffb53d',
        mensagem: 'Uma senha digna das lendas do Império!'
    }
];

/* REQUISITOS IMPERIAIS */

export function verificarRequisitos(senha) {
    return {
        comprimento: senha.length >= 8,
        maiuscula: /[A-Z]/.test(senha),
        minuscula: /[a-z]/.test(senha),
        numero: /[0-9]/.test(senha),
        simbolo: /[^A-Za-z0-9\s]/.test(senha)
    };
}

/* AVALIAÇÃO DE SEGURANÇA */

export function avaliarSenha(senha, dadosPessoais = []) {
    const requisitos = verificarRequisitos(senha);

    const requisitosAtendidos =
        Object.values(requisitos).every(Boolean);

    if (!senha) {
        return {
            nivel: -1,
            nome: 'Aguardando',
            cor: '#79552c',
            mensagem: 'A Forja aguarda tua criação.',
            requisitos,
            requisitosAtendidos
        };
    }

    if (typeof window.zxcvbn !== 'function') {
        return {
            nivel: -1,
            nome: 'Avaliação indisponível',
            cor: '#79552c',
            mensagem: 'O avaliador ainda não foi carregado.',
            requisitos,
            requisitosAtendidos
        };
    }

    const resultado = window.zxcvbn(
        senha,
        dadosPessoais.filter(Boolean)
    );

    let nivel = resultado.score;

    if (!requisitosAtendidos) {
        nivel = Math.min(nivel, 1);
    }

    if (senha.length < 16) {
        nivel = Math.min(nivel, 3);
    }

    return {
        nivel,
        ...NIVEIS_FORJA[nivel],
        requisitos,
        requisitosAtendidos
    };
}

/* GERADOR CRIPTOGRÁFICO IMPERIAL */

function numeroSeguro(limite) {
    const dados = new Uint32Array(1);

    const maximo =
        Math.floor(4294967296 / limite) * limite;

    do {
        crypto.getRandomValues(dados);
    } while (dados[0] >= maximo);

    return dados[0] % limite;
}

export function gerarSenhaImperial(tamanho = 24) {
    if (
        !Number.isInteger(tamanho) ||
        tamanho < 16 ||
        tamanho > 128
    ) {
        throw new Error('Comprimento de senha inválido.');
    }

    const maiusculas = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const minusculas = 'abcdefghijklmnopqrstuvwxyz';
    const numeros = '0123456789';
    const simbolos = '!@#$%&*+-=?_';

    const caracteres =
        maiusculas + minusculas + numeros + simbolos;

    let senha;

    do {
        senha = '';

        for (let i = 0; i < tamanho; i++) {
            senha += caracteres[
                numeroSeguro(caracteres.length)
            ];
        }

    } while (
        !Object.values(
            verificarRequisitos(senha)
        ).every(Boolean)
    );

    return senha;
}

console.log('Forja de Senhas Lendárias carregada.');
/* INTEGRAÇÃO VISUAL DA FORJA */

function iniciarForja() {
    const forja = document.getElementById('forja-senhas');
    const senha = document.getElementById('register-password');
    const gerar = document.getElementById('forja-gerar');

    if (!forja || !senha || !gerar) return;

    const classificacao = document.getElementById(
        'forja-classificacao'
    );

    const mensagem = document.getElementById(
        'forja-mensagem'
    );

    const segmentos = forja.querySelectorAll(
        '.forja-segmento'
    );

    const requisitos = forja.querySelectorAll(
        '[data-requisito]'
    );

    const nickname = document.getElementById(
        'register-username'
    );

    const email = document.getElementById(
        'register-email'
    );

    function atualizarForja() {
        const resultado = avaliarSenha(senha.value, [
            nickname?.value,
            email?.value,
            email?.value.split('@')[0],
            'BloodCrown',
            'Legião de Sangue'
        ]);

        const nivelAnterior = Number(forja.dataset.nivel);
        forja.dataset.nivel = resultado.nivel;
        if (nivelAnterior !== resultado.nivel) {
            criarFaiscas(resultado.nivel);
            if (resultado.nivel === 4) {
                celebrarSenhaLendaria();
                tocarForja('gate');
            } else if (resultado.nivel === 3 && nivelAnterior < 3) {
                tocarForja('seal');
            }
        }

        classificacao.textContent = resultado.nome;
        mensagem.textContent = resultado.mensagem;

        segmentos.forEach((segmento, indice) => {
            segmento.classList.toggle(
                'ativo',
                indice <= resultado.nivel
            );
        });

        requisitos.forEach(item => {
            const requisito = item.dataset.requisito;

            item.classList.toggle(
                'cumprido',
                Boolean(resultado.requisitos[requisito])
            );
        });
    }

    senha.addEventListener('input', atualizarForja);

    nickname?.addEventListener('input', atualizarForja);
    email?.addEventListener('input', atualizarForja);

    gerar.addEventListener('click', () => {
        try {
            senha.value = gerarSenhaImperial(24);
            senha.dispatchEvent(new Event('input', { bubbles: true }));
        } catch {
            mensagem.textContent = 'Não foi possível gerar a senha. Tente novamente.';
        }
    });

    senha.form?.addEventListener('reset', () => {
        setTimeout(atualizarForja, 0);
    });

    atualizarForja();
}

/* MOTOR DE PARTÍCULAS IMPERIAIS */

function criarFaiscas(nivel) {
    const particulas = document.getElementById(
        'forja-particulas'
    );

    if (!particulas) return;

    particulas.replaceChildren();

    if (nivel < 0) return;

    if (
        window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
    ) return;

    const quantidades = [5, 10, 15, 22, 35];
    const quantidade = quantidades[nivel] || 0;

    for (let i = 0; i < quantidade; i++) {
        const faisca = document.createElement('span');

        faisca.className = 'forja-faisca';

        faisca.style.setProperty(
            '--x',
            `${Math.random() * 100}%`
        );

        faisca.style.setProperty(
            '--tamanho',
            `${1 + Math.random() * 3}px`
        );

        faisca.style.setProperty(
            '--duracao',
            `${1.5 + Math.random() * 2}s`
        );

        faisca.style.setProperty(
            '--atraso',
            `${-Math.random() * 3}s`
        );

        faisca.style.setProperty(
            '--desvio',
            `${Math.random() * 60 - 30}px`
        );

        particulas.appendChild(faisca);
    }
}

/* CELEBRAÇÃO IMPERIAL */
let temporizadorCelebracao;
let temporizadorEncerramento;
function tocarForja(nome) {
    try { window.ImperialSound?.play(nome); } catch { /* Áudio opcional. */ }
}
function celebrarSenhaLendaria() {
    const celebracao = document.getElementById('celebracao-lendaria');
    if (!celebracao) return;
    const faiscas = celebracao.querySelector('.celebracao-faiscas');
    clearTimeout(temporizadorCelebracao);
    clearTimeout(temporizadorEncerramento);
    celebracao.classList.remove('encerrando');
    faiscas?.replaceChildren();
    if (faiscas && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (let i = 0; i < 60; i++) {
            const faisca = document.createElement('span');
            faisca.className = 'forja-faisca';
            faisca.style.setProperty('--x', `${Math.random() * 100}%`);
            faisca.style.setProperty('--tamanho', `${2 + Math.random() * 4}px`);
            faisca.style.setProperty('--duracao', `${1.5 + Math.random() * 3}s`);
            faisca.style.setProperty('--atraso', `${-Math.random() * 3}s`);
            faisca.style.setProperty('--desvio', `${Math.random() * 160 - 80}px`);
            faiscas.appendChild(faisca);
        }
    }
    celebracao.hidden = false;
    temporizadorCelebracao = setTimeout(() => {
        celebracao.classList.add('encerrando');
        temporizadorEncerramento = setTimeout(() => {
            celebracao.hidden = true;
            celebracao.classList.remove('encerrando');
            faiscas?.replaceChildren();
        }, 700);
    }, 3300);
}

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        iniciarForja
    );
} else {
    iniciarForja();
}