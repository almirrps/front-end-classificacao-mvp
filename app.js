const form = document.getElementById("form-predicao");
const caixaResultado = document.getElementById("caixa-resultado");
const tabelaHistorico = document.getElementById("tabela-historico");
const statusApiBadge = document.getElementById("status-api");

function getApiUrl(endpoint) {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
}

async function verificarConexaoApi() {
  try {
    const resp = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.HEALTH));
    if (resp.ok) {
      statusApiBadge.textContent = `API Conectada (${API_CONFIG.BASE_URL})`;
      statusApiBadge.className = "badge badge-online";
    } else {
      throw new Error("API indisponível");
    }
  } catch (err) {
    statusApiBadge.textContent = `API Offline (${API_CONFIG.BASE_URL})`;
    statusApiBadge.className = "badge badge-offline";
  }
}

async function carregarHistorico() {
  try {
    const resp = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.HISTORICO));
    if (!resp.ok) return;

    const lista = await resp.json();
    tabelaHistorico.innerHTML = lista
      .map(
        (item) => `
        <tr>
          <td>#${item.id}</td>
          <td>${item.recencia}d</td>
          <td>${item.frequencia}</td>
          <td>£ ${item.valor_monetario.toFixed(2)}</td>
          <td>${item.classe_prevista === 1 ? "Recompra (1)" : "Não Recompra (0)"}</td>
          <td>${item.probabilidade_recompra}%</td>
        </tr>`
      )
      .join("");
  } catch (err) {
    console.error("Erro ao carregar histórico:", err);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    Recencia: Number(document.getElementById("recencia").value),
    Frequencia: Number(document.getElementById("frequencia").value),
    ValorMonetario: Number(document.getElementById("valorMonetario").value),
    QtdItens: Number(document.getElementById("qtdItens").value),
    VariedadeProdutos: Number(document.getElementById("variedadeProdutos").value),
    IsUK: Number(document.getElementById("isUk").value),
  };

  try {
    const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.PREDICT), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.erro || "Falha ao processar predição.");
    }

    caixaResultado.style.display = "block";
    caixaResultado.className =
      "resultado " + (data.classe_prevista === 1 ? "recompra-sim" : "recompra-nao");

    caixaResultado.innerHTML = `
      Classe Predita: <strong>${data.rotulo}</strong><br/>
      Probabilidade Estimada de Recompra: <strong>${data.probabilidade_recompra}%</strong><br/>
      Ticket Médio Calculado: £ ${data.ticket_medio_calculado.toFixed(2)}
    `;

    carregarHistorico();
  } catch (error) {
    caixaResultado.style.display = "block";
    caixaResultado.className = "resultado recompra-nao";
    caixaResultado.textContent = `Erro ao conectar em ${API_CONFIG.BASE_URL}: ${error.message}`;
  }
});

// Inicialização ao carregar a página
verificarConexaoApi();
carregarHistorico();
