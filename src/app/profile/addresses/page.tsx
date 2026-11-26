
"use client";

import { FaSpinner } from "react-icons/fa6";
import Loading from "@/components/layout/Loading";
import {
  useEffect,
  useRef,
  useState,
} from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaUser,
  FaMapMarkerAlt,
  FaCog,
  FaPhoneAlt,
  FaCity,
  FaTrash,
  FaPen,
} from "react-icons/fa";
import {
  FiChevronRight,
  FiPlus,
  FiX,
  FiSave,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import { getAuth } from "@/lib/auth";
import {
  getAddresses,
  addAddress,
  removeAddress,
  updateAddress,
  type Address,
  type AddressInput,
} from "@/lib/addresses";

const emptyForm: AddressInput = {
  name: "",
  city: "",
  details: "",
  phone: "",
};

const inputClass =
  "h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm text-slate-800 outline-none placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100";

const greenButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-green-200 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50";

const iconButton =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition hover:bg-gray-200 disabled:opacity-50";

export default function AddressesPage() {
  const router = useRouter();
  const busy = useRef(false);

  const [addresses, setAddresses] =
    useState<Address[]>([]);

  const [form, setForm] =
    useState<AddressInput>(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [deleteId, setDeleteId] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const [warning, setWarning] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!getAuth()) {
        router.replace("/login");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const data = await getAddresses();

        if (active) {
          setAddresses(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load addresses."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    function syncAuth() {
      if (!getAuth()) {
        setAddresses([]);
        setModal(false);
        setDeleteId("");
        router.replace("/login");
      }
    }

    window.addEventListener(
      "auth-updated",
      syncAuth
    );

    return () => {
      active = false;

      window.removeEventListener(
        "auth-updated",
        syncAuth
      );
    };
  }, [router, retry]);

  useEffect(() => {
    if (!modal && !deleteId) return;

    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKey(event: KeyboardEvent) {
      if (
        event.key === "Escape" &&
        !busy.current
      ) {
        setModal(false);
        setDeleteId("");
      }
    }

    window.addEventListener(
      "keydown",
      handleKey
    );

    return () => {
      document.body.style.overflow = previous;

      window.removeEventListener(
        "keydown",
        handleKey
      );
    };
  }, [modal, deleteId]);

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [success]);

  function changeField(
    field: keyof AddressInput,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setFormError("");
  }

  function openAdd() {
    setEditId("");
    setForm({ ...emptyForm });
    setFormError("");
    setActionError("");
    setSuccess("");
    setWarning("");
    setModal(true);
  }

  function openEdit(address: Address) {
    setEditId(address._id);

    setForm({
      name: address.name,
      city: address.city,
      details: address.details,
      phone: address.phone,
    });

    setFormError("");
    setActionError("");
    setSuccess("");
    setWarning("");
    setModal(true);
  }

  function closeModal() {
    if (busy.current) return;

    setModal(false);
    setEditId("");
    setFormError("");
  }

  async function saveAddress(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy.current) return;

    const values: AddressInput = {
      name: form.name.trim(),
      city: form.city.trim(),
      details: form.details.trim(),
      phone: form.phone.trim(),
    };

    if (values.name.length < 2) {
      setFormError(
        "Please enter a valid address name."
      );

      return;
    }

    if (!values.city || !values.details) {
      setFormError(
        "Please enter your complete address."
      );

      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(values.phone)) {
      setFormError(
        "Please enter a valid Egyptian phone number."
      );

      return;
    }

    busy.current = true;
    setSaving(true);
    setFormError("");
    setActionError("");
    setWarning("");
    setSuccess("");

    const token = getAuth()?.token;

    try {
      if (editId) {
        const result = await updateAddress(
          editId,
          values
        );

        if (getAuth()?.token !== token) return;

        setAddresses(result.addresses);

        if (result.warning) {
          setWarning(result.warning);
        } else {
          setSuccess(
            "Address updated successfully."
          );
        }
      } else {
        const data = await addAddress(values);

        if (getAuth()?.token !== token) return;

        setAddresses(data);

        setSuccess(
          "Address added successfully."
        );
      }

      setModal(false);
      setEditId("");
      setForm({ ...emptyForm });
    } catch (err) {
      if (getAuth()?.token !== token) return;

      setFormError(
        err instanceof Error
          ? err.message
          : "Could not save address."
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function deleteAddress() {
    if (busy.current || !deleteId) return;

    busy.current = true;
    setRemoving(true);
    setActionError("");
    setSuccess("");
    setWarning("");

    const token = getAuth()?.token;

    try {
      const data = await removeAddress(deleteId);

      if (getAuth()?.token !== token) return;

      setAddresses(data);

      setSuccess(
        "Address removed successfully."
      );
    } catch (err) {
      if (getAuth()?.token !== token) return;

      setActionError(
        err instanceof Error
          ? err.message
          : "Could not remove address."
      );
    } finally {
      busy.current = false;
      setRemoving(false);
      setDeleteId("");
    }
  }

  return (
    <main className="bg-[#f8fafb]">
      <div className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-xs sm:text-sm"
          >
            <Link
              href="/"
              className="text-white/70 hover:text-white"
            >
              Home
            </Link>

            <span className="text-white/50">/</span>

            <span>My Account</span>
          </nav>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-lg sm:h-16 sm:w-16">
              <FaUser size={27} />
            </span>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                My Account
              </h1>

              <p className="mt-1 text-sm leading-6 text-white/90">
                Manage your addresses and account settings
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid min-h-[340px] max-w-[1280px] grid-cols-1 items-start gap-6 px-4 py-8 sm:px-6 md:min-h-[440px] md:grid-cols-[minmax(210px,29%)_minmax(0,1fr)] lg:min-h-[560px] lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
          <h2 className="border-b border-gray-100 px-4 py-4 text-sm font-bold text-slate-900">
            My Account
          </h2>

          <div className="space-y-1 p-2">
            <Link
              href="/profile/addresses"
              aria-current="page"
              className="flex items-center gap-3 rounded-xl bg-[#eefbf3] px-3 py-3 text-sm font-medium text-green-700"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-500 text-white">
                <FaMapMarkerAlt size={15} />
              </span>

              <span className="flex-1">
                My Addresses
              </span>

              <FiChevronRight
                size={15}
                className="text-green-500"
              />
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-600 transition hover:bg-gray-50"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                <FaCog size={15} />
              </span>

              <span className="flex-1">
                Settings
              </span>

              <FiChevronRight
                size={15}
                className="text-gray-400"
              />
            </Link>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 sm:text-xl">
                My Addresses
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
                Manage your saved delivery addresses
              </p>
            </div>

            <button
              type="button"
              onClick={openAdd}
              disabled={loading || !!error || removing}
              className={`${greenButton} shrink-0 px-3 sm:px-5`}
            >
              <FiPlus
                size={18}
                className="shrink-0"
              />

              <span className="max-w-[80px] sm:max-w-none">
                Add Address
              </span>
            </button>
          </div>

          {success && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700"
            >
              <FiCheckCircle className="shrink-0" />

              {success}
            </div>
          )}

          {warning && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700"
            >
              <FiAlertCircle className="mt-0.5 shrink-0" />

              {warning}
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              <FiAlertCircle className="mt-0.5 shrink-0" />

              {actionError}
            </div>
          )}

          {loading ? (
            <Loading />
          ) : error ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
              <FiAlertCircle
                size={35}
                className="mx-auto mb-4 text-red-500"
              />

              <h3 className="font-bold text-slate-900">
                Could not load addresses
              </h3>

              <p className="mt-2 text-sm text-red-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRetry((prev) => prev + 1)
                }
                className={`${greenButton} mt-5`}
              >
                Try Again
              </button>
            </div>
          ) : addresses.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-5 py-12 text-center">
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <FaMapMarkerAlt size={23} />
              </span>

              <h3 className="text-base font-bold text-slate-900">
                No Addresses Yet
              </h3>

              <p className="mt-2 max-w-[310px] text-sm leading-5 text-gray-500">
                Add your first delivery address to make checkout faster and easier.
              </p>

              <button
                type="button"
                onClick={openAdd}
                className={`${greenButton} mt-6`}
              >
                <FiPlus size={17} />

                Add Your First Address
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((address) => (
                <article
                  key={address._id}
                  className="relative flex min-w-0 items-start gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eefbf3] text-[#16a34a]">
                    <FaMapMarkerAlt size={18} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
                          {address.name}
                        </h3>

                        <p className="mt-1 break-words text-sm text-slate-600">
                          {address.details}
                        </p>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          title="Edit address"
                          aria-label={`Edit ${address.name}`}
                          disabled={saving || removing}
                          onClick={() => openEdit(address)}
                          className={`${iconButton} hover:text-green-600`}
                        >
                          <FaPen size={13} />
                        </button>

                        <button
                          type="button"
                          title="Remove address"
                          aria-label={`Remove ${address.name}`}
                          disabled={saving || removing}
                          onClick={() => {
                            setDeleteId(address._id);
                            setActionError("");
                          }}
                          className={`${iconButton} hover:bg-red-50 hover:text-red-500`}
                        >
                          <FaTrash size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-col gap-3 text-xs text-slate-500 xl:flex-row xl:flex-wrap xl:items-center">
                      <p className="flex items-center gap-2">
                        <FaPhoneAlt
                          size={12}
                          className="shrink-0"
                        />

                        {address.phone}
                      </p>

                      <p className="flex items-center gap-2">
                        <FaCity
                          size={13}
                          className="shrink-0"
                        />

                        <span className="break-words">
                          {address.city}
                        </span>
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close address form"
            onClick={closeModal}
            className="absolute inset-0 bg-black/40"
          />

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="address-title"
            className="relative max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
                  <FaMapMarkerAlt size={19} />
                </span>

                <div>
                  <h2
                    id="address-title"
                    className="text-lg font-bold text-slate-900"
                  >
                    {editId
                      ? "Edit Address"
                      : "Add New Address"}
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {editId
                      ? "Update your delivery address"
                      : "Enter your delivery address details"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200"
              >
                <FiX size={18} />
              </button>
            </div>

            <form
              onSubmit={saveAddress}
              className="space-y-5 p-5 sm:p-6"
            >
              <div>
                <label
                  htmlFor="addressName"
                  className="mb-2 block text-xs font-medium text-slate-700"
                >
                  Address Name{" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="addressName"
                  required
                  autoFocus
                  minLength={2}
                  value={form.name}
                  onChange={(e) =>
                    changeField(
                      "name",
                      e.target.value
                    )
                  }
                  placeholder="e.g. Home, Work"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="addressCity"
                  className="mb-2 block text-xs font-medium text-slate-700"
                >
                  City{" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="addressCity"
                  required
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(e) =>
                    changeField(
                      "city",
                      e.target.value
                    )
                  }
                  placeholder="e.g. Cairo, Alexandria, Giza"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="addressDetails"
                  className="mb-2 block text-xs font-medium text-slate-700"
                >
                  Street Address{" "}
                  <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="addressDetails"
                  required
                  rows={3}
                  autoComplete="street-address"
                  value={form.details}
                  onChange={(e) =>
                    changeField(
                      "details",
                      e.target.value
                    )
                  }
                  placeholder="Street name, building number, floor, apartment..."
                  className={`${inputClass} h-auto resize-none py-3`}
                />
              </div>

              <div>
                <label
                  htmlFor="addressPhone"
                  className="mb-2 block text-xs font-medium text-slate-700"
                >
                  Phone Number{" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="addressPhone"
                  type="tel"
                  required
                  maxLength={11}
                  pattern="01[0125][0-9]{8}"
                  autoComplete="tel-national"
                  value={form.phone}
                  onChange={(e) =>
                    changeField(
                      "phone",
                      e.target.value.replace(/\D/g, "")
                    )
                  }
                  placeholder="01xxxxxxxxx"
                  className={inputClass}
                />

                <p className="mt-1.5 text-[11px] text-gray-400">
                  Egyptian numbers only
                </p>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-600"
                >
                  <FiAlertCircle className="shrink-0" />

                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-200 px-5 py-3 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={greenButton}
                >
                  {saving ? (
                    <FaSpinner size={16} className="animate-spin text-white" />
                  ) : (
                    <FiSave size={15} />
                  )}

                  {saving
                    ? "Saving..."
                    : editId
                      ? "Save Changes"
                      : "Save Address"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Cancel removal"
            onClick={() => {
              if (!busy.current) {
                setDeleteId("");
              }
            }}
            className="absolute inset-0 bg-black/40"
          />

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl"
          >
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <FaTrash size={21} />
            </span>

            <h2
              id="delete-title"
              className="text-lg font-bold text-slate-900"
            >
              Remove Address?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to remove this saved delivery address?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={removing}
                onClick={() => setDeleteId("")}
                className="flex-1 rounded-lg border border-gray-200 py-3 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={removing}
                onClick={() => void deleteAddress()}
                className="flex-1 rounded-lg bg-red-500 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50"
              >
                {removing
                  ? <><FaSpinner size={14} className="mr-2 inline animate-spin" />Removing...</>
                  : "Remove"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
