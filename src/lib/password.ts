
const api = "https://ecommerce.routemisr.com/api/v1/auth";

type PasswordResponse = {
  status?: string;
  statusMsg?: string;
  message?: string;
  token?: string;
};

async function request(
  path: string,
  method: "POST" | "PUT",
  body: Record<string, string>
): Promise<PasswordResponse> {
  const res = await fetch(`${api}/${path}`, {
    method,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => null);

  if (
    !res.ok ||
    !data ||
    data.status === "fail" ||
    data.status === "error" ||
    data.statusMsg === "fail"
  ) {
    throw new Error(
      data?.message || "Something went wrong. Please try again."
    );
  }

  return data;
}

export async function forgotPassword(email: string) {
  return request("forgotPasswords", "POST", {
    email,
  });
}

export async function verifyResetCode(resetCode: string) {
  return request("verifyResetCode", "POST", {
    resetCode,
  });
}

export async function resetPassword(
  email: string,
  newPassword: string
) {
  return request("resetPassword", "PUT", {
    email,
    newPassword,
  });
}
