"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

const ADMIN_EMAIL = "ahosanarafat311@gmail.com";
// প্রয়োজন অনুযায়ী এখানে এক বা একাধিক অ্যাডমিন পাসওয়ার্ড রাখতে পারেন
const ADMIN_PASSWORDS = ["RoyalAdmin@2026", "Admin@123456"];

export default function PortalLoginPage() {
  const router = useRouter();
  const [loginLogoUrl, setLoginLogoUrl] = useState<string>("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "info"; text: string } | null>(null);

  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchLoginLogoImage();
  }, []);

  const fetchLoginLogoImage = async () => {
    try {
      const { data } = await supabase
        .from("site_images")
        .select("image_url")
        .eq("slot_key", "login_logo")
        .single();
      if (data?.image_url) {
        setLoginLogoUrl(data.image_url);
      }
    } catch {
      // লোগো না পাওয়া গেলে ডিফল্ট SVG লোগো দেখাবে
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const cleanEmail = username.trim().toLowerCase();
      const cleanPassword = password;
      const isAdminAttempt = cleanEmail === ADMIN_EMAIL.toLowerCase();

      if (isAdminAttempt) {
        const isValidAdminPass = ADMIN_PASSWORDS.includes(cleanPassword);

        if (isValidAdminPass) {
          // ব্যাকগ্রাউন্ডে Supabase সেশন থাকলে সিঙ্ক করার চেষ্টা (না থাকলেও অ্যাডমিন আনলক হবে)
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password: cleanPassword,
          }).catch(() => null);

          localStorage.setItem("royal_admin_unlocked", "true");
          router.push("/admin");
          router.refresh();
          return;
        } else {
          // কোডের পাসওয়ার্ড না মিললে Supabase Auth দিয়ে শেষ চেষ্টা
          const { data, error } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password: cleanPassword,
          });

          if (error || !data?.user) {
            setMessage({
              type: "error",
              text: "Invalid admin email or password.",
            });
            setSubmitting(false);
            return;
          }

          localStorage.setItem("royal_admin_unlocked", "true");
          router.push("/admin");
          router.refresh();
          return;
        }
      }

      // সাধারণ ইউজারের অনুমোদন যাচাই
      const { data: reqData } = await supabase
        .from("account_requests")
        .select("*")
        .eq("email", cleanEmail)
        .order("created_at", { ascending: false })
        .limit(1);

      if (reqData && reqData.length > 0 && reqData[0].status !== "Approved") {
        setMessage({
          type: "error",
          text: "আপনার অ্যাকাউন্ট তৈরির অনুরোধটি অস্ট্রেলিয়া গভর্মেন্টে সফলভাবে পৌঁছে গেছে। অস্ট্রেলিয়া গভর্মেন্ট থেকে আপনি যতক্ষণ না এপ্রুভাল ক্রিয়েট অ্যাকাউন্ট বাটনে ক্লিক করেছেন তখন পর্যন্ত অ্যাকাউন্ট চূড়ান্তভাবে তৈরিযোগ্য হবে না।",
        });
        setSubmitting(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (error) {
        setMessage({ type: "error", text: error.message || "Invalid username or password." });
      } else if (data?.user) {
        localStorage.removeItem("royal_admin_unlocked");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Login failed." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAccountRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistering(true);
    setMessage(null);

    try {
      const cleanEmail = regEmail.trim().toLowerCase();

      const { error } = await supabase.from("account_requests").insert([
        {
          full_name: regName.trim(),
          email: cleanEmail,
          password_hash: regPassword,
          status: "Pending",
        },
      ]);

      if (error) throw error;

      setShowRegisterModal(false);
      setRegName("");
      setRegEmail("");
      setRegPassword("");
      setMessage({
        type: "info",
        text: "আপনার অ্যাকাউন্ট তৈরির অনুরোধটি অস্ট্রেলিয়া গভর্মেন্টে সফলভাবে পৌঁছে গেছে। অস্ট্রেলিয়া গভর্মেন্ট থেকে আপনি যতক্ষণ না এপ্রুভাল ক্রিয়েট অ্যাকাউন্ট বাটনে ক্লিক করেছেন তখন পর্যন্ত অ্যাকাউন্ট চূড়ান্তভাবে তৈরিযোগ্য হবে না।",
      });
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Failed to submit account request." });
    } finally {
      setRegistering(false);
    }
  };

  const handleCancel = () => {
    setUsername("");
    setPassword("");
    setMessage(null);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#e6eff0",
        fontFamily: "Arial, Helvetica, sans-serif",
        color: "#0b2d52",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        {/* Top Banner Matching Dashboard Theme (#0b2d52) */}
        <header
          style={{
            backgroundColor: "#0b2d52",
            color: "#ffffff",
            padding: "16px 28px",
            borderBottom: "3px solid #0066b2",
          }}
        >
          <div
            style={{
              maxWidth: "1140px",
              margin: "0 auto",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            {/* Left Stack: Logo Centered Above "Australia government." & "Department of Home Affairs" */}
            <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
              {loginLogoUrl ? (
                <img
                  src={loginLogoUrl}
                  alt="Login Logo"
                  style={{
                    height: "50px",
                    width: "auto",
                    maxWidth: "150px",
                    objectFit: "contain",
                    backgroundColor: "transparent",
                    marginBottom: "6px",
                  }}
                />
              ) : (
                <svg width="48" height="48" viewBox="0 0 50 50" fill="none" style={{ marginBottom: "6px" }}>
                  <rect width="50" height="50" rx="8" fill="#0b2d52" stroke="#38bdf8" strokeWidth="1.5" />
                  <polygon
                    points="25,7 27,13 33,12 29,17 33,22 27,21 25,27 23,21 17,22 21,17 17,12 23,13"
                    stroke="#f7c244"
                    strokeWidth="1.8"
                    fill="none"
                  />
                  <path d="M13 38 C16 31, 34 31, 37 38" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              )}

              <div style={{ textAlign: "left", width: "100%" }}>
                <div style={{ fontSize: "12.5px", fontWeight: "bold", color: "#ffffff", lineHeight: "1.25" }}>
                  Australia government.
                </div>
                <div style={{ height: "1px", backgroundColor: "rgba(255,255,255,0.35)", margin: "3px 0" }} />
                <div style={{ fontSize: "11.5px", color: "#cfe2f3", fontWeight: "bold", lineHeight: "1.25" }}>
                  Department of Home Affairs
                </div>
              </div>
            </div>

            {/* Right Title: ImmiAccount */}
            <div style={{ fontSize: "28px", fontWeight: "normal", color: "#ffffff", letterSpacing: "0.3px" }}>
              ImmiAccount
            </div>
          </div>
        </header>

        {/* Main Login Card Container */}
        <main style={{ maxWidth: "1140px", margin: "22px auto", padding: "0 16px" }}>
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #cbd5e1", boxShadow: "0 2px 6px rgba(11, 45, 82, 0.08)" }}>
            <div
              style={{
                backgroundColor: "#0b2d52",
                color: "#ffffff",
                padding: "8px 14px",
                fontSize: "13px",
                fontWeight: "bold",
              }}
            >
              Login
            </div>

            <div style={{ padding: "20px 22px 26px 22px" }}>
              <h1 style={{ fontSize: "20px", fontWeight: "bold", color: "#0b2d52", margin: "0 0 6px 0" }}>
                Login to ImmiAccount
              </h1>
              <div style={{ fontSize: "12px", color: "#334155", marginBottom: "18px" }}>
                Fields marked <span style={{ color: "#b91c1c", fontWeight: "bold" }}>*</span> must be completed.
              </div>

              {message && (
                <div
                  style={{
                    padding: "10px 14px",
                    marginBottom: "16px",
                    fontSize: "12.5px",
                    fontWeight: "bold",
                    backgroundColor: message.type === "error" ? "#fef2f2" : "#eff6ff",
                    color: message.type === "error" ? "#b91c1c" : "#0b2d52",
                    border: message.type === "error" ? "1px solid #fca5a5" : "1px solid #0066b2",
                  }}
                >
                  {message.text}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <label
                    htmlFor="login-username"
                    style={{ width: "110px", fontSize: "13px", fontWeight: "bold", color: "#0b2d52" }}
                  >
                    Username <span style={{ color: "#b91c1c" }}>*</span>
                  </label>
                  <input
                    id="login-username"
                    type="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter email address"
                    style={{
                      width: "340px",
                      maxWidth: "100%",
                      height: "30px",
                      padding: "2px 8px",
                      border: "1px solid #0b2d52",
                      backgroundColor: "#f8fafc",
                      fontSize: "13px",
                      color: "#0b2d52",
                    }}
                  />
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      backgroundColor: "#0b2d52",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: "bold",
                    }}
                  >
                    ?
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "18px",
                    flexWrap: "wrap",
                  }}
                >
                  <label
                    htmlFor="login-password"
                    style={{ width: "110px", fontSize: "13px", fontWeight: "bold", color: "#0b2d52" }}
                  >
                    Password <span style={{ color: "#b91c1c" }}>*</span>
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    style={{
                      width: "340px",
                      maxWidth: "100%",
                      height: "30px",
                      padding: "2px 8px",
                      border: "1px solid #0b2d52",
                      backgroundColor: "#f8fafc",
                      fontSize: "13px",
                      color: "#0b2d52",
                    }}
                  />
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      backgroundColor: "#0b2d52",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: "bold",
                    }}
                  >
                    ?
                  </span>
                </div>

                <div
                  style={{
                    backgroundColor: "#f1f5f9",
                    borderTop: "1px solid #cbd5e1",
                    borderBottom: "1px solid #cbd5e1",
                    padding: "10px 14px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleCancel}
                    style={{
                      backgroundColor: "#ffffff",
                      color: "#0b2d52",
                      border: "1px solid #94a3b8",
                      padding: "6px 14px",
                      fontSize: "12.5px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      borderRadius: "4px",
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      backgroundColor: "#0066b2",
                      color: "#ffffff",
                      border: "none",
                      padding: "6px 20px",
                      fontSize: "12.5px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      borderRadius: "4px",
                    }}
                  >
                    {submitting ? "Logging in..." : "Login"}
                  </button>
                </div>
              </form>

              <div style={{ textAlign: "right", marginTop: "10px", fontSize: "12px", lineHeight: "1.7" }}>
                <div>
                  I have forgotten my account{" "}
                  <a
                    href="#reset"
                    onClick={(e) => {
                      e.preventDefault();
                      setMessage({
                        type: "info",
                        text: "Please use your registered email and password or contact support.",
                      });
                    }}
                    style={{ color: "#0066b2", textDecoration: "underline" }}
                  >
                    username or password
                  </a>
                </div>
                <div>
                  I no longer have access to my{" "}
                  <a
                    href="#mfa"
                    onClick={(e) => {
                      e.preventDefault();
                      setMessage({
                        type: "info",
                        text: "Two-step verification assistance is available through support.",
                      });
                    }}
                    style={{ color: "#0066b2", textDecoration: "underline" }}
                  >
                    multi-factor authentication app
                  </a>
                </div>
              </div>

              {/* Create Account Section */}
              <div style={{ borderTop: "1px solid #e2e8f0", marginTop: "20px", paddingTop: "18px" }}>
                <h2 style={{ fontSize: "19px", fontWeight: "bold", color: "#0b2d52", margin: "0 0 6px 0" }}>
                  Create an Account
                </h2>
                <p style={{ fontSize: "12.5px", color: "#334155", margin: "0 0 12px 0" }}>
                  Submit an account request. Your account will be created only after approval.
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => setShowRegisterModal(!showRegisterModal)}
                    style={{
                      backgroundColor: "#0b2d52",
                      color: "#ffffff",
                      border: "none",
                      padding: "6px 16px",
                      fontSize: "12.5px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      borderRadius: "4px",
                    }}
                  >
                    Create Account
                  </button>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      backgroundColor: "#0b2d52",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: "bold",
                    }}
                  >
                    ?
                  </span>
                </div>

                {showRegisterModal && (
                  <form
                    onSubmit={handleSubmitAccountRequest}
                    style={{
                      marginTop: "14px",
                      padding: "14px",
                      backgroundColor: "#f8fafc",
                      border: "1px solid #cbd5e1",
                      maxWidth: "460px",
                      borderRadius: "4px",
                    }}
                  >
                    <div style={{ fontWeight: "bold", marginBottom: "10px", fontSize: "13px", color: "#0b2d52" }}>
                      Request New Account
                    </div>
                    <div style={{ marginBottom: "8px" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        style={{ width: "100%", height: "28px", padding: "2px 8px", border: "1px solid #0b2d52" }}
                      />
                    </div>
                    <div style={{ marginBottom: "8px" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>
                        Email Address *
                      </label>
                      <input
                        type="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        style={{ width: "100%", height: "28px", padding: "2px 8px", border: "1px solid #0b2d52" }}
                      />
                    </div>
                    <div style={{ marginBottom: "10px" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>
                        Desired Password (min 6 chars) *
                      </label>
                      <input
                        type="password"
                        autoCapitalize="none"
                        autoCorrect="off"
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        style={{ width: "100%", height: "28px", padding: "2px 8px", border: "1px solid #0b2d52" }}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={registering}
                      style={{
                        backgroundColor: "#0066b2",
                        color: "#ffffff",
                        border: "none",
                        padding: "6px 14px",
                        fontSize: "12.5px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        borderRadius: "4px",
                      }}
                    >
                      {registering ? "Submitting Request..." : "Submit Request"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Bottom Footer Matching Dashboard Theme */}
      <footer
        style={{
          backgroundColor: "#0b2d52",
          borderTop: "3px solid #0066b2",
          padding: "14px 28px",
          fontSize: "12px",
          color: "#cfe2f3",
        }}
      >
        <div style={{ maxWidth: "1140px", margin: "0 auto", display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <span>Accessibility</span>
          <span>|</span>
          <span>Copyright &amp; Disclaimer</span>
          <span>|</span>
          <span>Online Security</span>
          <span>|</span>
          <span>Privacy</span>
        </div>
      </footer>
    </div>
  );
}