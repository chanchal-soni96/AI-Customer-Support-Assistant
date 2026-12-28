import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, clearAuthError } from "../store/slices/authSlice";
import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Headset,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import notifications from "../utils/notifications";
import { LoaderCircle } from "lucide-react";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    dispatch(clearAuthError());
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const toastId = notifications.loading("Creating your account...");

    try {
      await dispatch(registerUser(formData)).unwrap();

      notifications.dismiss(toastId);
      notifications.success("Account created successfully!");

      navigate("/login");
    } catch (err) {
      notifications.dismiss(toastId);

      notifications.error(
        typeof err === "string"
          ? err
          : "Registration failed. Please try again.",
      );
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-slate-700 bg-[#0B1324] pl-11 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  return (
    <main className="min-h-[100svh] flex items-center justify-center bg-[#080D1B] px-4 py-3">
      <div className="w-full max-w-[420px]">
        {/* Brand */}
        <div className="mb-3 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/25">
            <Headset size={23} className="text-white" />
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            SupportDesk
          </h1>

          <p className="mt-1 text-xs text-slate-400">
            Intelligent support. Faster resolutions.
          </p>
        </div>

        {/* Registration Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#111A2D] p-5 shadow-2xl sm:p-6">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-white">
              Create your account
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Get started with smarter customer support.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {/* Full Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-300">
                Full name
              </label>

              <div className="relative">
                <UserRound
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-300">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-300">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  autoComplete="new-password"
                  className="h-10 w-full rounded-lg border border-slate-700 bg-[#0B1324] pl-11 pr-12 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {typeof error === "string"
                  ? error
                  : "Unable to create your account. Please try again."}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:bg-blue-500 hover:shadow-blue-500/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <div className="my-4 border-t border-slate-800" />

          <p className="text-center text-xs text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Security Footer */}
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck size={14} />
          Secure registration powered by SupportDesk
        </div>
      </div>
    </main>
  );
};

export default Register;
