import type { Chapter } from "@/data/chapters";

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

/**
 * Builds the chapter detail panel shown on the LEFT of the opened view
 * (the society logo sits on the RIGHT and stays put while this panel scrolls).
 */
export function createChapterPanel(chapter: Chapter): HTMLElement {
  const panel = document.createElement("div");
  panel.className = "chapter-whirl__detail-body";
  panel.style.setProperty("--accent", chapter.accent);

  const header = document.createElement("div");
  header.innerHTML = `
    <div class="fcr-eyebrow">
      <span class="fcr-abbr">${chapter.abbr}</span>
      <span class="fcr-branch">IEEE SB VJEC · Student Chapter</span>
    </div>
    <h3 class="fcr-title"></h3>
    <p class="fcr-desc"></p>
    <div class="fcr-team-head">
      <span></span>
      <span class="fcr-count">${chapter.members.length} members</span>
    </div>
    <ul class="fcr-list" role="list"></ul>
    <p class="fcr-hint">Press Esc or use the Back button to return to the cards</p>`;
  // Text content set via properties so nothing is ever double-escaped.
  (header.querySelector(".fcr-title") as HTMLElement).textContent = chapter.name;
  (header.querySelector(".fcr-desc") as HTMLElement).textContent = chapter.description;
  (header.querySelector(".fcr-team-head > span:first-child") as HTMLElement).textContent =
    chapter.teamTitle;

  const list = header.querySelector(".fcr-list") as HTMLElement;

  for (const member of chapter.members) {
    const li = document.createElement("li");
    li.className = "fcr-member" + (member.advisor ? " is-advisor" : "");

    const avatar = document.createElement("span");
    avatar.className = "fcr-avatar";
    avatar.setAttribute("aria-hidden", "true");

    if (member.img) {
      const img = document.createElement("img");
      img.src = member.img;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => {
        img.remove();
        avatar.classList.add("is-initials");
        avatar.textContent = initials(member.name);
      });
      avatar.append(img);
    } else {
      avatar.classList.add("is-initials");
      avatar.textContent = initials(member.name);
    }

    const who = document.createElement("span");
    who.className = "fcr-who";
    const name = document.createElement("strong");
    name.textContent = member.name;
    const role = document.createElement("em");
    role.textContent = member.role;
    who.append(name, role);

    li.append(avatar, who);
    list.append(li);
  }

  panel.append(header);
  return panel;
}
