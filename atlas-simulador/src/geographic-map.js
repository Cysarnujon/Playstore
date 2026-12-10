const MAP_ID = "1_eZysfpTQSch6ckl9bRIlaikzaKe_uo";
const EMBED_URL = "https://www.google.com/maps/d/embed?mid=" + MAP_ID;
const FULL_MAP_URL = "https://www.google.com/maps/d/viewer?mid=" + MAP_ID;
let initialized = false;

function setStatus(message) {
  const status = document.getElementById("atlasMapStatus");
  if (status) status.textContent = message;
}

function showMap() {
  const container = document.getElementById("atlasRealMap");
  if (!container) return;
  let frame = container.querySelector("iframe");
  if (!frame) {
    frame = document.createElement("iframe");
    frame.title = "Mapa personalizado do Google My Maps";
    frame.loading = "eager";
    frame.allow = "fullscreen";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.setAttribute("allowfullscreen", "");
    frame.style.cssText = "display:block;width:100%;height:100%;min-height:360px;border:0;background:#e8eee5";
    container.replaceChildren(frame);
  }
  if (!initialized) {
    frame.src = EMBED_URL;
    initialized = true;
    setStatus("Abrindo o mapa que foi adicionado ao ATLAS…");
    frame.addEventListener("load", () => setStatus("Mapa do Google My Maps carregado. Arraste para navegar e use os controles de zoom."), { once: true });
  }
}

export function initializeAtlasMap() {
  const container = document.getElementById("atlasRealMap");
  if (!container) return;
  showMap();

  const reloadButton = document.getElementById("atlasMapCenter");
  if (reloadButton && !reloadButton.dataset.bound) {
    reloadButton.dataset.bound = "true";
    reloadButton.addEventListener("click", () => {
      const frame = container.querySelector("iframe");
      if (frame) {
        frame.src = EMBED_URL;
        setStatus("Recarregando o mapa do Google My Maps…");
      }
    });
  }

  const openButton = document.getElementById("atlasMapOpen");
  if (openButton && !openButton.dataset.bound) {
    openButton.dataset.bound = "true";
    openButton.addEventListener("click", () => window.open(FULL_MAP_URL, "_blank", "noopener"));
  }

  const flatButton = document.getElementById("atlasMapFlat");
  const threeDButton = document.getElementById("atlasMap3d");
  if (flatButton) flatButton.hidden = true;
  if (threeDButton) threeDButton.hidden = true;
}
