import React, { useState } from "react";
import { Scissors, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { useAppState } from "./store";

export function LoginScreen() {
  const { login, authError, isLoading } = useAppState();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    await login(username.trim(), password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center px-5">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-gray-900/20">
            <Scissors size={26} className="text-white" />
          </div>
          <h1 className="text-gray-900 tracking-tight" style={{ fontSize: "1.5rem", fontWeight: 700 }}>Atelier OS</h1>
          <p className="text-gray-400 mt-1" style={{ fontSize: "0.875rem" }}>Boutique & Tailoring Management</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1.5 text-gray-600" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Business Email</label>
            <input
              type="email"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all"
              style={{ fontSize: "0.875rem" }}
              placeholder="Enter your Business Email"
              autoCapitalize="none"
              autoCorrect="off"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-gray-600" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Password</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all"
                style={{ fontSize: "0.875rem" }}
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl" style={{ fontSize: "0.8125rem" }}>
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !username.trim() || !password.trim()}
            className="w-full bg-gray-900 text-white py-3.5 rounded-xl hover:bg-gray-800 active:scale-[0.98] transition-all shadow-lg shadow-gray-900/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ fontSize: "0.875rem", fontWeight: 600 }}
          >
            {isLoading ? (
              <><Loader2 size={18} className="animate-spin" /> Signing In...</>
            ) : (
              <>Sign In <ArrowRight size={16} /></>
            )}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-8" style={{ fontSize: "0.6875rem" }}>
          Contact your administrator to get access
        </p>
      </div>
    </div>
  );
}
