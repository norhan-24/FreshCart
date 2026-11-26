
export type User = {
  name?: string;
  email?: string;
  role?: string;
};

type Session = {
  token: string;
  user: User | null;
};

export function getAuth(): Session | null {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem("token");

  if (!token) return null;

  const keep = localStorage.getItem("fc_keep");
  const active = sessionStorage.getItem("fc_session");

  if (keep === "0" && active !== "1") {
    clearAuth(false);
    return null;
  }

  let user: User | null = null;

  try {
    const saved = localStorage.getItem("fc_user");
    user = saved ? (JSON.parse(saved) as User) : null;
  } catch {
    user = null;
  }

  return { token, user };
}

export function saveAuth(
  token: string,
  user: User | null,
  keep: boolean
) {
  localStorage.setItem("token", token);
  localStorage.setItem("fc_user", JSON.stringify(user));
  localStorage.setItem("fc_keep", keep ? "1" : "0");

  if (keep) {
    sessionStorage.removeItem("fc_session");
  } else {
    sessionStorage.setItem("fc_session", "1");
  }

  window.dispatchEvent(new Event("auth-updated"));
}

export function clearAuth(notify = true) {
  if (typeof window === "undefined") return;

  localStorage.removeItem("token");
  localStorage.removeItem("fc_user");
  localStorage.removeItem("fc_keep");
  sessionStorage.removeItem("fc_session");

  if (notify) {
    window.dispatchEvent(new Event("auth-updated"));
  }
}
