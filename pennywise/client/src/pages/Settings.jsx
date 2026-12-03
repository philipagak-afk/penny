
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const currencies = [
  { code: "KES", name: "Kenyan Shilling", symbol: "KSh" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
];

const notificationOptions = [
  {
    key: "budgetAlerts",
    title: "Budget Alerts",
    description: "Updates when your spending approaches or exceeds a budget.",
  },
  {
    key: "transactionUpdates",
    title: "Transaction Updates",
    description: "Preferences for updates related to your transactions.",
  },
  {
    key: "monthlySummaries",
    title: "Monthly Summaries",
    description: "Preferences for monthly income and spending summaries.",
  },
];

const Section = ({ eyebrow, title, description, children }) => (
  <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#171a23] shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
    <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7">
      {eyebrow && (
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-400">
          {eyebrow}
        </p>
      )}
      <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">
        {title}
      </h2>
      <p className="mt-1.5 max-w-2xl text-sm leading-6 text-gray-400">
        {description}
      </p>
    </div>
    <div className="p-5 sm:p-7">{children}</div>
  </section>
);

const Field = ({ label, hint, children }) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-gray-300">
      {label}
    </label>
    {children}
    {hint && <p className="mt-2 text-xs leading-5 text-gray-500">{hint}</p>}
  </div>
);

const inputClass =
  "w-full rounded-xl border border-white/[0.09] bg-[#10131b] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 hover:border-white/[0.15] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-50";

const primaryButton =
  "inline-flex items-center justify-center rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition hover:border-white/20 hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-50";

const Message = ({ type = "success", children }) => {
  const styles =
    type === "error"
      ? "border-red-500/20 bg-red-500/[0.07] text-red-400"
      : "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-400";

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
};

const Settings = () => {
  const navigate = useNavigate();
  const { user, updateProfile, updateCurrency, logout } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [selectedCurrency, setSelectedCurrency] = useState(
    user?.currency || "KES"
  );

  const [notificationPreferences, setNotificationPreferences] = useState({
    budgetAlerts: user?.budgetAlerts ?? true,
    transactionUpdates: user?.transactionUpdates ?? true,
    monthlySummaries: user?.monthlySummaries ?? true,
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);

  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [savingCurrency, setSavingCurrency] = useState(false);
  const [savingNotifications, setSavingNotifications] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [currencySuccess, setCurrencySuccess] = useState("");
  const [currencyError, setCurrencyError] = useState("");

  const [notificationSuccess, setNotificationSuccess] = useState("");
  const [notificationError, setNotificationError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
      });

      setSelectedCurrency(user.currency || "KES");

      setNotificationPreferences({
        budgetAlerts: user.budgetAlerts ?? true,
        transactionUpdates: user.transactionUpdates ?? true,
        monthlySummaries: user.monthlySummaries ?? true,
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setSuccess("");
    setError("");
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });

    setSuccess("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setSuccess("");
    setError("");

    try {
      const response = await updateProfile(formData);

      setFormData({
        name: response.user.name,
        email: response.user.email,
      });

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCurrencySubmit = async (e) => {
    e.preventDefault();

    setSavingCurrency(true);
    setCurrencySuccess("");
    setCurrencyError("");

    try {
      await updateCurrency(selectedCurrency);
      setCurrencySuccess("Your currency preference has been saved.");
    } catch (err) {
      setCurrencyError(
        err.response?.data?.message ||
          "Unable to update your currency. Please try again."
      );
    } finally {
      setSavingCurrency(false);
    }
  };

  const handleNotificationSubmit = async (e) => {
    e.preventDefault();

    setSavingNotifications(true);
    setNotificationSuccess("");
    setNotificationError("");

    try {
      const response = await api.put(
        "/auth/notifications",
        notificationPreferences
      );

      setNotificationPreferences(response.data.preferences);
      setNotificationSuccess(
        "Your notification preferences have been saved."
      );
    } catch (err) {
      setNotificationError(
        err.response?.data?.message ||
          "Unable to save notification preferences. Please try again."
      );
    } finally {
      setSavingNotifications(false);
    }
  };

  const handleNotificationToggle = (key) => {
    setNotificationPreferences((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));

    setNotificationSuccess("");
    setNotificationError("");
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });

    setPasswordSuccess("");
    setPasswordError("");
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordSuccess("");
    setPasswordError("");

    if (passwordData.newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await api.put(
        "/auth/change-password",
        passwordData
      );

      setPasswordSuccess(response.data.message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
          "Unable to change password. Please try again."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const accountCreated = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-KE", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Unavailable";

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#0f1117] px-4 py-7 text-white sm:px-6 sm:py-9 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Page Header */}
          <header className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
              Account preferences
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Settings
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400">
              Manage your personal information, financial preferences and
              account security from one place.
            </p>
          </header>

          {/* Profile Information */}
          <Section
            eyebrow="Personal details"
            title="Profile Information"
            description="Keep your account details accurate and up to date."
          >
            <div className="mb-7 flex items-center gap-4 rounded-xl border border-white/[0.06] bg-[#10131b] p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-lg font-bold text-indigo-300">
                {initials}
              </div>

              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  {user?.name || "Your account"}
                </p>
                <p className="mt-1 truncate text-sm text-gray-400">
                  {user?.email || "Account email"}
                </p>
              </div>

              <span className="ml-auto hidden rounded-full border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-1 text-xs font-medium text-emerald-400 sm:inline-flex">
                Active
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Full Name">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="Enter your full name"
                  />
                </Field>

                <Field label="Email Address">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="Enter your email"
                  />
                </Field>
              </div>

              <Field
                label="Account ID"
                hint="Your unique account identifier."
              >
                <input
                  type="text"
                  value={user?.id || ""}
                  disabled
                  className={inputClass}
                />
              </Field>

              {success && <Message>{success}</Message>}
              {error && <Message type="error">{error}</Message>}

              <div className="flex flex-wrap justify-end gap-3 border-t border-white/[0.07] pt-5">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className={secondaryButton}
                >
                  Discard Changes
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={primaryButton}
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </Section>

          {/* Currency Preferences */}
          <Section
            eyebrow="Financial preferences"
            title="Currency Preferences"
            description="Choose how monetary values are displayed throughout PennyWise."
          >
            <form onSubmit={handleCurrencySubmit} className="space-y-5">
              <Field
                label="Display Currency"
                hint="This changes the currency format displayed in your dashboard. Existing transaction and budget amounts are not converted."
              >
                <select
                  value={selectedCurrency}
                  onChange={(e) => {
                    setSelectedCurrency(e.target.value);
                    setCurrencySuccess("");
                    setCurrencyError("");
                  }}
                  className={inputClass}
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} — {currency.name} ({currency.symbol})
                    </option>
                  ))}
                </select>
              </Field>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#10131b] p-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                    Selected currency
                  </p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {selectedCurrency}
                  </p>
                </div>

                <span className="rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-2 text-sm font-semibold text-indigo-300">
                  {currencies.find((item) => item.code === selectedCurrency)
                    ?.symbol || ""}
                </span>
              </div>

              {currencySuccess && <Message>{currencySuccess}</Message>}
              {currencyError && (
                <Message type="error">{currencyError}</Message>
              )}

              <div className="flex justify-end border-t border-white/[0.07] pt-5">
                <button
                  type="submit"
                  disabled={
                    savingCurrency ||
                    selectedCurrency === (user?.currency || "KES")
                  }
                  className={primaryButton}
                >
                  {savingCurrency ? "Saving..." : "Save Currency"}
                </button>
              </div>
            </form>
          </Section>

          {/* Notification Preferences */}
          <Section
            eyebrow="Your preferences"
            title="Notification Preferences"
            description="Choose the types of updates and reminders you want enabled."
          >
            <form onSubmit={handleNotificationSubmit} className="space-y-1">
              {notificationOptions.map((notification, index) => (
                <div
                  key={notification.key}
                  className={`flex items-center justify-between gap-5 py-5 ${
                    index !== notificationOptions.length - 1
                      ? "border-b border-white/[0.06]"
                      : ""
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white">
                      {notification.title}
                    </h3>
                    <p className="mt-1 max-w-lg text-sm leading-5 text-gray-400">
                      {notification.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notificationPreferences[notification.key]}
                    aria-label={notification.title}
                    onClick={() =>
                      handleNotificationToggle(notification.key)
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:ring-offset-2 focus:ring-offset-[#171a23] ${
                      notificationPreferences[notification.key]
                        ? "bg-indigo-500"
                        : "bg-gray-700"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                        notificationPreferences[notification.key]
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}

              <div className="pt-5">
                {notificationSuccess && (
                  <div className="mb-4">
                    <Message>{notificationSuccess}</Message>
                  </div>
                )}

                {notificationError && (
                  <div className="mb-4">
                    <Message type="error">{notificationError}</Message>
                  </div>
                )}

                <div className="flex justify-end border-t border-white/[0.07] pt-5">
                  <button
                    type="submit"
                    disabled={savingNotifications}
                    className={primaryButton}
                  >
                    {savingNotifications
                      ? "Saving Preferences..."
                      : "Save Preferences"}
                  </button>
                </div>
              </div>
            </form>
          </Section>

          {/* Password & Security */}
          <Section
            eyebrow="Account security"
            title="Password & Security"
            description="Protect your account by keeping your password secure and up to date."
          >
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <Field label="Current Password">
                <input
                  type={showPasswords ? "text" : "password"}
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  className={inputClass}
                  placeholder="Enter your current password"
                />
              </Field>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field
                  label="New Password"
                  hint="Use at least 8 characters."
                >
                  <input
                    type={showPasswords ? "text" : "password"}
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    minLength={8}
                    required
                    className={inputClass}
                    placeholder="Enter a new password"
                  />
                </Field>

                <Field label="Confirm New Password">
                  <input
                    type={showPasswords ? "text" : "password"}
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    className={inputClass}
                    placeholder="Confirm your new password"
                  />
                </Field>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-gray-400">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#10131b] accent-indigo-500"
                />
                Show password fields
              </label>

              {passwordSuccess && <Message>{passwordSuccess}</Message>}
              {passwordError && (
                <Message type="error">{passwordError}</Message>
              )}

              <div className="flex justify-end border-t border-white/[0.07] pt-5">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className={primaryButton}
                >
                  {changingPassword ? "Updating Password..." : "Update Password"}
                </button>
              </div>
            </form>
          </Section>

          {/* Account Management */}
          <Section
            eyebrow="Account overview"
            title="Account Management"
            description="Review your account status and manage your current session."
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#10131b] p-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                    Account status
                  </p>
                  <p className="mt-1 font-semibold text-white">Active</p>
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-1.5 text-xs font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Active
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.06] bg-[#10131b] p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                    Account created
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {accountCreated}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#10131b] p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                    Signed-in account
                  </p>
                  <p className="mt-2 break-all text-sm font-semibold text-white">
                    {user?.email || "Unavailable"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-red-500/10 bg-red-500/[0.035] p-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Sign out of PennyWise
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-gray-400">
                    End your current session on this device.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowLogoutConfirmation(true)}
                  className="inline-flex shrink-0 items-center justify-center rounded-xl border border-red-500/30 px-5 py-3 text-sm font-semibold text-red-400 transition hover:border-red-500/50 hover:bg-red-500/10"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </Section>

          <footer className="pb-4 pt-2 text-center text-xs text-gray-600">
            PennyWise Account Settings
          </footer>
        </div>
      </div>

      {/* Sign Out Confirmation */}
      {showLogoutConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171a23] p-6 shadow-2xl"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 17l5-5-5-5M15 12H3m9-8h5a4 4 0 014 4v8a4 4 0 01-4 4h-5"
                />
              </svg>
            </div>

            <h2
              id="logout-title"
              className="text-xl font-semibold text-white"
            >
              Sign out?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              Are you sure you want to sign out of your PennyWise account?
              You will need to log in again to access your financial information.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowLogoutConfirmation(false)}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Settings;
