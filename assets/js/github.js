// Ligação ao repositório GitHub (para publicar a partir da Gestão). O token fica só nesta sessão do navegador.
import { S } from "./estado.js";

const CH = "portal_github_token";
export const token = () => sessionStorage.getItem(CH) || "";
export const definirToken = t => t ? sessionStorage.setItem(CH, t.trim()) : sessionStorage.removeItem(CH);

export function repo() {
  const g = S.cfg.github || {};
  let { owner, repo: nome, branch } = g;
  if ((!owner || !nome) && /\.github\.io$/i.test(location.hostname)) {
    owner = owner || location.hostname.split(".")[0];
    nome = nome || (location.pathname.split("/").filter(Boolean)[0] || `${owner}.github.io`);
  }
  return { owner, repo: nome, branch: branch || "main" };
}
export const ligado = () => { const r = repo(); return !!(token() && r.owner && r.repo); };

async function api(caminho, opts = {}) {
  const r = await fetch("https://api.github.com" + caminho, {
    ...opts, headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token()}`, "X-GitHub-Api-Version": "2022-11-28", ...(opts.body ? { "Content-Type": "application/json" } : {}) }
  });
  if (!r.ok) {
    let m = ""; try { m = (await r.json()).message; } catch { /* */ }
    throw new Error(`GitHub ${r.status}: ${m || r.statusText}${r.status === 401 ? " (token inválido ou expirado)" : r.status === 404 ? " (repositório, ramo ou ficheiro não encontrado, ou o token não tem acesso)" : r.status === 403 ? " (o token não tem permissão de escrita em Contents)" : ""}`);
  }
  return r.status === 204 ? null : r.json();
}
const base = () => { const r = repo(); return `/repos/${encodeURIComponent(r.owner)}/${encodeURIComponent(r.repo)}`; };

export async function testar() {
  const r = repo();
  const info = await api(base());
  await api(`${base()}/branches/${encodeURIComponent(r.branch)}`);
  return { nome: info.full_name, escrita: !!(info.permissions && (info.permissions.push || info.permissions.admin)), pages: info.has_pages };
}

export const b64DeTexto = t => btoa(unescape(encodeURIComponent(t)));
export const textoDeB64 = b => decodeURIComponent(escape(atob(b.replace(/\n/g, ""))));

/** Um só commit com vários ficheiros. files: [{caminho, base64}] ou [{caminho, apagar:true}] */
export async function commit(files, mensagem) {
  const { branch } = repo();
  const ref = await api(`${base()}/git/ref/heads/${encodeURIComponent(branch)}`);
  const ultimo = await api(`${base()}/git/commits/${ref.object.sha}`);
  const arvore = [];
  for (const f of files) {
    if (f.apagar) { arvore.push({ path: f.caminho, mode: "100644", type: "blob", sha: null }); continue; }
    const blob = await api(`${base()}/git/blobs`, { method: "POST", body: JSON.stringify({ content: f.base64, encoding: "base64" }) });
    arvore.push({ path: f.caminho, mode: "100644", type: "blob", sha: blob.sha });
  }
  const tree = await api(`${base()}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: ultimo.tree.sha, tree: arvore }) });
  const novo = await api(`${base()}/git/commits`, { method: "POST", body: JSON.stringify({ message: mensagem, tree: tree.sha, parents: [ultimo.sha] }) });
  await api(`${base()}/git/refs/heads/${encodeURIComponent(branch)}`, { method: "PATCH", body: JSON.stringify({ sha: novo.sha }) });
  return novo.sha;
}

/** Lista todos os ficheiros do repositório */
export async function arvore() {
  const { branch } = repo();
  const ref = await api(`${base()}/git/ref/heads/${encodeURIComponent(branch)}`);
  const c = await api(`${base()}/git/commits/${ref.object.sha}`);
  const t = await api(`${base()}/git/trees/${c.tree.sha}?recursive=1`);
  return { commit: ref.object.sha, ficheiros: t.tree.filter(x => x.type === "blob"), truncado: t.truncated };
}
export async function blob(sha) { return (await api(`${base()}/git/blobs/${sha}`)).content; }
