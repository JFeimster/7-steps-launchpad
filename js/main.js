const state = {
  site: null,
  steps: [],
};

async function loadJson(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }
  return response.json();
}

function renderHero(site, steps) {
  document.getElementById("hero-subtitle").textContent = site.hero.subtitle;
  document.getElementById("hero-description").textContent = site.hero.description;

  const primary = document.getElementById("hero-primary-cta");
  primary.textContent = site.hero.primaryCta.label;
  primary.href = site.hero.primaryCta.url;

  const trustStrip = document.getElementById("trust-strip");
  trustStrip.innerHTML = "";
  site.hero.trust.forEach((item) => {
    const pill = document.createElement("div");
    pill.className = "trust-pill";
    pill.textContent = item;
    trustStrip.appendChild(pill);
  });

  const launchSequence = document.getElementById("launch-sequence");
  launchSequence.innerHTML = "";
  steps.forEach((step) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="sequence-number">${step.number}</span>
      <span class="sequence-text">${step.navLabel}</span>
    `;
    launchSequence.appendChild(li);
  });
}

function renderStepNav(steps) {
  const nav = document.getElementById("step-nav");
  nav.innerHTML = "";
  steps.forEach((step) => {
    const link = document.createElement("a");
    link.href = `#step-${step.number}`;
    link.textContent = `${step.number}. ${step.navLabel}`;
    nav.appendChild(link);
  });
}

function createPointCard(point) {
  return `
    <div class="point-card">
      <strong>${point.title}</strong>
      <p>${point.body}</p>
    </div>
  `;
}

function createStepActions(actions = []) {
  if (!actions.length) return "";
  return `
    <div class="step-actions">
      ${actions
        .map(
          (action) => `
            <a
              class="btn ${action.variant === "primary" ? "btn-primary" : "btn-secondary"} ${action.large ? "btn-lg" : ""}"
              href="${action.url}"
              ${action.external ? 'target="_blank" rel="noopener noreferrer"' : ""}
            >
              ${action.label}
            </a>
          `
        )
        .join("")}
    </div>
  `;
}

function renderSteps(steps) {
  const root = document.getElementById("steps-root");
  root.innerHTML = "";

  steps.forEach((step) => {
    const article = document.createElement("article");
    article.className = `step-card reveal ${step.themeClass || ""}`;
    article.id = `step-${step.number}`;
    article.innerHTML = `
      <div class="step-topline">
        <div class="step-number">${step.number}</div>
        <div>
          <div class="step-tag">${step.kicker}</div>
          <h3 class="step-title">${step.title}</h3>
        </div>
      </div>
      <div class="step-copy">
        ${step.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("")}
        ${step.note ? `<div class="step-note"><strong>${step.note.title}</strong><p>${step.note.body}</p></div>` : ""}
      </div>
      ${
        step.points?.length
          ? `<div class="step-points">${step.points.map(createPointCard).join("")}</div>`
          : ""
      }
      ${createStepActions(step.actions)}
    `;
    root.appendChild(article);
  });
}

function buildGeneratedLinks(id, templates) {
  return templates.map((item) => ({
    label: item.label,
    url: `${item.base.replace(/\/$/, "")}/${encodeURIComponent(id)}`,
  }));
}

function renderGeneratedLinks(items) {
  const root = document.getElementById("generated-links");
  root.innerHTML = "";

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "generated-link-card";
    card.innerHTML = `
      <div class="generated-link-label">${item.label}</div>
      <div class="generated-link-row">
        <div class="generated-link-url">${item.url}</div>
        <button class="copy-btn" type="button" data-url="${item.url}">Copy</button>
      </div>
    `;
    root.appendChild(card);
  });

  root.querySelectorAll(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const url = button.getAttribute("data-url");
      try {
        await navigator.clipboard.writeText(url);
        const original = button.textContent;
        button.textContent = "Copied";
        window.setTimeout(() => {
          button.textContent = original;
        }, 1400);
      } catch (error) {
        button.textContent = "Copy failed";
      }
    });
  });
}

function setupBrokerForm(site) {
  const form = document.getElementById("broker-form");
  const input = document.getElementById("broker-id");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const brokerId = input.value.trim();

    if (!brokerId) {
      input.focus();
      return;
    }

    const generated = buildGeneratedLinks(brokerId, site.linkHub.templates);
    renderGeneratedLinks(generated);
  });
}

function setupReveals() {
  const elements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
    }
  );

  elements.forEach((element) => observer.observe(element));
}

function setupActiveStepNav() {
  const links = [...document.querySelectorAll(".step-nav a")];
  const sections = links
    .map((link) => {
      const target = document.querySelector(link.getAttribute("href"));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const match = sections.find((item) => item.target === entry.target);
        if (!match) return;
        if (entry.isIntersecting) {
          links.forEach((link) => link.classList.remove("is-active"));
          match.link.classList.add("is-active");
        }
      });
    },
    {
      rootMargin: "-35% 0px -50% 0px",
      threshold: 0.01,
    }
  );

  sections.forEach((item) => observer.observe(item.target));
}

async function init() {
  try {
    const [site, steps] = await Promise.all([
      loadJson("data/site.json"),
      loadJson("data/steps.json"),
    ]);

    state.site = site;
    state.steps = steps;

    renderHero(site, steps);
    renderStepNav(steps);
    renderSteps(steps);
    setupBrokerForm(site);
    setupReveals();
    setupActiveStepNav();
  } catch (error) {
    console.error(error);
    document.body.innerHTML = `
      <main class="container" style="padding: 4rem 0;">
        <h1 style="font-family: Montserrat, sans-serif; font-weight: 800;">Unable to load the launchpad</h1>
        <p>Please confirm the data files are present and try again.</p>
      </main>
    `;
  }
}

init();
