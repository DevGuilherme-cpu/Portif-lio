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
  form.addEventListener("submit", e => {
    e.preventDefault();
    const via = e.submitter ? e.submitter.value : "whatsapp";
    const d = new FormData(form);
    const msg = [["Nome", "nome"], ["Empresa", "empresa"], ["Tipo", "tipo"], ["Tamanho", "tamanho"], ["Ideia", "ideia"], ["Orçamento estimado", "orcamento"]]
      .filter(([, k]) => String(d.get(k)).trim()).map(([l, k]) => l + ": " + d.get(k)).join("\n");
    if (!links[via]) { status.textContent = "Este canal ainda não está disponível. Tente o outro."; return; }
    if (via === "whatsapp") window.open(links.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    else location.href = links.email + "?subject=" + encodeURIComponent("Orçamento de projeto") + "&body=" + encodeURIComponent(msg);
    status.textContent = "Mensagem preparada. Confirme o envio no aplicativo que abriu.";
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
  document.getElementById("ano").textContent = new Date().getFullYear();
})();
