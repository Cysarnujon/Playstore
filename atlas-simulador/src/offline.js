const STATUS_ID = "connectionStatus";

function showConnectionStatus() {
  const status = document.getElementById(STATUS_ID);
  if (!status) return;
  const offline = !navigator.onLine;
  status.textContent = offline
    ? "Modo offline: simulação e salvamentos locais disponíveis. O mapa mundial precisa de internet."
    : "Conectado: mapa mundial e pesquisa geográfica disponíveis.";
  status.dataset.state = offline ? "offline" : "online";
}

export function initOfflineSupport() {
  showConnectionStatus();
  window.addEventListener("online", showConnectionStatus);
  window.addEventListener("offline", showConnectionStatus);

  if (!("serviceWorker" in navigator)) {
    const status = document.getElementById(STATUS_ID);
    if (status) status.textContent = "Seu navegador não oferece suporte ao modo offline. A simulação continua funcionando enquanto esta página estiver aberta.";
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" })
      .then(() => showConnectionStatus())
      .catch((error) => {
        console.warn("ATLAS: não foi possível ativar o modo offline", error);
        const status = document.getElementById(STATUS_ID);
        if (status) status.textContent = "Não foi possível preparar o modo offline neste navegador. A simulação continua disponível enquanto a página estiver aberta.";
      });
  }, { once: true });
}
