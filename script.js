"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const externalLink = (label, url, className = "") => {
  const link = make("a", className, label);
  link.href = url;
  const protocol = new URL(url, window.location.href).protocol;
  if (protocol === "http:" || protocol === "https:") {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
};

const addTagList = (items, className = "tag-list") => {
  const list = make("div", className);
  items.forEach((item) => list.append(make("span", "tech-tag", item)));
  return list;
};

function renderProfile(data) {
  $("#profile-location").textContent = `${data.profile.location} · Open to relocate`;
  $("#profile-name").textContent = data.profile.name;
  $("#profile-headline").textContent = data.profile.headline;
  $("#profile-summary").textContent = data.profile.summary;
  $("#availability").textContent = data.profile.availability;
  $("#relocation").textContent = `Relocation: ${data.profile.relocation}`;

  const social = $("#social-links");
  [
    ["Portfolio", data.profile.links.portfolio],
    ["LinkedIn", data.profile.links.linkedin],
    ["GitHub", data.profile.links.github],
    ["Credly", data.profile.links.credly]
  ].forEach(([label, url]) => social.append(externalLink(`${label} ↗`, url)));

  const metrics = [
    ["8.22 / 10", "B.Tech CGPA · 2027"],
    ["81.65%", "Diploma"],
    ["80.33%", "HSC"],
    ["100+ hrs", "Odia audio curated"],
    ["99%+", "QA accuracy benchmark"]
  ];
  const quickMetrics = $("#quick-metrics");
  metrics.forEach(([value, label]) => {
    const row = make("div", "metric");
    row.append(make("span", "metric-value", value), make("span", "metric-label", label));
    quickMetrics.append(row);
  });
  $("#quick-focus").textContent = data.quickFocus;

  const resumeSlot = $("#resume-slot");
  if (data.resume.available) {
    const link = make("a", "resume-link", "Download resume PDF ↓");
    link.href = data.resume.path;
    resumeSlot.replaceChildren(link);
  }
}

const projectFilters = ["All", "Flagship", "AI & Data", "Full-Stack & Backend", "Systems & Automation", "IoT / Embedded"];

function renderFilters(projects) {
  const container = $("#project-filters");
  projectFilters.forEach((filter, index) => {
    const button = make("button", "filter-pill", filter);
    button.type = "button";
    button.dataset.filter = filter;
    button.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    button.addEventListener("click", () => {
      container.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.setAttribute("aria-pressed", String(pill === button));
      });
      renderProjects(projects, filter);
    });
    container.append(button);
  });
}

function renderProjects(projects, filter = "All") {
  const grid = $("#project-grid");
  grid.replaceChildren();
  const visible = projects.filter((project) => filter === "All" || project.categories.includes(filter));

  visible.forEach((project) => {
    const card = make("article", `project-card${project.spotlight ? " is-spotlight" : ""} reveal`);
    card.dataset.projectId = project.id;
    const topLine = make("div", "project-topline");
    if (project.spotlight) topLine.append(make("span", "spotlight-label", "Spotlight"));
    topLine.append(make("span", "project-status", project.status));
    card.append(topLine, make("h3", "", project.title), make("p", "project-subtitle", project.subtitle));
    card.append(make("p", "project-description", project.description));

    const highlights = make("ul", "project-highlights");
    project.highlights.forEach((item) => highlights.append(make("li", "", item)));
    card.append(highlights, addTagList(project.stack));

    const links = make("div", "project-links");
    project.links.forEach((item) => links.append(externalLink(`${item.label} ↗`, item.url)));
    if (project.caseStudy) {
      const caseButton = make("button", "case-study-button", "Case study →");
      caseButton.type = "button";
      caseButton.addEventListener("click", () => openCaseStudy(project));
      links.append(caseButton);
    }
    card.append(links);
    grid.append(card);
  });
  observeReveals();
}

function openCaseStudy(project) {
  const dialog = $("#case-dialog");
  $("#dialog-title").textContent = project.title;
  const content = $("#dialog-content");
  content.replaceChildren();

  [
    ["Problem", project.caseStudy.problem],
    ["Architecture", project.caseStudy.architecture],
    ["Stack", project.stack.join(" · ")],
    ["Key learnings", project.caseStudy.learnings]
  ].forEach(([heading, body]) => {
    const section = make("section", "dialog-section");
    section.append(make("h3", "", heading), make("p", "", body));
    content.append(section);
  });

  const linksSection = make("section", "dialog-section");
  linksSection.append(make("h3", "", "Explore"));
  const links = make("div", "dialog-links");
  project.caseStudy.links.forEach((item) => links.append(externalLink(`${item.label} ↗`, item.url)));
  linksSection.append(links);
  content.append(linksSection);
  dialog.showModal();
  $(".dialog-close", dialog).focus();
}

function renderExperience(items) {
  const list = $("#experience-list");
  items.forEach((item) => {
    const article = make("article", "timeline-item reveal");
    article.append(make("p", "timeline-date", `${item.duration} · ${item.location}`));
    const detail = make("div");
    detail.append(make("h3", "", item.role), make("p", "timeline-org", item.organization));
    const bullets = make("ul");
    item.bullets.forEach((bullet) => bullets.append(make("li", "", bullet)));
    detail.append(bullets);
    article.append(detail);
    list.append(article);
  });
}

function renderEducation(items, coursework) {
  const list = $("#education-list");
  items.forEach((item) => {
    const card = make("article", "education-card reveal");
    card.append(make("span", "education-score", item.score), make("h3", "", item.degree));
    const institution = item.url ? externalLink(item.institution, item.url) : make("span", "", item.institution);
    card.append(institution, make("p", "", item.duration));
    list.append(card);
  });
  const courseworkPlaceholder = $("#coursework-list");
  const courseworkTags = addTagList(coursework, "tag-list");
  courseworkTags.id = courseworkPlaceholder.id;
  courseworkPlaceholder.replaceWith(courseworkTags);
}

function renderSkills(groups) {
  const grid = $("#skills-grid");
  groups.forEach((group) => {
    const card = make("article", "skill-card reveal");
    card.append(make("h3", "", group.group), addTagList(group.items));
    grid.append(card);
  });
}

function renderCertifications(items) {
  const list = $("#certification-list");
  items.forEach((item, index) => {
    const card = make("article", "cert-card reveal");
    if (index >= 5) card.hidden = true;
    const detail = make("div");
    detail.append(make("h3", "", item.name), make("p", "", item.issuer));
    card.append(detail, make("span", "cert-date", item.date));
    list.append(card);
  });

  const toggle = $("#certifications-toggle");
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    list.querySelectorAll(".cert-card").forEach((card, index) => {
      if (index >= 5) card.hidden = expanded;
    });
    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.textContent = expanded ? "Show all 10" : "Show fewer";
  });
}

function renderOptionalWriting(entries) {
  const liveEntries = entries.filter((entry) => {
    try {
      const url = new URL(entry.url);
      return (url.protocol === "https:" || url.protocol === "http:") && Boolean(entry.title);
    } catch {
      return false;
    }
  });
  if (liveEntries.length === 0) return;

  const section = $("#writing-section");
  const list = $("#writing-list");
  liveEntries.forEach((entry) => {
    const card = make("article", "writing-card");
    card.append(make("h3", "", entry.title));
    if (entry.description) card.append(make("p", "", entry.description));
    card.append(externalLink(`${entry.label || "Read"} ↗`, entry.url));
    list.append(card);
  });
  section.hidden = false;
}

function renderLanguages(items) {
  const list = $("#language-list");
  items.forEach((item) => list.append(make("span", "language-item", item)));
}

function setupTheme() {
  const toggle = $(".theme-toggle");
  let userSelectedTheme;
  try {
    const savedTheme = localStorage.getItem("portfolio-theme");
    userSelectedTheme = savedTheme === "light" || savedTheme === "dark";
  } catch {
    userSelectedTheme = false;
  }
  const setLabel = () => {
    const isLight = document.documentElement.dataset.theme === "light";
    toggle.setAttribute("aria-pressed", String(isLight));
    toggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
    $("span", toggle).textContent = isLight ? "Dark" : "Light";
  };
  setLabel();
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  systemTheme.addEventListener("change", (event) => {
    if (userSelectedTheme) return;
    document.documentElement.dataset.theme = event.matches ? "dark" : "light";
    setLabel();
  });
  toggle.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    userSelectedTheme = true;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme still changes for this page view if storage is unavailable.
    }
    setLabel();
  });
}

function setupNavigation() {
  const toggle = $(".menu-toggle");
  const menu = $("#primary-menu");
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", `${open ? "Close" : "Open"} navigation menu`);
    menu.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setOpen(false);
  });
}

function setupDialog() {
  const dialog = $("#case-dialog");
  $(".dialog-close", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function setupCopyEmail(email) {
  const button = $("#copy-email");
  const toast = $("#toast");
  let clearToast;
  button.addEventListener("click", async () => {
    window.clearTimeout(clearToast);
    try {
      await navigator.clipboard.writeText(email);
      toast.textContent = "Copied!";
    } catch {
      toast.textContent = `Copy unavailable here. Email: ${email}`;
    }
    clearToast = window.setTimeout(() => {
      toast.textContent = "";
    }, 3500);
  });
}

let revealObserver;
function observeReveals() {
  const pending = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    pending.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.08, rootMargin: "0px 0px -24px 0px"});
  }
  pending.forEach((item) => revealObserver.observe(item));
}

function setUpdatedDate(dateString) {
  const time = $("#last-updated");
  const date = new Date(`${dateString} UTC`);
  if (Number.isNaN(date.getTime())) return;
  time.dateTime = date.toISOString().slice(0, 10);
  time.textContent = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  }).format(date);
}

async function initializePortfolio() {
  setupTheme();
  setupNavigation();
  setupDialog();
  try {
    const response = await fetch("./data/portfolio.json");
    if (!response.ok) throw new Error(`Portfolio data request failed: ${response.status}`);
    const data = await response.json();
    renderProfile(data);
    renderFilters(data.projects);
    renderProjects(data.projects);
    renderExperience(data.experience);
    renderEducation(data.education, data.coursework);
    renderSkills(data.skills);
    renderCertifications(data.certifications);
    renderOptionalWriting(data.writing);
    renderLanguages(data.languages);
    setUpdatedDate(data.updated);
    setupCopyEmail(data.profile.email);
    observeReveals();
  } catch (error) {
    console.error("Could not initialize portfolio content.", error);
    $("#load-error").hidden = false;
  }
}

initializePortfolio();
