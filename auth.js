import { supabase } from './supabase.js';

// Cadastro de novos membros
export async function cadastrar(email, senha, username) {
    return await supabase.auth.signUp({
        email: email,
        password: senha,
        options: {
            emailRedirectTo: new URL(
                './login.html',
                window.location.href
            ).href,
            data: {
                username: username
            }
        }
    });
}

// Login de membros
export async function entrar(email, senha) {
    return await supabase.auth.signInWithPassword({
        email: email,
        password: senha
    });
}

// Logout de membros
export async function sair() {
    return await supabase.auth.signOut();
}

// Consultar sessão atual
export async function verificarSessao() {
    return await supabase.auth.getSession();
}

// Verificação de identidade junto ao servidor de autenticação.
export async function verificarIdentidade() {
    return await supabase.auth.getUser();
}

export function observarAutenticacao(callback) {
    return supabase.auth.onAuthStateChange(callback);
}

// Recuperação de acesso
export async function solicitarRecuperacao(email) {
    return supabase.auth.resetPasswordForEmail(email, {
        redirectTo: new URL('./recuperar.html', window.location.href).href
    });
}
export async function redefinirSenha(senha) {
    return supabase.auth.updateUser({ password: senha });
}
