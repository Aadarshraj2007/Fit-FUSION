import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");

  const [step, setStep] = useState<"choose" | "password" | "otp" | "reset">("choose");

  const [otpSent, setOtpSent] = useState(false);
  const [resetOtpSent, setResetOtpSent] = useState(false);

  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [resendTimer, setResendTimer] = useState(0);

  const otpInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  /* ---------------- RESET STATES ---------------- */

  const resetOtpState = () => {
    setOtp("");
    setOtpSent(false);
    setResetOtpSent(false);
    setResendTimer(0);
    setMessage(null);
  };

  /* ---------------- RESET WHEN STEP CHANGES ---------------- */

  useEffect(() => {
    resetOtpState();
  }, [step]);

  /* ---------------- TIMER ---------------- */

  useEffect(() => {

    if (resendTimer <= 0) return;

    const interval = setInterval(() => {
      setResendTimer((t) => t - 1);
    }, 1000);

    return () => clearInterval(interval);

  }, [resendTimer]);

  /* ---------------- CHECK USER ---------------- */

  const checkUserExists = async (): Promise<boolean> => {
    try {
      const res = await api.get("/auth/check-user", { params: { email } });
      return res.data.exists;
    } catch {
      return false;
    }
  };

  /* ---------------- PASSWORD LOGIN ---------------- */

  const loginWithPassword = async () => {

    if (!email || !password)
      return setMessage("⚠ Please enter email and password");

    if (!(await checkUserExists()))
      return setMessage("⚠ User not found. Please sign up first.");

    setLoading(true);
    setMessage(null);

    try {

      const res = await api.post("/auth/login", { email, password });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/profile", { replace: true });

      setTimeout(() => {
        window.location.reload();
      }, 50);

    } catch (err: any) {

      setMessage(err.response?.data?.message || "❌ Invalid credentials");

    } finally {

      setLoading(false);

    }

  };

  /* ---------------- SEND OTP LOGIN ---------------- */

  const sendOtp = async () => {

    if (!email)
      return setMessage("⚠ Please enter your email");

    if (!(await checkUserExists()))
      return setMessage("⚠ User not found. Please sign up first.");

    setLoading(true);
    setMessage(null);

    try {

      await api.post("/auth/request-otp", { email, signup: false });

      setOtpSent(true);
      setResendTimer(60);

      setTimeout(() => otpInputRef.current?.focus(), 100);

      setMessage("✅ OTP sent to your email");

    } catch (err: any) {

      setMessage(err.response?.data?.message || "❌ Failed to send OTP");

    } finally {

      setLoading(false);

    }

  };

  /* ---------------- VERIFY OTP LOGIN ---------------- */

  const verifyOtp = async () => {

    if (!email || !otp)
      return setMessage("⚠ Please enter both email and OTP");

    setLoading(true);
    setMessage(null);

    try {

      const res = await api.post("/auth/verify-otp", {
        email,
        code: otp.trim(),
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/profile", { replace: true });

      setTimeout(() => {
        window.location.reload();
      }, 50);

    } catch (err: any) {

      setMessage(err.response?.data?.error || "❌ Invalid OTP");

    } finally {

      setLoading(false);

    }

  };

  /* ---------------- SEND RESET OTP ---------------- */

  const sendResetOtp = async () => {

    if (!email)
      return setMessage("⚠ Please enter your email");

    setLoading(true);
    setMessage(null);

    try {

      await api.post("/auth/request-otp", { email, signup: false });

      setResetOtpSent(true);
      setResendTimer(60);

      setMessage("✅ Reset OTP sent to your email");

    } catch (err: any) {

      setMessage(err.response?.data?.message || "❌ Failed to send OTP");

    } finally {

      setLoading(false);

    }

  };

  /* ---------------- RESET PASSWORD ---------------- */

  const resetPassword = async () => {

    if (!email || !otp || !newPassword)
      return setMessage("⚠ Enter email, OTP and new password");

    setLoading(true);
    setMessage(null);

    try {

      await api.post("/auth/reset-password", {
        email,
        code: otp.trim(),
        newPassword
      });

      setMessage("✅ Password reset successfully. Please login.");

      setStep("password");

    } catch (err: any) {

      setMessage(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "❌ Reset failed"
      );

    } finally {

      setLoading(false);

    }

  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black px-4">
      <div className="w-full max-w-md backdrop-blur-lg bg-black/40 border border-gray-700 shadow-2xl rounded-3xl p-8">

        <h2 className="text-4xl font-extrabold text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r from-[#03A9F4] via-[#FF6D00] to-[#00C853]">
          Welcome Back
        </h2>

        {/* CHOOSE LOGIN METHOD */}

        {step === "choose" && (
          <div className="flex flex-col gap-4">

            <button
              onClick={() => setStep("password")}
              className="hover:bg-gradient-to-r from-[#03A9F4] to-[#3F51B5] shadow-[0_0_15px_rgba(3,169,244,0.6)] text-white py-3 rounded-xl font-semibold transition"
            >
              Login with Password
            </button>

            <button
              onClick={() => setStep("otp")}
              className="hover:bg-gradient-to-r from-[#00C853] to-[#4CAF50] shadow-[0_0_15px_rgba(0,200,83,0.6)] text-white py-3 rounded-xl font-semibold transition"
            >
              Login with OTP
            </button>

            <p className="text-sm text-center mt-3 text-gray-300">
              Don&apos;t have an account?{" "}
              <Link
                to="/signup"
                className="text-[#FF6D00] font-semibold hover:underline"
              >
                Sign Up
              </Link>
            </p>

          </div>
        )}

        {/* PASSWORD LOGIN */}

        {step === "password" && (
          <div className="flex flex-col gap-4">

            <input
              type="email"
              placeholder="Email"
              className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="relative">

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? "🙈" : "👁"}
              </button>

            </div>

            <button
              onClick={loginWithPassword}
              disabled={loading}
              className="hover:bg-gradient-to-r from-[#03A9F4] to-[#3F51B5] text-white py-3 rounded-xl font-semibold"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <p
              className="text-sm text-center text-[#FF6D00] cursor-pointer hover:underline"
              onClick={() => setStep("reset")}
            >
              Forgot Password?
            </p>

            <p
              className="text-sm text-center mt-2 text-[#03A9F4] cursor-pointer hover:underline"
              onClick={() => setStep("choose")}
            >
              ← Back to options
            </p>

          </div>
        )}

        {/* OTP LOGIN */}

        {step === "otp" && (
          <div className="flex flex-col gap-4">

            <input
              type="email"
              placeholder="Email"
              className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              onClick={sendOtp}
              disabled={loading}
              className="hover:bg-gradient-to-r from-[#00C853] to-[#4CAF50] text-white py-3 rounded-xl"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>

            {otpSent && (
              <>
                <input
                  ref={otpInputRef}
                  type="text"
                  placeholder="Enter OTP"
                  className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />

                <button
                  onClick={verifyOtp}
                  disabled={loading}
                  className="bg-gradient-to-r from-[#00C853] to-[#4CAF50] text-white py-3 rounded-xl"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>

                <button
                  onClick={sendOtp}
                  disabled={resendTimer > 0}
                  className="text-sm text-[#03A9F4]"
                >
                  {resendTimer > 0
                    ? `Resend OTP in ${resendTimer}s`
                    : "Resend OTP"}
                </button>
              </>
            )}

            <p
              className="text-sm text-center mt-2 text-[#03A9F4] cursor-pointer hover:underline"
              onClick={() => setStep("choose")}
            >
              ← Back to options
            </p>

          </div>
        )}

        {/* RESET PASSWORD */}

        {step === "reset" && (
          <div className="flex flex-col gap-4">

            <input
              type="email"
              placeholder="Email"
              className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              onClick={sendResetOtp}
              disabled={loading}
              className="bg-gradient-to-r from-[#FF6D00] to-[#FF9800] text-white py-3 rounded-xl"
            >
              {loading ? "Sending..." : "Send Reset OTP"}
            </button>

            {resetOtpSent && (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />

                <input
                  type="password"
                  placeholder="New Password"
                  className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />

                <button
                  onClick={resetPassword}
                  disabled={loading}
                  className="bg-gradient-to-r from-[#00C853] to-[#4CAF50] text-white py-3 rounded-xl"
                >
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </>
            )}

            <p
              className="text-sm text-center text-[#03A9F4] cursor-pointer hover:underline"
              onClick={() => setStep("password")}
            >
              ← Back to login
            </p>

          </div>
        )}

        {message && (
          <p className="text-center mt-4 text-sm text-gray-300">{message}</p>
        )}

      </div>
    </div>
  );
}