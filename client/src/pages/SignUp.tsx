import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);

  const otpInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  /* 🔐 STRONG PASSWORD REGEX (ADDED) */
  const strongPasswordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  const isStrongPassword = (pwd: string) => strongPasswordRegex.test(pwd);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (resendTimer > 0) {
      interval = setInterval(() => setResendTimer(t => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const sendOtp = async () => {
    if (!name || !email || !password) {
      return setMessage("⚠ Please fill all fields. Password is mandatory.");
    }

    /* 🔐 STRONG PASSWORD CHECK (ADDED) */
    if (!isStrongPassword(password)) {
      return setMessage(
        "❌ Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
      );
    }

    setLoading(true);
    setMessage(null);

    try {
      await api.post("/auth/request-otp", {
        name,
        email,
        password,
        signup: true,
      });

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

  const verifyOtp = async () => {
    if (!otp.trim()) return setMessage("⚠ Please enter OTP");

    setLoading(true);
    setMessage(null);

    try {
      const res = await api.post("/auth/verify-otp", {
        email,
        code: otp.trim(),
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/login");
    } catch (err: any) {
      setMessage("❌ Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (resendTimer > 0) return;
    await sendOtp();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e1e1e] via-[#121212] to-black px-4">
      <div className="w-full max-w-md backdrop-blur-lg bg-black/40 border border-gray-700 shadow-2xl rounded-3xl p-8">
        <h2 className="text-4xl font-extrabold text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r from-[#03A9F4] via-[#FF6D00] to-[#00C853]">
          Create Account
        </h2>

        {!otpSent && (
          <div className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Name"
              className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
              value={name}
              onChange={e => setName(e.target.value)}
            />

            <input
              type="email"
              placeholder="Email"
              className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />

            <div className="relative">
              {/* <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
  
                {showPassword ? (
                  // Open eye
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                ) : (
                  // Eye with slash
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
                    <circle cx="12" cy="12" r="2.5" />
                    <line x1="4" y1="20" x2="20" y2="4" strokeWidth={2} />
                  </svg>
                )}
              </button> */}
               <input
                  type="password"
                  placeholder="Password"
                  className="w-full rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* 🔐 HELPER TEXT (OPTIONAL, ADDED) */}
            <p className="text-xs text-gray-400">
              Password must be 8+ chars with uppercase, lowercase, number & special character
            </p>

            <button
              onClick={sendOtp}
              disabled={loading}
              className="text-white py-3 rounded-xl font-semibold bg-green-600"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>

            <p className="text-sm text-center text-gray-300">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-400 hover:underline">
                Login
              </Link>
            </p>
          </div>
        )}

        {otpSent && (
          <div className="flex flex-col gap-4">
            <input
              ref={otpInputRef}
              type="text"
              placeholder="Enter OTP"
              className="rounded-xl p-3 bg-gray-900/70 border border-gray-600 text-white"
              value={otp}
              onChange={e => setOtp(e.target.value)}
            />

            <button
              onClick={verifyOtp}
              disabled={loading}
              className="text-white py-3 rounded-xl font-semibold bg-green-600"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              onClick={resendOtp}
              disabled={resendTimer > 0}
              className="text-sm text-blue-400"
            >
              {resendTimer > 0
                ? `Resend OTP in ${resendTimer}s`
                : "Resend OTP"}
            </button>

            <p
              className="text-sm text-center text-blue-400 cursor-pointer"
              onClick={() => setOtpSent(false)}
            >
              ← Back
            </p>
          </div>
        )}

        {message && (
          <p className="text-center mt-4 text-sm text-gray-300">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}