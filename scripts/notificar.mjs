// Envia, para cada pessoa, a notificação com o resumo das dívidas nos grupos.
// Roda pelo GitHub Actions todo dia 1 (ver .github/workflows/resumo-mensal.yml).
// Os registros do GitHub deste repositório são públicos: por isso só imprime contagens, nunca nomes ou valores.
import admin from "firebase-admin";
import { montarResumos } from "./resumo.mjs";

const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || "{}");
if (!sa.project_id) { console.error("Falta o segredo FIREBASE_SERVICE_ACCOUNT no GitHub."); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();
const teste = String(process.env.TESTE || "").toLowerCase() === "true";
const SITE = process.env.SITE_URL || "https://racassab.github.io/gastos/";

const MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const agora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
const mesNome = `${MESES[agora.getMonth()]}`;

const snap = await db.collection("grupos").get();
const grupos = [];
for (const doc of snap.docs) {
  const ds = await doc.ref.collection("despesas").get();
  grupos.push({ id: doc.id, ...doc.data(), despesas: ds.docs.map(d => d.data()) });
}
const resumos = montarResumos(grupos, mesNome);
console.log(`Grupos: ${grupos.length}. Pessoas com saldo em aberto: ${Object.keys(resumos).length}.${teste ? " (modo teste: só aparelhos ativados na última hora)" : ""}`);

let enviados = 0, removidos = 0, falhas = 0;
for (const [uid, r] of Object.entries(resumos)) {
  const toks = await db.collection("users").doc(uid).collection("tokens").get();
  const alvo = toks.docs.filter(t => !teste || (Date.now() - (t.data().criado || 0)) < 60 * 60 * 1000);
  if (!alvo.length) continue;
  const res = await admin.messaging().sendEach(alvo.map(t => ({
    token: t.data().token,
    data: { title: (teste ? "[teste] " : "") + r.title, body: r.body, url: SITE + "#grupos", tag: "resumo-grupos" },
    webpush: { headers: { Urgency: "high", TTL: String(3 * 24 * 3600) }, fcmOptions: { link: SITE + "#grupos" } }
  })));
  for (let i = 0; i < res.responses.length; i++) {
    const rr = res.responses[i];
    if (rr.success) { enviados++; continue; }
    const code = rr.error && rr.error.code;
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token" || code === "messaging/invalid-argument") {
      await alvo[i].ref.delete(); removidos++;
    } else { falhas++; console.log("Falha ao enviar:", code); }
  }
}
// Quem não tem saldo em aberto não recebe nada.
console.log(`Notificações enviadas: ${enviados}. Aparelhos desativados removidos: ${removidos}. Falhas: ${falhas}.`);
