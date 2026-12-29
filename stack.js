// NÍVEIS: para mudar, troque "atual", "aprofundando" ou "complementar".
window.NIVEIS = {
  python: "atual", django: "atual", fastapi: "atual",
  postgresql: "aprofundando", docker: "aprofundando",
  javascript: "complementar", html5: "complementar", css3: "complementar",
  nginx: "complementar", git: "complementar", github: "complementar"
};

(() => {
  const nomes = { atual: "Utilizo atualmente", aprofundando: "Em aprofundamento", complementar: "Conhecimento complementar" };
  const dlg = document.getElementById("tech-info");
  document.querySelectorAll("[data-tech]").forEach(card => {
    const nivel = window.NIVEIS[card.dataset.tech];
    const badge = card.querySelector(".level");
    badge.dataset.level = nivel || "";
    badge.textContent = nomes[nivel] || "";
    card.addEventListener("click", () => {
      dlg.querySelector("img").src = card.querySelector("img").src;
      dlg.querySelector("h3").textContent = card.querySelector("strong").textContent;
      dlg.querySelector(".kicker").textContent = card.dataset.cat;
      dlg.querySelector(".use").textContent = card.dataset.use;
      const l = dlg.querySelector(".level");
      l.dataset.level = badge.dataset.level; l.textContent = badge.textContent;
      dlg.showModal();
    });
  });
  dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest(".close")) dlg.close(); });
})();
