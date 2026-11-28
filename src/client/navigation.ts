import { isPage, pages, routeFiles, type PageId } from "../shared/routes.ts";
export function createNavigation(initial: PageId, showPage: () => void) {
  type BrowserEntry = { index: number; url: string | null };
  const native = (
    window as Window & { navigation?: { currentEntry?: BrowserEntry; entries: () => BrowserEntry[] } }
  ).navigation;
  const directory = new URL(".", location.href);
  function entryPage(value: string | null): PageId | undefined {
    if (!value) return;
    const url = new URL(value);
    if (url.origin !== directory.origin || new URL(".", url).pathname !== directory.pathname) return;
    const file = url.pathname.split("/").pop() || "index.html";
    return pages.find((k) => routeFiles[k] === file);
  }
  let page = initial;
  const stamp = history.state?.jurinaTrail;
  const group =
    typeof stamp === "string" ? stamp : "jurina-98-history-" + Math.random().toString(36).slice(2);
  let trail: PageId[] = [initial],
    position = 0;
  if (stamp === group) {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(group) ?? "null");
      const index = history.state?.position;
      if (
        Array.isArray(saved) &&
        saved.every(isPage) &&
        Number.isInteger(index) &&
        saved[index] === initial
      ) {
        trail = saved;
        position = index;
      }
    } catch {}
  }
  function save() {
    try {
      sessionStorage.setItem(group, JSON.stringify(trail));
    } catch {}
  }
  function visits(direction: -1 | 1) {
    const result: { page: PageId; delta: number }[] = [];
    const current = native?.currentEntry;
    if (current && native) {
      const entries = native.entries();
      for (let i = current.index + direction; i >= 0 && i < entries.length; i += direction) {
        const dest = entryPage(entries[i].url);
        if (!dest) break;
        result.push({ page: dest, delta: i - current.index });
      }
    } else {
      for (let i = position + direction; i >= 0 && i < trail.length; i += direction)
        result.push({ page: trail[i], delta: i - position });
    }
    return result;
  }
  function goHistory(amount: number) {
    if (visits(amount < 0 ? -1 : 1).some((v) => v.delta === amount)) history.go(amount);
  }

  function readPageURL() {
    const raw = location.pathname.split("/").pop() || "index.html";
    return pages.find((key) => routeFiles[key] === raw) || "home";
  }
  function navigate(key: PageId, hash = "") {
    if (!isPage(key)) return;
    if (key !== page || hash !== location.hash) {
      const dest = new URL(routeFiles[key], location.href);
      dest.search = location.search;
      dest.hash = hash;
      const newTrail = [...trail.slice(0, position + 1), key];
      try {
        history.pushState({ jurinaTrail: group, position: position + 1 }, "", dest);
        trail = newTrail;
        position++;
        save();
      } catch {
        location.href = dest.href;
        return;
      }
    }
    page = key;
    showPage();
    scrollFragment();
  }
  function scrollFragment() {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      const pane = target?.closest<HTMLElement>(".web-content");
      if (target && pane)
        pane.scrollTop += target.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    }
  }
  try {
    history.replaceState({ jurinaTrail: group, position }, "", location.href);
  } catch {}
  window.addEventListener("popstate", (e) => {
    const idx = e.state?.position;
    page = readPageURL();
    if (Number.isInteger(idx) && trail[idx] === page) position = idx;
    else {
      position = 0;
      trail = [page];
      save();
    }
    showPage();
    scrollFragment();
  });
  function addressText() {
    return "https://www.jurina.org/98/" + (page === "home" ? "" : routeFiles[page]) + location.hash;
  }
  function submitAddress(value: string) {
    let url;
    const raw = value.trim();
    if (!raw) return;
    try {
      url = new URL(
        /^(?:[\w-]+\.)+[\w-]+(?:\/|$)/.test(raw) && !Object.values(routeFiles).includes(raw)
          ? "https://" + raw
          : raw,
        addressText(),
      );
    } catch {
      return;
    }
    if (!["http:", "https:"].includes(url.protocol)) return;
    const leaf = url.pathname.split("/").pop() || "index.html";
    const route = pages.find((k) => routeFiles[k] === leaf);
    if (
      route &&
      ["jurina.org", "www.jurina.org", location.hostname].includes(url.hostname) &&
      /^\/98(?:\/|$)/.test(url.pathname)
    )
      navigate(route, url.hash);
    else window.open(url.href, "_blank", "noopener,noreferrer");
  }

  return {
    get page() {
      return page;
    },
    get canBack() {
      return visits(-1).length > 0;
    },
    get canForward() {
      return visits(1).length > 0;
    },
    navigate,
    goHistory,
    visits,
    addressText,
    submitAddress,
    scrollFragment,
  };
}
