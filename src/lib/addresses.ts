
import { getAuth } from "./auth";

const api = "https://ecommerce.routemisr.com/api/v1";

export type AddressInput = {
  name: string;
  details: string;
  phone: string;
  city: string;
};

export type Address = AddressInput & {
  _id: string;
};

async function request(
  path: string,
  method = "GET",
  body?: AddressInput
) {
  const auth = getAuth();

  if (!auth) {
    throw new Error("Please sign in first.");
  }

  const res = await fetch(`${api}${path}`, {
    method,
    cache: "no-store",
    headers: {
      token: auth.token,
      "Content-Type": "application/json",
    },
    ...(body
      ? { body: JSON.stringify(body) }
      : {}),
  });

  const data = await res.json().catch(() => null);

  if (
    !res.ok ||
    !data ||
    data.status === "fail" ||
    data.status === "error"
  ) {
    throw new Error(
      data?.message || "Something went wrong."
    );
  }

  if (getAuth()?.token !== auth.token) {
    throw new Error("Your session has changed.");
  }

  return data;
}

export async function getAddresses(): Promise<Address[]> {
  const res = await request("/addresses");

  if (!Array.isArray(res.data)) {
    throw new Error("Could not load addresses.");
  }

  return res.data;
}

export async function addAddress(
  values: AddressInput
): Promise<Address[]> {
  const res = await request(
    "/addresses",
    "POST",
    values
  );

  return Array.isArray(res.data)
    ? res.data
    : getAddresses();
}

export async function removeAddress(
  id: string
): Promise<Address[]> {
  const res = await request(
    `/addresses/${encodeURIComponent(id)}`,
    "DELETE"
  );

  return Array.isArray(res.data)
    ? res.data
    : getAddresses();
}

export async function updateAddress(
  id: string,
  values: AddressInput
): Promise<{
  addresses: Address[];
  warning?: string;
}> {
  const token = getAuth()?.token;
  const before = await getAddresses();

  const old = before.find(
    (address) => address._id === id
  );

  if (!old) {
    throw new Error("Address not found.");
  }

  if (
    old.name === values.name &&
    old.city === values.city &&
    old.details === values.details &&
    old.phone === values.phone
  ) {
    return { addresses: before };
  }

  const after = await addAddress(values);

  const previousIds = new Set(
    before.map((address) => address._id)
  );

  const created = after.find(
    (address) =>
      !previousIds.has(address._id) &&
      address.name === values.name &&
      address.city === values.city &&
      address.details === values.details &&
      address.phone === values.phone
  );

  if (!created) {
    return {
      addresses: after,
      warning:
        "Could not confirm the new address. Your original address has been kept.",
    };
  }

  if (getAuth()?.token !== token) {
    throw new Error("Your session has changed.");
  }

  try {
    const addresses = await removeAddress(id);

    return { addresses };
  } catch {
    if (getAuth()?.token !== token) {
      throw new Error("Your session has changed.");
    }

    const addresses = await getAddresses().catch(
      () => after
    );

    return {
      addresses,
      warning:
        "The new address was saved, but removal of the old address could not be confirmed. Please review your saved addresses.",
    };
  }
}
