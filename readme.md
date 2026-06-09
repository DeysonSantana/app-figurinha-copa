# ⚽ Gerador de Figurinhas - Copa do Mudo 2026

Uma aplicação Web interativa e extremamente responsiva desenvolvida em **JavaScript Vanilla**, **HTML5** e **CSS3 Moderno**. O projeto permite que os usuários façam o upload de uma foto, digitem seu nome, escolham sua posição tática no futebol e gerem um cromo colecionável personalizado no estilo oficial da Copa do Mundo de 2026 para download em alta resolução (PNG).

Este projeto foi estruturado com foco em **alta performance e execução 100% Client-Side** (no navegador do usuário), utilizando a API nativa do **HTML5 Canvas** para renderização gráfica, eliminando a dependência de servidores ou bibliotecas pesadas de terceiros.

---

## 🚀 Funcionalidades Principais

* **Processamento de Imagem Dinâmico:** Upload via clique ou mecanismo *Drag and Drop* (arrastar e soltar).
* **Controle de Manipulação de Imagem:** Sliders interativos para ajuste fino de Zoom e Posição (Eixos X e Y) do jogador dentro do cromo.
* **Preview em Tempo Real:** Qualquer alteração no formulário (nome, posição ou imagem) atualiza instantaneamente o visor da figurinha.
* **Exportação em Alta Resolução:** Botão de download configurado para gerar um arquivo `.png` de 800x1100 pixels, ideal para compartilhamento em redes sociais sem perda de nitidez.
* **Sistema de Temas Dinâmico (Desafio Acadêmico):** Seletor para alternar entre a versão **Normal** (padrão Seleção Brasileira) e a versão **Lendária** (com efeitos visuais holográficos/roxos).

---

## 🛠️ Arquitetura Técnica e Tecnologias

A aplicação adota uma abordagem pura (Vanilla), sem o uso de frameworks como React, Vue ou Angular, tornando-a ideal para o estudo de fundamentos de desenvolvimento Web:

* **HTML5:** Estruturação semântica da interface e elemento `<canvas>` para desenho gráfico.
* **CSS3 Moderno:** Construção de layout utilizando **Flexbox** e **CSS Grid**, uso avançado de **Variáveis CSS (`--variables`)** para gerenciamento de temas em tempo real, além de metodologia *Mobile-First* para garantir responsividade em qualquer tamanho de tela (smartphones a monitores 4K).
* **JavaScript Vanilla (ES6+):** Manipulação de eventos do DOM, API `FileReader` para leitura assíncrona do upload da imagem e renderização de formas geométricas, textos e imagens através do contexto bidimensional do Canvas (`ctx`).

---

## 📂 Estrutura do Projeto

O projeto é estritamente modular e dividido em três arquivos principais:

```placeholders
├── index.html      # Estrutura de inputs do formulário e o container do Canvas.
├── style.css       # Estilização visual da página e regras de transição dos temas.
└── app.js          # Lógica do app, manipulação de eventos e o motor de desenho do Canvas.