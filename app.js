import { initializeApp } from "https://gstatic.com";
import { getDatabase, ref, onValue, update } from "https://gstatic.com";

// SUBSTITUA PELOS DADOS DO SEU PROJETO NO FIREBASE
const firebaseConfig = {
  apiKey: "SUA_API_KEY_AQUI",
  authDomain: "SEU_https://firebaseapp.com",
  databaseURL: "https://SEU_https://firebaseio.com",
  projectId: "SEU_PROJETO",
  storageBucket: "SEU_https://appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const irrigacaoRef = ref(db, "irrigacao");

const connStatus = document.getElementById("connStatus");
const bombaStatusEl = document.getElementById("bombaStatus");
const bombaSubtextoEl = document.getElementById("bombaSubtexto");
const horarioInput = document.getElementById("horario");
const duracaoInput = document.getElementById("duracao");
const feedbackMsg = document.getElementById("feedbackMsg");
const btnManual = document.getElementById("btnManual");

let estadoManualAtual = false;

onValue(irrigacaoRef, (snapshot) => {
  connStatus.textContent = "🟢 Sistema Conectado e Pronto";

  const data = snapshot.val();
  if (!data) return;

  if (data.bombaLigada) {
    bombaStatusEl.textContent = "LIGADA";
    bombaStatusEl.className = "bomba-pill on";
    bombaSubtextoEl.textContent = "💦 Aspersores regando agora";
  } else {
    bombaStatusEl.textContent = "DESLIGADA";
    bombaStatusEl.className = "bomba-pill off";
    bombaSubtextoEl.textContent = "Nenhuma água saindo";
  }

  if (data.hora !== undefined && data.minuto !== undefined) {
    const hh = String(data.hora).padStart(2, "0");
    const mm = String(data.minuto).padStart(2, "0");
    horarioInput.value = `${hh}:${mm}`;
  }

  if (data.duracao !== undefined) {
    duracaoInput.value = data.duracao;
  }

  estadoManualAtual = Boolean(data.bombaManual);
  if (estadoManualAtual) {
    btnManual.textContent = "🛑 PARAR E DESLIGAR BOMBA";
    btnManual.classList.add("active");
  } else {
    btnManual.textContent = "💧 LIGAR BOMBA AGORA";
    btnManual.classList.remove("active");
  }
}, (error) => {
  connStatus.textContent = "🔴 Sem conexão com a internet";
  console.error(error);
});

document.getElementById("configForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const [horaStr, minutoStr] = horarioInput.value.split(":");

  try {
    await update(irrigacaoRef, {
      hora: parseInt(horaStr, 10),
      minuto: parseInt(minutoStr, 10),
      duracao: parseInt(duracaoInput.value, 10)
    });
    feedbackMsg.textContent = "✅ Pronto! Horário salvo com sucesso.";
    setTimeout(() => {
      feedbackMsg.textContent = "";
    }, 4000);
  } catch (err) {
    feedbackMsg.textContent = "❌ Não foi possível salvar. Tente novamente.";
    console.error(err);
  }
});

btnManual.addEventListener("click", async () => {
  try {
    await update(irrigacaoRef, {
      bombaManual: !estadoManualAtual
    });
  } catch (err) {
    console.error(err);
  }
});
