(() => {
  const c = window.CONTATOS || {};
  const whats = (c.whatsapp || "").replace(/\D/g, "");
  const user = (c.instagram || "").replace("@", "").trim();
  const links = {
    whatsapp: whats && "https://wa.me/" + whats,
    instagram: user && "https://instagram.com/" + encodeURIComponent(user),
    email: c.email && "mailto:" + c.email
  };
  document.querySelectorAll("[data-channel]").forEach(a => {
    const url = links[a.dataset.channel];
    if (!url) return (a.closest("li") || a).remove();
    a.href = url;
    if (a.dataset.channel !== "email") { a.target = "_blank"; a.rel = "noopener"; }
  });
  if (whats) document.querySelectorAll("[data-whats]").forEach(a => {
    a.href = links.whatsapp + "?text=" + encodeURIComponent("Olá, Guilherme! Quero conversar sobre um projeto.");
    a.target = "_blank"; a.rel = "noopener";
  });

  const form = document.getElementById("orcamento");
  const status = form.querySelector(".status");
  document.querySelectorAll("[data-size]").forEach(a => a.addEventListener("click", () => form.tamanho.value = a.dataset.size));
  document.querySelectorAll("[data-type]").forEach(a => a.addEventListener("click", () => form.tipo.value = a.dataset.type));
  const copy = form.querySelector(".copy");
  let last = "";
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(last); status.textContent = "Mensagem copiada."; }
    catch { status.textContent = "Não foi possível copiar neste navegador."; }
  });
  form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));
  form.addEventListener("invalid", e => { e.target.setAttribute("aria-invalid", "true"); status.textContent = "Preencha os campos destacados."; }, true);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const via = e.submitter ? e.submitter.value : "whatsapp";
    const d = new FormData(form);
    ["nome", "ideia"].forEach(k => form[k].value = form[k].value.trim());
    if (!form.reportValidity()) return;
    const msg = [["Nome", "nome"], ["Empresa", "empresa"], ["Tipo", "tipo"], ["Tamanho", "tamanho"], ["Ideia", "ideia"], ["Orçamento estimado", "orcamento"]]
      .filter(([, k]) => String(d.get(k)).trim()).map(([l, k]) => l + ": " + d.get(k)).join("\n");
    last = msg; copy.hidden = false;
    if (!links[via]) { status.textContent = "Este canal ainda não está disponível. Tente o outro."; return; }
    if (via === "whatsapp") window.open(links.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    else location.href = links.email + "?subject=" + encodeURIComponent("Orçamento de projeto") + "&body=" + encodeURIComponent(msg);
    status.textContent = "Mensagem preparada. Confirme o envio no aplicativo. Se ele não abriu, copie a mensagem.";
  });

  const burger = document.querySelector(".burger"), menu = document.getElementById("menu");
  const toggle = open => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("open", open);
  };
  burger.addEventListener("click", () => toggle(burger.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", e => e.target.closest("a") && toggle(false));
  addEventListener("keydown", e => e.key === "Escape" && toggle(false));

  const top = document.querySelector(".top");
  const onScroll = () => top.classList.toggle("solid", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: .12 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add("in"));

  document.querySelectorAll(".card").forEach(card => card.addEventListener("pointermove", e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", e.clientX - r.left + "px");
    card.style.setProperty("--y", e.clientY - r.top + "px");
  }));
  const shot = document.getElementById("shot");
  document.querySelectorAll("[data-shot]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-shot]").forEach(o => o.setAttribute("aria-pressed", o === b));
    shot.src = b.dataset.shot; shot.alt = b.dataset.alt;
  }));

  const bar = document.querySelector(".progress");
  const progress = () => bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
  addEventListener("scroll", progress, { passive: true }); progress();

  const float = document.querySelector(".float");
  if ("IntersectionObserver" in window) {
    const seen = new Map();
    const io2 = new IntersectionObserver(es => {
      es.forEach(e => seen.set(e.target, e.isIntersecting));
      float.classList.toggle("away", [...seen.values()].some(Boolean));
    });
    document.querySelectorAll(".hero .actions, #contato, .foot").forEach(el => io2.observe(el));
  }

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = document.querySelector("[data-parallax]");
  if (matchMedia("(pointer: fine)").matches) document.querySelector(".hero").addEventListener("pointermove", e => {
    if (calm.matches) return;
    stage.style.setProperty("--rx", (e.clientX / innerWidth - .5).toFixed(3));
    stage.style.setProperty("--ry", (e.clientY / innerHeight - .5).toFixed(3));
  });
  document.querySelectorAll(".cards, .tiers, .demos, .difs, .timeline").forEach(g =>
    [...g.children].forEach((el, i) => el.style.transitionDelay = (i % 3) * 90 + "ms"));

  document.getElementById("ano").textContent = new Date().getFullYear();
})();
