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

  // ---------- Formulário de orçamento em etapas ----------
  const form = document.getElementById("orcamento");
  const $ = q => form.querySelector(q);
  const status = $(".status"), after = $(".after"), next = $(".next"), back = $(".back"), mail = $(".mail");
  const steps = [...form.querySelectorAll(".step")], dots = [...form.querySelectorAll(".steps li")];
  const val = n => (form.elements[n].value || "").trim();
  let current = 0, last = "";

  // Aceita 5000, 5.000, 5.000,50 ou R$ 5.000,00. Devolve "" se vazio e null se não for um valor.
  const money = text => {
    const t = text.replace(/R\$|\s/g, "");
    if (!t) return "";
    let n = null;
    if (/^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(t)) n = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d+\.\d{1,2}$/.test(t)) n = t;
    return n === null || !Number(n) ? null : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");
  };
  const phoneDigits = t => t.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");

  const rules = {
    nome: v => v.length >= 2 ? "" : "Informe seu nome.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Informe um e-mail válido, como voce@exemplo.com.",
    telefone: v => /^[\d\s()+-]+$/.test(v) && /^\d{10,11}$/.test(phoneDigits(v)) ? "" : "Informe o número com DDD.",
    tipo: v => v ? "" : "Escolha o tipo de projeto.",
    tamanho: v => v ? "" : "Escolha o tamanho. Vale “Ainda não sei”.",
    ideia: v => v.length >= 10 ? "" : "Conte sua ideia em pelo menos 10 caracteres.",
    orcamento: v => money(v) === null ? "Digite só o valor, como 5000, ou deixe em branco." : ""
  };

  const mark = (name, message) => {
    const error = document.getElementById("e-" + name);
    const box = error.closest(".field");
    error.textContent = message;
    box.classList.toggle("bad", !!message);
    box.querySelectorAll("input, textarea").forEach(el => el.setAttribute("aria-invalid", !!message));
  };

  const check = i => {
    let first = null;
    Object.keys(rules).forEach(name => {
      const box = document.getElementById("e-" + name).closest(".field");
      if (!steps[i].contains(box)) return;
      const message = rules[name](val(name));
      mark(name, message);
      if (message && !first) first = box.querySelector("input, textarea");
    });
    if (first) first.focus();
    status.textContent = first ? "Preencha os campos destacados." : "";
    return !first;
  };

  const rows = [
    [0, "Nome", "nome"], [0, "Empresa", "empresa"], [0, "E-mail", "email"], [0, "WhatsApp", "telefone"],
    [1, "Tipo de projeto", "tipo"], [1, "Porte", "tamanho"],
    [2, "Descrição da ideia", "ideia"], [2, "Funcionalidades desejadas", "funcionalidades"], [2, "Prazo pretendido", "prazo"], [2, "Orçamento estimado", "orcamento"]
  ];
  const value = name => name === "orcamento" ? money(val(name)) || "" : val(name);

  const review = () => {
    const box = $(".review");
    box.textContent = "";
    ["Seus dados", "Sobre o projeto", "Detalhes e orçamento"].forEach((title, i) => {
      const block = document.createElement("section");
      block.innerHTML = '<header><h4></h4><button type="button" class="link edit">Editar</button></header><dl></dl>';
      block.querySelector("h4").textContent = title;
      block.querySelector(".edit").setAttribute("aria-label", "Editar " + title);
      block.querySelector(".edit").addEventListener("click", () => show(i));
      rows.filter(r => r[0] === i && value(r[2])).forEach(([, label, name]) => {
        const dt = document.createElement("dt"), dd = document.createElement("dd");
        dt.textContent = label; dd.textContent = value(name);
        block.querySelector("dl").append(dt, dd);
      });
      box.append(block);
    });
  };

  const message = () => {
    const line = (label, name) => value(name) ? label + ": " + value(name) : null;
    const block = (label, name) => value(name) ? ["", label + ":", value(name)] : [];
    const rule = "━━━━━━━━━━━━━━━━━━";
    return [
      "Olá! Tudo bem?", "",
      "Tenho interesse em desenvolver um projeto com você e gostaria de solicitar um orçamento.", "",
      rule, "DADOS DO CLIENTE", "",
      line("Nome", "nome"), line("Empresa", "empresa"), line("E-mail", "email"), line("WhatsApp", "telefone"), "",
      rule, "DETALHES DO PROJETO", "",
      line("Tipo de projeto", "tipo"), line("Porte", "tamanho"), line("Prazo pretendido", "prazo"),
      ...block("Descrição da ideia", "ideia"),
      ...block("Funcionalidades desejadas", "funcionalidades"),
      ...(value("orcamento") ? ["", line("Orçamento estimado", "orcamento")] : []), "",
      rule, "",
      "Gostaria de conversar sobre as possibilidades de desenvolvimento, funcionalidades, investimento e prazo de entrega.", "",
      "Aguardo seu retorno!"
    ].filter(l => l !== null).join("\n");
  };

  const show = (i, move = true) => {
    current = i;
    const final = i === steps.length - 1;
    steps.forEach((s, n) => s.classList.toggle("on", n === i));
    dots.forEach((d, n) => {
      d.classList.toggle("done", n < i);
      if (n === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
      d.querySelector(".dot").textContent = n < i ? "✓" : n + 1;
    });
    $(".count").textContent = `Etapa ${i + 1} de ${steps.length}`;
    $(".track i").style.transform = `scaleX(${i / (steps.length - 1)})`;
    back.hidden = i === 0;
    mail.hidden = !final || !links.email;
    next.textContent = final ? "Finalizar no WhatsApp" : i === 2 ? "Revisar pedido" : "Continuar";
    status.textContent = ""; after.hidden = true;
    if (final) review();
    if (!move) return;
    steps[i].querySelector("h3").focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 80) form.scrollIntoView();
  };

  back.addEventListener("click", () => show(current - 1));
  form.addEventListener("input", e => {
    if (!rules[e.target.name]) return;
    mark(e.target.name, "");
    if (!form.querySelector(".bad")) status.textContent = "";
  });
  form.addEventListener("focusout", e => {
    if (e.target.name === "orcamento" && money(val("orcamento"))) e.target.value = money(val("orcamento"));
    const d = e.target.name === "telefone" && phoneDigits(e.target.value);
    if (d && /^\d{10,11}$/.test(d)) e.target.value = `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (current < steps.length - 1) { if (check(current)) show(current + 1); return; }
    const bad = [0, 1, 2].find(i => Object.keys(rules).some(n => steps[i].contains(document.getElementById("e-" + n)) && rules[n](val(n))));
    if (bad !== undefined) { show(bad); check(bad); return; }
    const via = e.submitter ? e.submitter.value : "whatsapp";
    last = message(); after.hidden = false;
    $(".open").hidden = via !== "whatsapp" || !links.whatsapp;
    if (!links[via]) { status.textContent = "Este canal ainda não está disponível. Copie a mensagem."; return; }
    if (via === "whatsapp") {
      const url = links.whatsapp + "?text=" + encodeURIComponent(last);
      $(".open").href = url;
      window.open(url, "_blank", "noopener");
      status.textContent = "Quase lá! O pedido só chega depois que você tocar em enviar dentro do WhatsApp.";
    } else {
      location.href = links.email + "?subject=" + encodeURIComponent("Orçamento de projeto") + "&body=" + encodeURIComponent(last.replace(/\n/g, "\r\n"));
      status.textContent = "Quase lá! Toque em enviar no seu aplicativo de e-mail. Se ele não abriu, copie a mensagem.";
    }
  });
  $(".copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(last); status.textContent = "Mensagem copiada."; }
    catch { status.textContent = "Não foi possível copiar neste navegador."; }
  });

  // Botões de "Soluções" e "Projetos" já deixam tamanho e tipo marcados
  const preset = (name, v) => { form.elements[name].value = v; mark(name, ""); if (current === steps.length - 1) review(); };
  document.querySelectorAll("[data-size]").forEach(a => a.addEventListener("click", () => preset("tamanho", a.dataset.size)));
  document.querySelectorAll("[data-type]").forEach(a => a.addEventListener("click", () => preset("tipo", a.dataset.type)));
  show(0, false);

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
  // O vídeo toca só quando aparece na tela e respeita "reduzir movimento"
  const video = document.querySelector("video[data-autoplay]");
  if (video && !calm.matches && "IntersectionObserver" in window) new IntersectionObserver(([e]) => {
    if (e.isIntersecting) video.play().catch(() => {}); else video.pause();
  }, { threshold: .4 }).observe(video);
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
