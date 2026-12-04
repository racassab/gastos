// Cálculo do resumo mensal: o que cada pessoa deve e tem a receber em cada grupo.
// Mesma lógica de saldos do app (index.html).
const MOEDAS = { BRL: "BRL", USD: "USD", EUR: "EUR" };
const fmt = {};
export function dinheiro(v, moeda) {
  const c = MOEDAS[moeda] || "BRL";
  fmt[c] = fmt[c] || new Intl.NumberFormat("pt-BR", { style: "currency", currency: c });
  return fmt[c].format(v).replace(/ /g, " ");
}
function pagosDe(d) {
  if (d.pagos && typeof d.pagos === "object") return d.pagos;
  const o = {}; if (d.pagou) o[d.pagou] = Number(d.valor) || 0; return o;
}
export function saldos(g, despesas) {
  const b = {};
  (g.membros || []).forEach(u => { b[u] = 0; });
  despesas.forEach(d => {
    const s = d.tipo === "entrada" ? -1 : 1, pg = pagosDe(d), pt = d.partes || {};
    Object.keys(pg).forEach(u => { b[u] = (b[u] || 0) + s * (Number(pg[u]) || 0); });
    Object.keys(pt).forEach(u => { b[u] = (b[u] || 0) - s * (Number(pt[u]) || 0); });
  });
  Object.keys(b).forEach(u => { b[u] = Math.round(b[u] * 100) / 100; });
  return b;
}
export function sugerirAcertos(b) {
  const dev = [], cred = [], out = [];
  Object.keys(b).forEach(u => { if (b[u] < -0.004) dev.push({ u, v: -b[u] }); else if (b[u] > 0.004) cred.push({ u, v: b[u] }); });
  dev.sort((a, c) => c.v - a.v); cred.sort((a, c) => c.v - a.v);
  let i = 0, j = 0;
  while (i < dev.length && j < cred.length) {
    const v = Math.round(Math.min(dev[i].v, cred[j].v) * 100) / 100;
    if (v > 0) out.push({ de: dev[i].u, para: cred[j].u, v });
    dev[i].v -= v; cred[j].v -= v;
    if (dev[i].v < 0.005) i++;
    if (cred[j].v < 0.005) j++;
  }
  return out;
}
export function dividasPares(despesas) {
  const dv = {};
  const soma = (a, b, v) => { if (a === b || !(v > 0)) return; dv[a] = dv[a] || {}; dv[a][b] = (dv[a][b] || 0) + v; };
  despesas.forEach(d => {
    const V = Number(d.valor) || 0; if (!V) return;
    const pg = pagosDe(d), pt = d.partes || {};
    Object.keys(pt).forEach(u => Object.keys(pg).forEach(p => {
      const v = (Number(pt[u]) || 0) * (Number(pg[p]) || 0) / V;
      if (d.tipo === "entrada") soma(p, u, v); else soma(u, p, v);
    }));
  });
  const out = [], vistos = {};
  Object.keys(dv).forEach(a => Object.keys(dv[a]).forEach(b => {
    const k = [a, b].sort().join("|"); if (vistos[k]) return; vistos[k] = 1;
    const liq = Math.round(((dv[a][b] || 0) - ((dv[b] || {})[a] || 0)) * 100) / 100;
    if (liq > 0.004) out.push({ de: a, para: b, v: liq }); else if (liq < -0.004) out.push({ de: b, para: a, v: -liq });
  }));
  return out.sort((x, y) => y.v - x.v);
}
const nome = (g, u) => ((g.perfis || {})[u] || {}).nome || "alguém";
const primeiro = s => String(s).split(/\s+/)[0];

// grupos: [{id, ...dados, despesas: [...]}] → { uid: {title, body} }
export function montarResumos(grupos, mesNome) {
  const porPessoa = {};
  for (const g of grupos) {
    const lista = g.simplificar === false ? dividasPares(g.despesas) : sugerirAcertos(saldos(g, g.despesas));
    for (const a of lista) {
      for (const [u, tipo, outro] of [[a.de, "deve", a.para], [a.para, "recebe", a.de]]) {
        if (!(g.membros || []).includes(u)) continue;
        (porPessoa[u] = porPessoa[u] || []).push({ tipo, outro: primeiro(nome(g, outro)), v: a.v, grupo: g.nome || "grupo", moeda: g.moeda || "BRL" });
      }
    }
  }
  const out = {};
  for (const [u, itens] of Object.entries(porPessoa)) {
    const moedas = new Set(itens.map(i => i.moeda)), umaMoeda = moedas.size === 1 ? [...moedas][0] : null;
    const tot = t => itens.filter(i => i.tipo === t).reduce((s, i) => s + i.v, 0);
    const deve = tot("deve"), recebe = tot("recebe");
    let title;
    if (!umaMoeda) title = "Resumo dos seus grupos";
    else if (deve && recebe) title = `Você deve ${dinheiro(deve, umaMoeda)} e tem ${dinheiro(recebe, umaMoeda)} a receber`;
    else if (deve) title = `Você deve ${dinheiro(deve, umaMoeda)} nos grupos`;
    else title = `Você tem ${dinheiro(recebe, umaMoeda)} a receber nos grupos`;
    itens.sort((a, b) => (a.tipo === b.tipo ? b.v - a.v : a.tipo === "deve" ? -1 : 1));
    const frases = itens.map(i => i.tipo === "deve"
      ? `${dinheiro(i.v, i.moeda)} para ${i.outro} (${i.grupo})`
      : `${i.outro} te deve ${dinheiro(i.v, i.moeda)} (${i.grupo})`);
    const body = (frases.length > 4 ? frases.slice(0, 4).join(" · ") + ` · e mais ${frases.length - 4}` : frases.join(" · "))
      + (mesNome ? `. Resumo de ${mesNome}.` : "");
    out[u] = { title, body };
  }
  return out;
}
