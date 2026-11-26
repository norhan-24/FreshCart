import { getAuth, saveAuth } from "./auth";

const api = "https://ecommerce.routemisr.com/api/v1";

export type Profile = {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
};

export type ProfileInput = {
  name: string;
  email: string;
  phone: string;
};

export type PasswordInput = {
  currentPassword: string;
  password: string;
  rePassword: string;
};

type ApiError = {
  msg?: string;
  message?: string;
};

type ProfileResponse = {
  message?: string;
  status?: string;
  token?: string;
  user?: Profile;
  data?: Profile;
  decoded?: Profile;
  errors?: ApiError | ApiError[];
};

async function request(
  path: string,
  method = "GET",
  body?: Partial<ProfileInput> | PasswordInput
): Promise<ProfileResponse> {
  const auth = getAuth();

  if (!auth?.token) {
    throw new Error("Please sign in first.");
  }

  const res = await fetch(`${api}${path}`, {
    method,
    cache: "no-store",
    headers: {
      token: auth.token,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data: ProfileResponse | null =
    await res.json().catch(() => null);

  if (
    !res.ok ||
    !data ||
    data.status === "fail" ||
    data.status === "error" ||
    data.message === "fail" ||
    data.message === "error"
  ) {
    const errors = Array.isArray(data?.errors)
      ? data.errors
          .map((item) => item.msg || item.message)
          .filter(Boolean)
          .join(". ")
      : data?.errors?.msg || data?.errors?.message;

    if (errors) {
      throw new Error(errors);
    }

    if (
      data?.message &&
      data.message !== "fail" &&
      data.message !== "error"
    ) {
      throw new Error(data.message);
    }

    if (res.status === 401) {
      throw new Error(
        "Your session has expired. Please sign in again."
      );
    }

    throw new Error(
      `The request failed. API status: ${res.status}.`
    );
  }

  return data;
}

export async function getProfile(): Promise<Profile> {
  const auth = getAuth();

  if (!auth) {
    throw new Error("Please sign in first.");
  }

  const res = await request("/auth/verifyToken");

  return {
    ...(auth.user || {}),
    ...(res.decoded || {}),
  };
}

export async function updateProfile(
  values: ProfileInput
): Promise<Profile> {
  const auth = getAuth();

  if (!auth) {
    throw new Error("Please sign in first.");
  }

  const current = await getProfile();

  const body: Partial<ProfileInput> = {
    name: values.name.trim(),
    phone: values.phone.trim(),
  };

  if (
    values.email.trim().toLowerCase() !==
    (current.email || "").trim().toLowerCase()
  ) {
    body.email = values.email.trim();
  }

  if (getAuth()?.token !== auth.token) {
    throw new Error("Your session has changed.");
  }

  const res = await request(
    "/users/updateMe/",
    "PUT",
    body
  );

  const profile = {
    ...(auth.user || {}),
    ...current,
    ...values,
    ...(res.user || res.data || {}),
  };

  if (getAuth()?.token !== auth.token) {
    throw new Error("Your session has changed.");
  }

  const keep = localStorage.getItem("fc_keep") !== "0";

  saveAuth(
    res.token || auth.token,
    profile,
    keep
  );

  return profile;
}

export async function changePassword(
  values: PasswordInput
) {
  const auth = getAuth();

  if (!auth) {
    throw new Error("Please sign in first.");
  }

  const res = await request(
    "/users/changeMyPassword",
    "PUT",
    values
  );

  if (getAuth()?.token !== auth.token) {
    throw new Error("Your session has changed.");
  }

  if (res.token) {
    const keep =
      localStorage.getItem("fc_keep") !== "0";

    saveAuth(
      res.token,
      res.user || auth.user,
      keep
    );
  }

  return res;
}