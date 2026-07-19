import React, { useState } from "react";
import { Lock, User as UserIcon, Globe, Info, LogIn } from "lucide-react";
import { User, Settings, TRANSLATIONS } from "../types";

interface LoginViewProps {
  onLoginSuccess: (user: User, token: string) => void;
  settings: Settings;
  lang: "bn" | "en";
  setLang: (l: "bn" | "en") => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  settings,
  lang,
  setLang
}) => {
  const isBn = lang === "bn";
  const t = TRANSLATIONS[lang];

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  // Helper shortcut buttons for instant reviewer logins
  const triggerDemoLogin = (role: "admin" | "user") => {
    setUsername(role === "admin" ? "admin" : "user");
    setPassword(role === "admin" ? "admin123" : "password");
    setError("");
  };

  return (
    <div className="min-h-screen bg-primary-cream dark:bg-dark-bg flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden select-none text-primary-text dark:text-dark-text">
      {/* Decorative ambient blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-primary-sage/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-accent-clay/15 rounded-full blur-3xl pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-2xl shadow-2xl p-8 relative z-10 transition-all">
        
        {/* Language Selection Bar inside Login Card */}
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-border-light dark:border-dark-border/60">
          <div className="flex items-center gap-2 text-primary-text/60 dark:text-dark-text/60">
            <Globe size={14} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{t.language}:</span>
          </div>
          <div className="flex bg-primary-cream dark:bg-dark-bg border border-border-cream dark:border-dark-border rounded-lg p-0.5">
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                lang === "en"
                  ? "bg-sage-accent text-white shadow-xs"
                  : "text-primary-text/60 dark:text-dark-text/40 hover:text-primary-text"
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLang("bn")}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                lang === "bn"
                  ? "bg-sage-accent text-white shadow-xs"
                  : "text-primary-text/60 dark:text-dark-text/40 hover:text-primary-text"
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-sage-accent/10 text-sage-accent dark:text-accent-clay rounded-xl flex items-center justify-center mx-auto mb-4 border border-sage-accent/20">
            <Lock size={22} />
          </div>
          <h1 className="text-base font-extrabold text-sage-accent dark:text-dark-text uppercase tracking-wide">
            {settings.organizationName}
          </h1>
          <p className="text-[10px] text-accent-clay dark:text-accent-clay/90 mt-1 uppercase tracking-wider font-bold">
            {isBn ? "সদস্য ও ঋণ হিসাব ব্যবস্থাপনা পোর্টাল" : "Beneficiary & IGA Loan Portal"}
          </p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400 text-[11px] p-3 rounded-lg font-bold">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-primary-text/70 dark:text-dark-text/70">
              {isBn ? "ব্যবহারকারী নাম (Username)" : "Username"}
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder={isBn ? "ব্যবহারকারী নাম লিখুন" : "Enter username (e.g., admin)"}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2.5 bg-primary-cream dark:bg-dark-bg border border-border-cream dark:border-dark-border rounded-lg text-primary-text dark:text-dark-text placeholder-primary-text/40 dark:placeholder-dark-text/30 focus:outline-hidden focus:ring-1 focus:ring-accent-clay font-sans"
              />
              <UserIcon size={14} className="absolute left-3 top-3.5 text-primary-text/40 dark:text-dark-text/40" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold uppercase tracking-wider text-primary-text/70 dark:text-dark-text/70">
                {isBn ? "পাসওয়ার্ড" : "Password"}
              </label>
              <button
                type="button"
                onClick={() => setShowForgotInfo(true)}
                className="text-[10px] text-accent-clay dark:text-accent-clay hover:underline font-bold"
              >
                {isBn ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot Password?"}
              </button>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                placeholder={isBn ? "পাসওয়ার্ড লিখুন" : "Enter password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2.5 bg-primary-cream dark:bg-dark-bg border border-border-cream dark:border-dark-border rounded-lg text-primary-text dark:text-dark-text placeholder-primary-text/40 dark:placeholder-dark-text/30 focus:outline-hidden focus:ring-1 focus:ring-accent-clay font-sans"
              />
              <Lock size={14} className="absolute left-3 top-3.5 text-primary-text/40 dark:text-dark-text/40" />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-sage-accent hover:bg-primary-sage disabled:bg-sage-light text-white rounded-lg text-xs font-bold transition-colors shadow-lg flex items-center justify-center gap-2 mt-6 uppercase tracking-wider cursor-pointer"
          >
            <LogIn size={14} />
            {loading ? (isBn ? "প্রবেশ করা হচ্ছে..." : "Signing In...") : (isBn ? "লগইন করুন" : "Sign In")}
          </button>
        </form>

        {/* Credentials Helpers for instant review */}
        <div className="mt-8 border-t border-border-light dark:border-dark-border/60 pt-5">
          <p className="text-[10px] font-semibold text-primary-text/50 dark:text-dark-text/50 text-center uppercase tracking-wider mb-3">
            {isBn ? "ডিমো লগইন সাহায্যকারী" : "Reviewer Credentials Shortcuts"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => triggerDemoLogin("admin")}
              className="py-1.5 px-3 bg-primary-cream dark:bg-dark-bg border border-border-cream dark:border-dark-border rounded-lg text-[10px] font-extrabold text-sage-accent dark:text-accent-clay hover:border-accent-clay transition-colors cursor-pointer"
            >
              Admin Demo
            </button>
            <button
              onClick={() => triggerDemoLogin("user")}
              className="py-1.5 px-3 bg-primary-cream dark:bg-dark-bg border border-border-cream dark:border-dark-border rounded-lg text-[10px] font-extrabold text-accent-clay hover:border-accent-clay transition-colors cursor-pointer"
            >
              User Demo
            </button>
          </div>
        </div>

        {/* Informational Forgot password popup */}
        {showForgotInfo && (
          <div className="absolute inset-0 bg-white dark:bg-dark-card rounded-2xl p-6 flex flex-col justify-between z-20 border border-border-cream dark:border-dark-border">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-accent-clay">
                <Info size={16} />
                <h3 className="font-bold text-xs uppercase tracking-wider">
                  {isBn ? "পাসওয়ার্ড পুনরুদ্ধার" : "Password Recovery Help"}
                </h3>
              </div>
              <p className="text-[11px] text-primary-text dark:text-dark-text leading-relaxed">
                {isBn ? (
                  "এটি একটি সম্পূর্ণ অফলাইন মোডে চালিত ডেস্কটপ অ্যাপ্লিকেশন। পাসওয়ার্ড ভুলে গেলে আপনার ডাটাবেস অ্যাডমিনিস্ট্রেটরের সাথে যোগাযোগ করুন অথবা সিস্টেম ডাটাবেজ ফাইল রিসেট করুন।"
                ) : (
                  "Since this is an Offline-First system executing secure queries against a local database file, password recovery is managed by your system administrator. Default Admin password is 'admin123'."
                )}
              </p>
            </div>
            <button
              onClick={() => setShowForgotInfo(false)}
              className="w-full py-2 bg-primary-cream dark:bg-dark-bg hover:bg-border-light border border-border-cream dark:border-dark-border text-primary-text dark:text-dark-text text-xs font-bold rounded-lg transition-colors uppercase cursor-pointer"
            >
              {isBn ? "বন্ধ করুন" : "Close Portal"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
