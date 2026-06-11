/**
 * GERADOR DE FIGURINHAS COPA 2026 - MOTOR DE RENDERIZAÇÃO COMPLETO (ULTIMATE)
 * Recursos: Arrastar com Mouse/Toque, Atributos FIFA, Multisseleção e Modo Stories.
 */

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("sticker-canvas");
  const ctx = canvas.getContext("2d");

  // Elementos Base do DOM
  const inputName = document.getElementById("player-name");
  const selectPosition = document.getElementById("player-position");
  const selectType = document.getElementById("sticker-type");
  const selectCountry = document.getElementById("player-country");
  const selectFormat = document.getElementById("export-format");
  const appBody = document.getElementById("app-body");
  const fileInput = document.getElementById("file-input");
  const dropZone = document.getElementById("drop-zone");

  // Inputs de Habilidades
  const skillInputs = {
    RIT: document.getElementById("skill-rit"),
    FIN: document.getElementById("skill-fin"),
    PAS: document.getElementById("skill-pas"),
    DRI: document.getElementById("skill-dri"),
    DEF: document.getElementById("skill-def"),
    FIS: document.getElementById("skill-fis"),
  };

  // Elementos de Ajuste
  const adjustmentsPanel = document.getElementById("adjustments-panel");
  const zoomSlider = document.getElementById("zoom-slider");
  const zoomVal = document.getElementById("zoom-val");
  const btnDownload = document.getElementById("btn-download");
  const btnSpinner = document.getElementById("btn-spinner");

  // ==========================================================================
  // ESTADO GLOBAL DA APLICAÇÃO
  // ==========================================================================
  let userImage = null;
  let imgScale = 1.0;
  let imgX = 0; // Coordenada X da foto em relação ao centro do cromo
  let imgY = 0; // Coordenada Y da foto em relação ao centro do cromo

  // Estados auxiliares para controle de arrasto (Drag and Drop Interno)
  let isDragging = false;
  let startX = 0;
  let startY = 0;

  // Configuração de dados dinâmicos dos Países (Cores do Tema Interno)
  const countryData = {
    BRA: {
      text: "BRA",
      bg: "#002776",
      fillGreen: "#008751",
      fillYellow: "#ffdf00",
      isTri: true,
    },
    ARG: {
      text: "ARG",
      bg: "#74acdf",
      fillGreen: "#ffffff",
      fillYellow: "#f6b426",
      isTri: false,
    },
    POR: {
      text: "POR",
      bg: "#104910",
      fillGreen: "#ff0000",
      fillYellow: "#ffdf00",
      isTri: false,
    },
    FRA: {
      text: "FRA",
      bg: "#002395",
      fillGreen: "#ffffff",
      fillYellow: "#ed2939",
      isTri: false,
    },
  };

  // Pré-carregamento dos ativos de CDN estáveis
  const logoWorldCup = new Image();
  logoWorldCup.src = "./img/icon-copa.png";

  const stadiumBackground = new Image();
  stadiumBackground.src = "./img/estadio-ch.jpg";

  logoWorldCup.onload = renderSticker;
  stadiumBackground.onload = renderSticker;

  // ==========================================================================
  // ESCUTADORES DE EVENTOS GERAIS
  // ==========================================================================
  inputName.addEventListener("input", renderSticker);
  selectPosition.addEventListener("change", renderSticker);
  selectCountry.addEventListener("change", renderSticker);
  selectFormat.addEventListener("change", renderSticker);

  Object.values(skillInputs).forEach((input) => {
    input.addEventListener("input", renderSticker);
  });

  selectType.addEventListener("change", (e) => {
    appBody.className =
      e.target.value === "legendary" ? "theme-legendary" : "theme-normal";
    renderSticker();
  });

  // Upload de Arquivos
  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
  });
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    if (e.dataTransfer.files.length > 0) processFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener("change", (e) => {
    if (e.target.files.length > 0) processFile(e.target.files[0]);
  });

  // Slider de Zoom
  zoomSlider.addEventListener("input", (e) => {
    imgScale = parseFloat(e.target.value) / 100;
    zoomVal.textContent = `${e.target.value}%`;
    renderSticker();
  });

  btnDownload.addEventListener("click", downloadSticker);

  // ==========================================================================
  // LÓGICA DE CAPTURA DO ARRASTO DO MOUSE/TOQUE EM CIMA DO CANVAS
  // ==========================================================================
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    // Mapeia a coordenada da tela proporcionalmente para a resolução interna do Canvas
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener("mousedown", (e) => {
    if (!userImage) return;
    isDragging = true;
    const coords = getCanvasCoords(e);
    startX = coords.x - imgX;
    startY = coords.y - imgY;
  });

  canvas.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const coords = getCanvasCoords(e);
    imgX = coords.x - startX;
    imgY = coords.y - startY;
    renderSticker();
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  // Suporte para Dispositivos Mobile (Touch)
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (!userImage) return;
      isDragging = true;
      const coords = getCanvasCoords(e);
      startX = coords.x - imgX;
      startY = coords.y - imgY;
    },
    { passive: false },
  );

  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const coords = getCanvasCoords(e);
      imgX = coords.x - startX;
      imgY = coords.y - startY;
      renderSticker();
    },
    { passive: false },
  );

  window.addEventListener("touchend", () => {
    isDragging = false;
  });

  function processFile(file) {
    if (!file.type.startsWith("image/")) {
      alert("Por favor, envie uma imagem válida.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        userImage = img;
        imgScale = 1.0;
        imgX = 0;
        imgY = 0;
        zoomSlider.value = 100;
        zoomVal.textContent = "100%";
        adjustmentsPanel.classList.remove("id-disabled");
        zoomSlider.removeAttribute("disabled");
        renderSticker();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ==========================================================================
  // MOTOR DE RENDERIZAÇÃO CENTRAL (ULTIMATE)
  // ==========================================================================
  function renderSticker() {
    const currentFormat = selectFormat.value;
    const currentType = selectType.value;
    const country = selectCountry.value;
    const activeCountry = countryData[country];

    // 1. RECONFIGURAÇÃO DINÂMICA DE TAMANHO (PROPORÇÃO DO CANVAS)
    if (currentFormat === "stories") {
      canvas.width = 1080;
      canvas.height = 1920;
    } else {
      canvas.width = 800;
      canvas.height = 1100;
    }

    const W = canvas.width;
    const H = canvas.height;

    // Posição e deslocamento do cromo se estiver no modo Stories (Centralizado no meio da tela)
    let stickerOffset = { x: 0, y: 0, w: 800, h: 1100 };
    if (currentFormat === "stories") {
      stickerOffset.x = (1080 - 800) / 2;
      stickerOffset.y = (1920 - 1100) / 2;
    }

    // ctx.clearRect(0, 0, W, H);

    // 2. DESENHO DO PLANO DE FUNDO ESTENDIDO (Caso Stories)
    if (currentFormat === "stories") {
      if (stadiumBackground.complete && stadiumBackground.naturalWidth !== 0) {
        ctx.drawImage(stadiumBackground, 0, 0, W, H);
        ctx.fillStyle =
          currentType === "legendary"
            ? "rgba(46, 17, 77, 0.85)"
            : "rgba(5, 43, 27, 0.88)";
        ctx.fillRect(0, 0, W, H);
      }
      // Holofote Estendido de Fundo
      ctx.save();
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(-200, H);
      ctx.lineTo(W + 200, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. DESENHO INTERNO DO CROMO (Escopo isolado pelo offset)
    const sX = stickerOffset.x;
    const sY = stickerOffset.y;
    const sW = stickerOffset.w;
    const sH = stickerOffset.h;

    // Fundo do Cromo
    if (stadiumBackground.complete && stadiumBackground.naturalWidth !== 0) {
      ctx.drawImage(stadiumBackground, sX, sY, sW, sH);
      ctx.fillStyle =
        currentType === "legendary"
          ? "rgba(74, 20, 140, 0.60)"
          : "rgba(0, 71, 42, 0.65)";
      ctx.fillRect(sX, sY, sW, sH);
    } else {
      ctx.fillStyle = currentType === "legendary" ? "#2e114d" : "#00472a";
      ctx.fillRect(sX, sY, sW, sH);
    }

    // Luzes do Cromo
    ctx.save();
    ctx.globalAlpha = currentType === "legendary" ? 0.3 : 0.18;
    const lightGrad = ctx.createLinearGradient(W / 2, sY, W / 2, sY + sH);
    lightGrad.addColorStop(0, "rgba(255, 255, 255, 1)");
    lightGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = lightGrad;
    ctx.beginPath();
    ctx.moveTo(W / 2, sY);
    ctx.lineTo(sX - 100, sY + sH);
    ctx.lineTo(sX + sW + 100, sY + sH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. MÁSCARA E PROCESSAMENTO DA FOTO DO JOGADOR
    ctx.save();
    const pad = 45;
    ctx.beginPath();
    ctx.moveTo(sX + pad + 20, sY + 260);
    ctx.lineTo(sX + sW - pad - 20, sY + 260);
    ctx.quadraticCurveTo(sX + sW - pad, sY + 260, sX + sW - pad, sY + 280);
    ctx.lineTo(sX + sW - pad, sY + sH - 240);
    ctx.quadraticCurveTo(
      sX + sW - pad,
      sY + sH - 210,
      sX + sW - pad - 60,
      sY + sH - 210,
    );
    ctx.lineTo(sX + pad + 60, sY + sH - 210);
    ctx.quadraticCurveTo(sX + pad, sY + sH - 210, sX + pad, sY + sH - 240);
    ctx.lineTo(sX + pad, sY + 280);
    ctx.quadraticCurveTo(sX + pad, sY + 260, sX + pad + 20, sY + 260);
    ctx.closePath();
    ctx.clip();

    if (userImage) {
      const renderW = userImage.width * imgScale;
      const renderH = userImage.height * imgScale;
      // O cálculo agora leva em consideração os deltas gerados pelo movimento do mouse (imgX, imgY)
      const posX = W / 2 - renderW / 2 + imgX;
      const posY = sY + sH / 2 - renderH / 2 - 30 + imgY;
      ctx.drawImage(userImage, posX, posY, renderW, renderH);
    } else {
      ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
      ctx.fillRect(sX, sY, sW, sH);
      ctx.font = "italic 700 26px Montserrat";
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.textAlign = "center";
      ctx.fillText("ARRASTE SUA FOTO AQUI", W / 2, sY + sH / 2);
    }
    ctx.restore();

    // 5. ATRIBUTOS DE HABILIDADES (EA FIFA STYLE VETORIAL)
    ctx.save();
    const cardLeft = sX + 75;
    const cardTop = sY + 290;

    // Fundo escuro sutil para os atributos ficarem legíveis
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.roundRect(cardLeft - 15, cardTop - 15, 115, 290, [8]);
    ctx.fill();

    let currentY = cardTop;
    Object.entries(skillInputs).forEach(([key, element]) => {
      const val = element.value || "99";
      ctx.fillStyle = "#ffdf00";
      ctx.font = "900 32px Teko";
      ctx.textAlign = "right";
      ctx.fillText(val, cardLeft + 25, currentY + 25);

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 18px Montserrat";
      ctx.textAlign = "left";
      ctx.fillText(key, cardLeft + 35, currentY + 22);
      currentY += 45;
    });
    ctx.restore();

    // 6. MOLDURAS INTERNAS DO CARD
    if (currentType === "legendary") {
      const holoGrad = ctx.createLinearGradient(sX, sY, sX + sW, sY + sH);
      holoGrad.addColorStop(0, "#9b59b6");
      holoGrad.addColorStop(0.3, "#e91e63");
      holoGrad.addColorStop(0.7, "#00bcd4");
      holoGrad.addColorStop(1, "#9b59b6");
      ctx.strokeStyle = holoGrad;
    } else {
      ctx.strokeStyle = "#ffdf00";
    }
    ctx.lineWidth = 14;
    ctx.strokeRect(sX + 25, sY + 25, sW - 50, sH - 50);

    ctx.lineWidth = 3;
    ctx.strokeStyle =
      currentType === "legendary" ? "#ffffff" : activeCountry.fillGreen;
    ctx.strokeRect(sX + 34, sY + 34, sW - 68, sH - 68);

    ctx.lineWidth = 6;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(sX + 15, sY + 15, sW - 30, sH - 30);

    // 7. CABEÇALHO ADAPTATIVO (LOGO E BANDEIRA DINÂMICA)
    ctx.fillStyle = "rgba(10, 31, 29, 0.85)";
    ctx.beginPath();
    ctx.roundRect(sX + 46, sY + 46, 172, 187, [12]);
    ctx.fill();
    if (logoWorldCup.complete)
      ctx.drawImage(logoWorldCup, sX + 52, sY + 52, 160, 175);

    // Caixa da Bandeira
    const flagX = sX + sW - 190;
    const flagY = sY + 46;
    ctx.fillStyle = activeCountry.bg;
    ctx.beginPath();
    ctx.roundRect(flagX, flagY, 140, 155, [12]);
    ctx.fill();

    // Desenha a bandeira baseada na escolha nacional
    ctx.fillStyle = activeCountry.fillGreen;
    ctx.fillRect(flagX + 20, flagY + 20, 100, 60);
    ctx.fillStyle = activeCountry.fillYellow;
    if (activeCountry.isTri) {
      // Desenho do losango brasileiro
      ctx.beginPath();
      ctx.moveTo(flagX + 70, flagY + 20);
      ctx.lineTo(flagX + 115, flagY + 50);
      ctx.lineTo(flagX + 70, flagY + 80);
      ctx.lineTo(flagX + 25, flagY + 50);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#002776";
      ctx.beginPath();
      ctx.arc(flagX + 70, flagY + 50, 18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Desenho de listras simplificadas para outros países
      ctx.fillStyle = activeCountry.fillYellow;
      ctx.beginPath();
      ctx.arc(flagX + 70, flagY + 50, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px Teko";
    ctx.textAlign = "center";
    ctx.fillText(activeCountry.text, flagX + 70, flagY + 132);

    // 8. RODAPÉ DINÂMICO
    const nameBoxY = sY + sH - 240;
    ctx.fillStyle = currentType === "legendary" ? "#e91e63" : "#ffdf00";
    ctx.beginPath();
    ctx.moveTo(sX + 80, nameBoxY);
    ctx.lineTo(sX + sW - 80, nameBoxY);
    ctx.lineTo(sX + sW - 110, nameBoxY + 150);
    ctx.lineTo(sX + 110, nameBoxY + 150);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.moveTo(sX + 140, nameBoxY + 95);
    ctx.lineTo(sX + sW - 140, nameBoxY + 95);
    ctx.lineTo(sX + sW - 155, nameBoxY + 140);
    ctx.lineTo(sX + 155, nameBoxY + 140);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = currentType === "legendary" ? "#ffffff" : "#008751";
    ctx.font = "bold 22px Montserrat";
    ctx.fillText("JOGADOR", W / 2, nameBoxY + 32);

    const rawName = inputName.value.trim() || "SEU NOME";
    ctx.fillStyle = currentType === "legendary" ? "#ffffff" : "#002776";
    ctx.font = "900 58px Teko";
    ctx.fillText(rawName.toUpperCase(), W / 2, nameBoxY + 82);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Teko";
    ctx.letterSpacing = "2px";
    ctx.fillText(selectPosition.value, W / 2, nameBoxY + 128);
    ctx.letterSpacing = "0px";

    drawFootballIcon(sX + 95, sY + sH - 120, 28);
    drawFootballIcon(sX + sW - 95, sY + sH - 120, 28);
  }

  function drawFootballIcon(x, y, radius) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#222222";
    ctx.stroke();
    ctx.fillStyle = "#222222";
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = ((Math.PI * 2) / 5) * i - Math.PI / 2;
      const px = x + Math.cos(angle) * (radius * 0.4);
      const py = y + Math.sin(angle) * (radius * 0.4);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const angle = ((Math.PI * 2) / 5) * i - Math.PI / 2;
      const x1 = x + Math.cos(angle) * (radius * 0.4);
      const y1 = y + Math.sin(angle) * (radius * 0.4);
      const x2 = x + Math.cos(angle) * radius;
      const y2 = y + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function downloadSticker() {
    const nameVal = inputName.value.trim();
    if (!userImage) {
      alert("🚨 Adicione uma foto antes de baixar.");
      return;
    }
    if (!nameVal) {
      alert("🚨 Digite o nome do atleta.");
      inputName.focus();
      return;
    }

    btnDownload.setAttribute("disabled", "true");
    btnSpinner.classList.remove("hidden");
    document.querySelector(".btn-text").textContent = "RENDERIZANDO MATRIZ...";

    setTimeout(() => {
      try {
        const dataUrl = canvas.toDataURL("image/png", 1.0);
        const link = document.createElement("a");
        const sanitizedName = nameVal.toLowerCase().replace(/[^a-z0-9]/g, "-");
        link.download = `figurinha-copa2026-${sanitizedName}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        alert("Erro na compilação do Canvas.");
      } finally {
        btnDownload.removeAttribute("disabled");
        btnSpinner.classList.add("hidden");
        document.querySelector(".btn-text").textContent =
          "GERAR E BAIXAR FIGURINHA";
      }
    }, 1000);
  }
});
