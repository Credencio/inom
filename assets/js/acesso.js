// Senha própria do painel de Gestão. Guarda-se só o resultado PBKDF2 (sal + hash), nunca a senha.
import { S } from "./estado.js";
import { h, icone } from "./util.js";

const ITER = 210000;
const CHAVE = "portal_gestao_ok";
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export const temSenha = () => !!(S.cfg.acesso && S.cfg.acesso.hash && S.cfg.acesso.sal);
export const criptoDisponivel = () => !!(window.crypto && crypto.subtle);

async function derivar(senha, sal, iter) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: iter }, base, 256);
  return b64(bits);
}
export async function definirSenha(senha) {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  S.cfg.acesso = { sal: b64(sal), hash: await derivar(senha, sal, ITER), iter: ITER, alterada: new Date().toISOString().slice(0, 10) };
  marcar();
}
export function retirarSenha() { delete S.cfg.acesso; try { sessionStorage.removeItem(CHAVE); } catch (e) {} }
async function confere(senha) {
  const a = S.cfg.acesso;
  return (await derivar(senha, deB64(a.sal), a.iter || ITER)) === a.hash;
}
function marcar() { try { sessionStorage.setItem(CHAVE, S.cfg.acesso?.hash || ""); } catch (e) {} }
export function sessaoAberta() {
  if (!temSenha()) return true;
  try { return sessionStorage.getItem(CHAVE) === S.cfg.acesso.hash; } catch (e) { return false; }
}
export function terminarSessao() { try { sessionStorage.removeItem(CHAVE); } catch (e) {} }

// Pede a senha; resolve true quando está certa, false se a pessoa desistir
let falhas = 0;
export function pedirSenha() {
  if (sessaoAberta()) return Promise.resolve(true);
  return new Promise(res => {
    const campo = h("input", { type: "password", autocomplete: "current-password", placeholder: "Senha da Gestão", "aria-label": "Senha da Gestão" });
    const erro = h("p", { class: "acesso-erro", role: "alert" });
    const entrar = h("button", { class: "btn primario", type: "submit" }, "Entrar");
    const fundo = h("div", { class: "modal-fundo" });
    const fechar = ok => { fundo.remove(); res(ok); };
    const form = h("form", { class: "acesso-form", onsubmit: async e => {
      e.preventDefault();
      if (!campo.value) return;
      if (!criptoDisponivel()) { erro.textContent = "Este navegador não consegue verificar a senha (abra o portal pelo endereço https)."; return; }
      entrar.disabled = true; erro.textContent = "A verificar…";
      const ok = await confere(campo.value);
      if (ok) { falhas = 0; marcar(); fechar(true); return; }
      falhas++;
      const espera = Math.min(30, 2 ** (falhas - 1));   // 1, 2, 4, 8… segundos entre tentativas
      erro.textContent = `Senha errada. Pode tentar de novo dentro de ${espera} s.`;
      campo.value = "";
      setTimeout(() => { entrar.disabled = false; erro.textContent = "Senha errada. Tente de novo."; campo.focus(); }, espera * 1000);
    } },
      h("div", { class: "acesso-ic" }, icone("escudo", 26)),
      h("h3", {}, "Gestão do portal"),
      h("p", { class: "suave" }, "Introduza a senha de administração para abrir o painel de Gestão."),
      campo, erro,
      h("div", { class: "modal-pe" }, h("button", { class: "btn", type: "button", onclick: () => fechar(false) }, "Cancelar"), entrar));
    fundo.append(h("div", { class: "modal acesso", role: "dialog", "aria-modal": "true", "aria-label": "Senha da Gestão" }, h("div", { class: "modal-corpo" }, form)));
    fundo.addEventListener("keydown", e => { if (e.key === "Escape") fechar(false); });
    document.body.append(fundo);
    setTimeout(() => campo.focus(), 50);
  });
}
