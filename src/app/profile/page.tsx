
"use client";

import { FaSpinner } from "react-icons/fa6";
import Loading from "@/components/layout/Loading";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaUser,
  FaMapMarkerAlt,
  FaCog,
  FaLock,
  FaSave,
} from "react-icons/fa";
import {
  FiChevronRight,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { getAuth, clearAuth } from "@/lib/auth";
import {
  getProfile,
  updateProfile,
  changePassword,
  type Profile,
  type ProfileInput,
  type PasswordInput,
} from "@/lib/profile";

const inputClass =
  "h-11 w-full rounded-lg border border-gray-200 bg-white px-4 text-sm text-[#253244] outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-100";

type Notice = {
  type: "success" | "error";
  text: string;
};

function CardTitle({
  title,
  desc,
  icon,
  color,
}: {
  title: string;
  desc: string;
  icon: ReactNode;
  color: "green" | "orange";
}) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
          color === "green"
            ? "bg-green-100 text-green-600"
            : "bg-amber-100 text-orange-500"
        }`}
      >
        {icon}
      </span>

      <div>
        <h3 className="text-sm font-bold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-xs text-gray-500">
          {desc}
        </p>
      </div>
    </div>
  );
}

function Message({
  notice,
}: {
  notice: Notice | null;
}) {
  if (!notice) return null;

  return (
    <div
      role={notice.type === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-lg p-3 text-xs leading-5 ${
        notice.type === "success"
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-600"
      }`}
    >
      {notice.type === "success" ? (
        <FiCheckCircle className="mt-0.5 shrink-0" size={15} />
      ) : (
        <FiAlertCircle className="mt-0.5 shrink-0" size={15} />
      )}

      {notice.text}
    </div>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  current = false,
  hint,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  current?: boolean;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={
            current ? "current-password" : "new-password"
          }
          required
          minLength={current ? undefined : 6}
          className={`${inputClass} pr-12`}
        />

        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
        >
          {visible ? (
            <FiEyeOff size={17} />
          ) : (
            <FiEye size={17} />
          )}
        </button>
      </div>

      {hint && (
        <p className="mt-1.5 text-[11px] text-gray-500">
          {hint}
        </p>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();

  const busy = useRef(false);

  const [profile, setProfile] = useState<Profile>({});

  const [form, setForm] = useState<ProfileInput>({
    name: "",
    email: "",
    phone: "",
  });

  const [passwords, setPasswords] =
    useState<PasswordInput>({
      currentPassword: "",
      password: "",
      rePassword: "",
    });

  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  const [loadError, setLoadError] = useState("");

  const [saving, setSaving] = useState(false);

  const [changing, setChanging] = useState(false);

  const [profileNotice, setProfileNotice] =
    useState<Notice | null>(null);

  const [passwordNotice, setPasswordNotice] =
    useState<Notice | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError("");
      if (!getAuth()) {
        router.replace("/login");
        return;
      }

      try {
        const data = await getProfile();

        if (active) {
          setProfile(data);

          setForm({
            name: data.name || "",
            email: data.email || "",
            phone: data.phone || "",
          });
        }
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Could not load your account."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    function checkAuth() {
      if (!getAuth()) {
        router.replace("/login");
      }
    }

    window.addEventListener("auth-updated", checkAuth);

    return () => {
      active = false;

      window.removeEventListener(
        "auth-updated",
        checkAuth
      );
    };
  }, [router, retry]);

  function changeField(
    field: keyof ProfileInput,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setProfileNotice(null);
  }

  function changePasswordField(
    field: keyof PasswordInput,
    value: string
  ) {
    setPasswords((prev) => ({
      ...prev,
      [field]: value,
    }));

    setPasswordNotice(null);
  }

  async function handleProfile(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy.current) return;

    setProfileNotice(null);

    const values = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    };

    if (values.name.length < 3) {
      setProfileNotice({
        type: "error",
        text: "Full name must contain at least 3 characters.",
      });

      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setProfileNotice({
        type: "error",
        text: "Please enter a valid email address.",
      });

      return;
    }

    if (!/^01[0125][0-9]{8}$/.test(values.phone)) {
      setProfileNotice({
        type: "error",
        text: "Please enter a valid Egyptian phone number.",
      });

      return;
    }

    busy.current = true;
    setSaving(true);

    try {
      const data = await updateProfile(values);

      setProfile((prev) => ({
        ...prev,
        ...data,
      }));

      setForm({
        name: data.name || values.name,
        email: data.email || values.email,
        phone: data.phone || values.phone,
      });

      setProfileNotice({
        type: "success",
        text: "Your profile has been updated successfully.",
      });
    } catch (err) {
      setProfileNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not update your profile.",
      });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function handlePassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy.current) return;

    setPasswordNotice(null);

    if (!passwords.currentPassword) {
      setPasswordNotice({
        type: "error",
        text: "Please enter your current password.",
      });

      return;
    }

    if (passwords.password.length < 6) {
      setPasswordNotice({
        type: "error",
        text: "New password must contain at least 6 characters.",
      });

      return;
    }

    if (passwords.password !== passwords.rePassword) {
      setPasswordNotice({
        type: "error",
        text: "Passwords do not match.",
      });

      return;
    }

    if (
      passwords.currentPassword === passwords.password
    ) {
      setPasswordNotice({
        type: "error",
        text: "Please choose a different new password.",
      });

      return;
    }

    busy.current = true;
    setChanging(true);

    try {
      const res = await changePassword(passwords);

      setPasswords({
        currentPassword: "",
        password: "",
        rePassword: "",
      });

      if (!res.token) {
        clearAuth();
        router.replace("/login");
        return;
      }

      setPasswordNotice({
        type: "success",
        text: "Your password has been changed successfully.",
      });
    } catch (err) {
      setPasswordNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not change your password.",
      });
    } finally {
      busy.current = false;
      setChanging(false);
    }
  }

  return (
    <main className="min-h-[70vh] bg-[#f8fafb]">
      <div className="bg-gradient-to-br from-[#16a34a] via-[#22c55e] to-[#4ade80] text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-xs"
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
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 shadow-lg shadow-green-700/10">
              <FaUser size={25} />
            </span>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                My Account
              </h1>

              <p className="mt-1 text-xs leading-5 text-white/90 sm:text-sm">
                Manage your addresses and account settings
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-6 px-4 py-7 sm:px-6 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <h2 className="border-b border-gray-100 px-4 py-4 text-sm font-bold text-slate-900">
            My Account
          </h2>

          <div className="space-y-1 p-2">
            <Link
              href="/profile/addresses"
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 transition hover:bg-gray-50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                <FaMapMarkerAlt size={13} />
              </span>

              <span className="flex-1">
                My Addresses
              </span>

              <FiChevronRight
                size={15}
                className="text-gray-400"
              />
            </Link>

            <Link
              href="/profile"
              aria-current="page"
              className="flex items-center gap-3 rounded-lg bg-green-50 px-3 py-3 text-sm font-medium text-green-700"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-500 text-white">
                <FaCog size={14} />
              </span>

              <span className="flex-1">
                Settings
              </span>

              <FiChevronRight
                size={15}
                className="text-green-500"
              />
            </Link>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Account Settings
            </h2>

            <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
              Update your profile information and change your password
            </p>
          </div>

          {loading ? (
            <Loading />
          ) : loadError ? (
            <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
              <FiAlertCircle
                size={34}
                className="mx-auto mb-4 text-red-500"
              />

              <p className="text-sm text-red-600">
                {loadError}
              </p>

              <button
                type="button"
                onClick={() => setRetry((i) => i + 1)}
                className="mt-5 rounded-lg bg-green-600 px-5 py-3 text-sm font-medium text-white hover:bg-green-700"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="p-5 sm:p-7">
                  <CardTitle
                    title="Profile Information"
                    desc="Update your personal details"
                    icon={<FaUser size={19} />}
                    color="green"
                  />

                  <form
                    onSubmit={handleProfile}
                    className="space-y-5"
                  >
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-2 block text-xs font-medium text-slate-700"
                      >
                        Full Name
                      </label>

                      <input
                        id="name"
                        type="text"
                        required
                        minLength={3}
                        autoComplete="name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e) =>
                          changeField("name", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-xs font-medium text-slate-700"
                      >
                        Email Address
                      </label>

                      <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={(e) =>
                          changeField("email", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="phone"
                        className="mb-2 block text-xs font-medium text-slate-700"
                      >
                        Phone Number
                      </label>

                      <input
                        id="phone"
                        type="tel"
                        required
                        autoComplete="tel-national"
                        pattern="01[0125][0-9]{8}"
                        maxLength={11}
                        placeholder="01xxxxxxxxx"
                        value={form.phone}
                        onChange={(e) =>
                          changeField(
                            "phone",
                            e.target.value.replace(/\D/g, "")
                          )
                        }
                        className={inputClass}
                      />
                    </div>

                    <Message notice={profileNotice} />

                    <button
                      type="submit"
                      disabled={saving || changing}
                      className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#16a34a] px-5 text-sm font-semibold text-white shadow-md shadow-green-200 transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? (
                        <FaSpinner size={16} className="animate-spin text-white" />
                      ) : (
                        <FaSave size={13} />
                      )}

                      {saving
                        ? "Saving Changes..."
                        : "Save Changes"}
                    </button>
                  </form>
                </div>

                <div className="border-t border-gray-100 bg-[#f6f7f8] p-5 sm:p-7">
                  <h3 className="mb-5 text-sm font-bold text-slate-900">
                    Account Information
                  </h3>

                  <div className="space-y-4 text-xs text-gray-500">
                    <div className="flex items-center justify-between gap-4">
                      <span>User ID</span>

                      <span className="max-w-[70%] break-all text-right">
                        {profile.id || profile._id || "—"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <span>Role</span>

                      <span className="rounded-md bg-green-100 px-3 py-1 capitalize text-green-700">
                        {profile.role || "Unknown"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                <CardTitle
                  title="Change Password"
                  desc="Update your account password"
                  icon={<FaLock size={20} />}
                  color="orange"
                />

                <form
                  onSubmit={handlePassword}
                  className="space-y-5"
                >
                  <PasswordField
                    id="currentPassword"
                    label="Current Password"
                    placeholder="Enter your current password"
                    value={passwords.currentPassword}
                    onChange={(value) =>
                      changePasswordField(
                        "currentPassword",
                        value
                      )
                    }
                    current
                  />

                  <PasswordField
                    id="password"
                    label="New Password"
                    placeholder="Enter your new password"
                    value={passwords.password}
                    onChange={(value) =>
                      changePasswordField("password", value)
                    }
                    hint="Must be at least 6 characters"
                  />

                  <PasswordField
                    id="rePassword"
                    label="Confirm New Password"
                    placeholder="Confirm your new password"
                    value={passwords.rePassword}
                    onChange={(value) =>
                      changePasswordField(
                        "rePassword",
                        value
                      )
                    }
                  />

                  <Message notice={passwordNotice} />

                  <button
                    type="submit"
                    disabled={changing || saving}
                    className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#ea7600] px-5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {changing ? (
                      <FaSpinner size={16} className="animate-spin text-white" />
                    ) : (
                      <FaLock size={13} />
                    )}

                    {changing
                      ? "Changing Password..."
                      : "Change Password"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
