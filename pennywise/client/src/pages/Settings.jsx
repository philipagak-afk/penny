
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
    description:
      "Receive alerts when your spending approaches or exceeds a budget.",
  },
  {
    key: "transactionUpdates",
    title: "Transaction Updates",
    description:
      "Enable updates related to adding, editing and deleting transactions.",
  },
  {
    key: "monthlySummaries",
    title: "Monthly Summaries",
    description:
      "Receive monthly summaries of your income, expenses and spending.",
  },
];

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

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#0f1117] p-4 text-white sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          {/* Page Header */}
          <div className="mb-8">
            <p className="mb-2 text-sm font-medium text-indigo-400">
              ACCOUNT MANAGEMENT
            </p>

            <h1 className="text-3xl font-bold tracking-tight">
              Settings
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Manage your account information, preferences and security.
            </p>
          </div>

          {/* Profile Information */}
          <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#171a23]">
            <div className="border-b border-white/10 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/20 text-xl font-bold text-indigo-400">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div>
                  <h2 className="text-lg font-semibold">
                    Profile Information
                  </h2>

                  <p className="text-sm text-gray-400">
                    Update your personal account details.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Account ID
                </label>

                <input
                  type="text"
                  value={user?.id || ""}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-gray-500"
                />
              </div>

              {success && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  {success}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>

          {/* Currency Preferences */}
          <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#171a23]">
            <div className="border-b border-white/10 p-6">
              <h2 className="text-lg font-semibold">
                Currency Preferences
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Choose the currency used to display your financial information.
              </p>
            </div>

            <form onSubmit={handleCurrencySubmit} className="space-y-6 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Display Currency
                </label>

                <select
                  value={selectedCurrency}
                  onChange={(e) => {
                    setSelectedCurrency(e.target.value);
                    setCurrencySuccess("");
                    setCurrencyError("");
                  }}
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name} ({currency.symbol})
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs text-gray-500">
                  Changing this setting only changes the currency label.
                  Existing transaction amounts will not be converted.
                </p>
              </div>

              {currencySuccess && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  {currencySuccess}
                </div>
              )}

              {currencyError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                  {currencyError}
                </div>
              )}

              <div className="flex justify-end border-t border-white/10 pt-6">
                <button
                  type="submit"
                  disabled={
                    savingCurrency ||
                    selectedCurrency === (user?.currency || "KES")
                  }
                  className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingCurrency ? "Saving..." : "Save Currency"}
                </button>
              </div>
            </form>
          </div>

          {/* Notification Preferences */}
          <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#171a23]">
            <div className="border-b border-white/10 p-6">
              <h2 className="text-lg font-semibold">
                Notification Preferences
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Choose which updates and reminders you want to receive.
              </p>
            </div>

            <form
              onSubmit={handleNotificationSubmit}
              className="space-y-6 p-6"
            >
              {notificationOptions.map((notification) => (
                <div
                  key={notification.key}
                  className="flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-medium text-white">
                      {notification.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      {notification.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={
                      notificationPreferences[notification.key]
                    }
                    aria-label={notification.title}
                    onClick={() =>
                      handleNotificationToggle(notification.key)
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      notificationPreferences[notification.key]
                        ? "bg-indigo-500"
                        : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                        notificationPreferences[notification.key]
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}

              {notificationSuccess && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  {notificationSuccess}
                </div>
              )}

              {notificationError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                  {notificationError}
                </div>
              )}

              <div className="flex justify-end border-t border-white/10 pt-6">
                <button
                  type="submit"
                  disabled={savingNotifications}
                  className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingNotifications
                    ? "Saving..."
                    : "Save Preferences"}
                </button>
              </div>
            </form>
          </div>

          {/* Password & Security */}
          <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#171a23]">
            <div className="border-b border-white/10 p-6">
              <h2 className="text-lg font-semibold">
                Password & Security
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Keep your account secure by updating your password.
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-6 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Current Password
                </label>

                <input
                  type={showPasswords ? "text" : "password"}
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  New Password
                </label>

                <input
                  type={showPasswords ? "text" : "password"}
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Use at least 8 characters.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Confirm New Password
                </label>

                <input
                  type={showPasswords ? "text" : "password"}
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-400">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(e) => setShowPasswords(e.target.checked)}
                  className="accent-indigo-500"
                />
                Show passwords
              </label>

              {passwordSuccess && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                  {passwordSuccess}
                </div>
              )}

              {passwordError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                  {passwordError}
                </div>
              )}

              <div className="flex justify-end border-t border-white/10 pt-6">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-50"
                >
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>

          {/* Account Management */}
          <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#171a23]">
            <div className="border-b border-white/10 p-6">
              <h2 className="text-lg font-semibold">
                Account Management
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                View your account status and manage your session.
              </p>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-400">Account Status</p>
                  <p className="mt-1 font-medium text-white">Active</p>
                </div>

                <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                  Active
                </span>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="text-sm text-gray-400">Account Created</p>
                <p className="mt-1 font-medium text-white">
                  {accountCreated}
                </p>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="text-sm text-gray-400">Signed-in Account</p>
                <p className="mt-1 break-all font-medium text-white">
                  {user?.email || "Unavailable"}
                </p>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="mb-3 text-sm text-gray-400">
                  Sign out of your PennyWise account on this device.
                </p>

                <button
                  type="button"
                  onClick={() => setShowLogoutConfirmation(true)}
                  className="rounded-xl border border-red-500/30 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sign Out Confirmation */}
      {showLogoutConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171a23] p-6 shadow-2xl"
          >
            <h2 id="logout-title" className="text-xl font-semibold text-white">
              Sign Out?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-400">
              Are you sure you want to sign out of your PennyWise account?
              You will need to log in again to access your financial information.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirmation(false)}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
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
