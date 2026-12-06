// Configuração das contas e da sincronização (Firebase).
// Cole aqui os valores do seu projeto Firebase (passo 2 do LEIA-ME).
// Enquanto apiKey estiver vazio, o app funciona só no aparelho, como antes.
// Esses valores não são senha: o Firebase foi feito para eles ficarem no site.
// Quem protege os dados são as regras do arquivo firestore.rules.
window.GASTOS_FIREBASE = {
  apiKey: "AIzaSyBVpeMw-hlc028AWaFQINO9DxlE7X5_2MA",
  authDomain: "gastos-bde8c.firebaseapp.com",
  projectId: "gastos-bde8c",
  storageBucket: "gastos-bde8c.firebasestorage.app",
  messagingSenderId: "244659459460",
  appId: "1:244659459460:web:4078b6c59aced08a4bb9d1"
};
// Chave pública das notificações (Firebase > Configurações do projeto > Cloud Messaging > Certificados push da Web).
window.GASTOS_VAPID = "BJokq-yaP2yeZTXoge6StsMDm53I0CA6644TspWHpfdjWcZsUQKEYwdGKRDtC8dl3rBkLV7RZQLLV5zTqa9YUf0";
// Quem responde pelos dados do app (aparece na tela "Privacidade e seus dados").
// contato: um e-mail para as pessoas pedirem informações sobre os dados delas.
window.GASTOS_RESPONSAVEL = { nome: "Raphael Metran Cassab", contato: "ra.cassab@gmail.com" };
// App Check (proteção contra acesso de fora do app). Enquanto chave estiver vazia, fica desligado.
// chave: a chave de site do reCAPTCHA Enterprise / Fraud Defense (pública; pode ficar no GitHub).
// Chave "gastos app check", criada em 05/12/2026 no Google Cloud. Domínios da chave: racassab.github.io e gastos-bde8c.web.app.
window.GASTOS_APPCHECK = { chave: "6LccAUAuAAAAALdaSsiBkwsEPKMrOVtbiW_Xg3ZO", tipo: "enterprise" };
// Endereço do app no Firebase Hosting. Preenchido, quem abrir racassab.github.io/gastos é levado para cá.
// Deixe vazio ("") para o endereço antigo voltar a funcionar sozinho.
window.GASTOS_ENDERECO = "https://gastos-bde8c.web.app/";
