const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const sidebar = $("#sidebar");
const mobileNav = $("#mobile-nav");
const navBackdrop = $("#nav-backdrop");
const mobileViewport = matchMedia("(max-width: 820px)");
const docsPage = document.body.classList.contains("docs-page");

if (docsPage) {
  try {
    const savedTheme = localStorage.getItem("subtly-docs-theme");
    if (savedTheme) root.dataset.theme = savedTheme;
    else if (matchMedia("(prefers-color-scheme: dark)").matches)
      root.dataset.theme = "dark";
  } catch {}
} else {
  root.dataset.theme = "light";
}
root.dataset.bsTheme = root.dataset.theme || "light";

$("#theme")?.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.bsTheme = root.dataset.theme;
  try {
    localStorage.setItem("subtly-docs-theme", root.dataset.theme);
  } catch {}
});

function closeSidebar() {
  const hadFocus = sidebar?.contains(document.activeElement);
  sidebar?.classList.remove("open");
  mobileNav?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
  if (navBackdrop) navBackdrop.hidden = true;
  for (const node of document.querySelectorAll("main, .toc"))
    node.inert = false;
  for (const node of document.querySelectorAll(
    "body > header > :not(#mobile-nav)",
  ))
    node.inert = false;
  sidebar?.removeAttribute("role");
  sidebar?.removeAttribute("aria-modal");
  if (hadFocus) mobileNav?.focus();
}

mobileNav?.addEventListener("click", () => {
  const open = sidebar?.classList.toggle("open") ?? false;
  mobileNav.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("nav-open", open);
  if (navBackdrop) navBackdrop.hidden = !open;
  for (const node of document.querySelectorAll("main, .toc")) node.inert = open;
  for (const node of document.querySelectorAll(
    "body > header > :not(#mobile-nav)",
  ))
    node.inert = open;
  if (open) {
    sidebar.setAttribute("role", "dialog");
    sidebar.setAttribute("aria-modal", "true");
  } else {
    sidebar?.removeAttribute("role");
    sidebar?.removeAttribute("aria-modal");
  }
  if (open) $("#sidebar-close")?.focus();
});
$("#sidebar-close")?.addEventListener("click", closeSidebar);
navBackdrop?.addEventListener("click", closeSidebar);
mobileViewport.addEventListener("change", () => closeSidebar());
sidebar?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeSidebar();
});

for (const pre of document.querySelectorAll("pre")) {
  const wrap = document.createElement("div");
  wrap.className = "codebox";
  pre.before(wrap);
  const head = document.createElement("div");
  head.className = "codehead";
  const language = document.createElement("span");
  const lang =
    pre.firstElementChild?.className.replace("language-", "") || "text";
  language.textContent =
    {
      js: "JavaScript",
      javascript: "JavaScript",
      jsx: "JSX",
      ts: "TypeScript",
      typescript: "TypeScript",
      html: "HTML",
      css: "CSS",
      bash: "Terminal",
      shell: "Terminal",
      text: "Source",
    }[lang] || lang;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-button";
  button.textContent = "Copy";
  button.setAttribute("aria-label", "Copy code example");
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent.trimEnd());
      button.textContent = "Copied";
      button.setAttribute("aria-label", "Code copied");
    } catch {
      button.textContent = "Select code to copy";
    }
    setTimeout(() => {
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy code example");
    }, 1600);
  });
  head.append(language, button);
  wrap.append(head, pre);
}

document
  .querySelector("[data-copy-install]")
  ?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText("npm install subtly");
      button.textContent = "Copied";
      button.setAttribute("aria-label", "npm install command copied");
    } catch {
      button.textContent = "Select";
    }
    setTimeout(() => {
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy npm install command");
    }, 1600);
  });

const toc = $("#toc-links");
for (const [index, heading] of [
  ...document.querySelectorAll("main h2"),
].entries()) {
  heading.id ||= `section-${index}`;
  if (!toc) continue;
  const link = document.createElement("a");
  link.href = `#${heading.id}`;
  link.textContent = heading.textContent;
  toc.append(link);
}

const dialog = $("#search-dialog");
const search = $("#search");
const results = $("#search-results");
const status = $("#search-status");
const searchOpen = $("#search-open");
let index = [];
let activeIndex = -1;
try {
  index = (await import("./search-index.js")).default;
} catch {}

const normalize = (value) =>
  value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();

function scorePage(page, query, terms) {
  const title = normalize(page.title);
  const category = normalize(page.category);
  const description = normalize(page.description);
  const body = normalize(page.text || "");
  const allText = `${title} ${category} ${description} ${body}`;
  let score = 0;

  if (title === query) score += 300;
  else if (title.startsWith(query)) score += 190;
  else if (title.includes(query)) score += 140;
  if (category === query) score += 90;
  else if (category.includes(query)) score += 50;
  if (description.includes(query)) score += 55;
  if (body.includes(query)) score += 18;

  for (const term of terms) {
    if (title.split(/[^a-z0-9]+/).some((word) => word.startsWith(term)))
      score += 38;
    if (category.includes(term)) score += 18;
    if (description.includes(term)) score += 12;
    if (body.includes(term)) score += 3;
  }
  return terms.length && terms.every((term) => allText.includes(term))
    ? score + 20
    : 0;
}

function setActive(nextIndex) {
  const options = [...results.querySelectorAll('[role="option"]')];
  if (!options.length) {
    activeIndex = -1;
    search?.setAttribute("aria-activedescendant", "");
    return;
  }
  activeIndex = (nextIndex + options.length) % options.length;
  options.forEach((option, index) => {
    const selected = index === activeIndex;
    option.setAttribute("aria-selected", String(selected));
    option.classList.toggle("is-active", selected);
  });
  search?.setAttribute("aria-activedescendant", options[activeIndex].id);
  options[activeIndex].scrollIntoView({ block: "nearest" });
}

function renderResults() {
  if (!results || !search) return;
  const query = normalize(search.value);
  const terms = query.split(/\s+/).filter(Boolean);
  results.replaceChildren();
  activeIndex = -1;
  search.setAttribute("aria-activedescendant", "");

  const ranked = query
    ? index
        .map((page) => ({ page, score: scorePage(page, query, terms) }))
        .filter((result) => result.score > 0)
        .sort(
          (a, b) =>
            b.score - a.score || a.page.title.localeCompare(b.page.title),
        )
        .slice(0, 10)
    : ["install", "playground", "catalogue", "api-reference", "html-api"]
        .map((href) => ({
          page: index.find((page) => page.href === `${href}.html`),
        }))
        .filter((result) => result.page);

  search.setAttribute("aria-expanded", String(Boolean(ranked.length)));
  if (status)
    status.textContent = query
      ? `${ranked.length} ${ranked.length === 1 ? "result" : "results"}`
      : "Popular pages";

  for (const [indexNumber, result] of ranked.entries()) {
    const page = result.page;
    const link = document.createElement("a");
    link.id = `search-result-${indexNumber}`;
    link.href = page.href;
    link.setAttribute("role", "option");
    link.setAttribute("aria-selected", "false");
    link.className = "search-result";
    const copy = document.createElement("span");
    copy.className = "search-result-copy";
    const title = document.createElement("strong");
    title.textContent = page.title;
    const description = document.createElement("small");
    description.textContent = page.description;
    copy.append(title, description);
    const category = document.createElement("span");
    category.className = "search-result-category";
    category.textContent = page.category;
    link.append(copy, category);
    results.append(link);
  }

  if (!ranked.length) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    const title = document.createElement("strong");
    title.textContent = "No results found";
    const hint = document.createElement("span");
    hint.textContent = "Try an API name, framework or interaction.";
    empty.append(title, hint);
    results.append(empty);
  }
}

function openSearch() {
  if (!dialog?.showModal) return;
  if (!dialog.open) dialog.showModal();
  renderResults();
  requestAnimationFrame(() => search?.focus());
}

searchOpen?.addEventListener("click", openSearch);
for (const trigger of document.querySelectorAll("[data-search-open]")) {
  trigger.addEventListener("click", () => {
    closeSidebar();
    openSearch();
  });
}
$("#search-close")?.addEventListener("click", () => dialog?.close());
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog?.addEventListener("close", () => searchOpen?.focus());
search?.addEventListener("input", renderResults);
search?.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActive(activeIndex + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActive(
      activeIndex < 0
        ? results.querySelectorAll('[role="option"]').length - 1
        : activeIndex - 1,
    );
  } else if (event.key === "Enter" && activeIndex >= 0) {
    event.preventDefault();
    results.querySelectorAll('[role="option"]')[activeIndex]?.click();
  } else if (event.key === "Escape") {
    event.preventDefault();
    dialog?.close();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Tab" &&
    mobileViewport.matches &&
    sidebar?.classList.contains("open") &&
    !dialog?.open
  ) {
    const stops = [
      mobileNav,
      ...sidebar.querySelectorAll("button, summary, a[href], input"),
    ].filter((node) => node && !node.disabled && node.getClientRects().length);
    const first = stops[0],
      last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  } else if (
    event.key === "/" &&
    !event.metaKey &&
    !event.ctrlKey &&
    !document.activeElement?.isContentEditable &&
    !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)
  ) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === "Escape") closeSidebar();
});

const catalogueFilter = $("#catalogue-filter");
let catalogueStatus;
if (catalogueFilter) {
  catalogueStatus = document.createElement("p");
  catalogueStatus.className = "field-hint catalogue-status";
  catalogueStatus.setAttribute("role", "status");
  catalogueStatus.textContent = "29 helpers. Filter by a task or an API name.";
  catalogueFilter.after(catalogueStatus);
}
catalogueFilter?.addEventListener("input", () => {
  const query = normalize(catalogueFilter.value);
  for (const card of document.querySelectorAll("[data-catalogue]")) {
    card.hidden = !normalize(card.textContent).includes(query);
  }
  let total = 0;
  for (const group of document.querySelectorAll(".task-section")) {
    const count = [...group.querySelectorAll("[data-catalogue]")].filter(
      (card) => !card.hidden,
    ).length;
    group.hidden = count === 0;
    total += count;
  }
  catalogueStatus.textContent = total
    ? `${total} ${total === 1 ? "helper matches" : "helpers match"} your search.`
    : "No helpers match. Try a task such as search, draft or keyboard.";
});
