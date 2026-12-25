export interface SavedCharacter {
  name: string;
  token: string;
}

export function loadCharacters(): SavedCharacter[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(localStorage.getItem("characters") ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (entry): entry is SavedCharacter =>
      typeof entry.name === "string" && typeof entry.token === "string",
  );
}

export function rememberCharacter(name: string, token: string): void {
  const characters = loadCharacters();
  const existing = characters.find((c) => c.token === token);
  if (existing) {
    if (existing.name !== name) {
      existing.name = name;
      localStorage.setItem("characters", JSON.stringify(characters));
    }
  } else {
    characters.push({ name, token });
    localStorage.setItem("characters", JSON.stringify(characters));
  }
}

export function switchCharacter(token: string | null): void {
  if (token === null) {
    localStorage.removeItem("token");
  } else {
    localStorage.setItem("token", token);
  }
  window.location.reload();
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function takeTokenFromLink(): void {
  const hash = window.location.hash;
  if (!hash.startsWith("#token=")) return;
  const token = hash.slice(7);
  if (!UUID_RE.test(token)) return;
  localStorage.setItem("token", token);
  window.history.replaceState(null, "", window.location.pathname);
}
