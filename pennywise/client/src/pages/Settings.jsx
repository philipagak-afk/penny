
import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const Settings = () => {
  const { user, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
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
              Manage your account information and preferences.
            </p>
          </div>

          {/* Profile Section */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#171a23]">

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

              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#10131b] px-4 py-3 text-white outline-none transition focus:border-indigo-500"
                />
              </div>

              {/* Account ID */}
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

              {/* Feedback */}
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

              {/* Buttons */}
              <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-6">

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

              </div>

            </form>
          </div>

          {/* Account Information */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#171a23] p-6">

            <h2 className="font-semibold">
              Account Information
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Your account was created on{" "}
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "Unknown"}.
            </p>

          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
