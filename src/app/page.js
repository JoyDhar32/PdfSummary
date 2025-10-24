"use client";
import React, { useState, useRef, useMemo } from "react";
import {
  Upload,
  CheckCircle2,
  Mail,
  User,
  Phone,
  FileText,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export default function Home() {
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const formRef = useRef(null);

  const fileNice = useMemo(() => {
    if (!file) return "No file selected";
    const kb = file.size / 1024;
    const size =
      kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(2)} MB`;
    return `${file.name} • ${size}`;
  }, [file]);

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) setFile(f);
  };

  const toBase64 = async (f) => {
    const arrayBuffer = await f.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(arrayBuffer);
    for (let i = 0; i < bytes.byteLength; i++)
      binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setToast({
        type: "error",
        message: "Please attach a file before submitting.",
      });
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const base64File = await toBase64(file);
      const payload = {
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        mobile: formData.get("mobile"),
        fileName: file.name,
        fileContent: base64File,
      };

      const res = await fetch("/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setToast({ type: "success", message: "Submitted successfully!" });
        setFile(null);
        formRef.current?.reset();
      } else {
        setToast({
          type: "error",
          message: "Submission failed. Please try again.",
        });
      }
    } catch (err) {
      console.error(err);
      setToast({
        type: "error",
        message: "Network error. Please check your connection.",
      });
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setToast(null), 3500);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-50 via-slate-100 to-slate-200 px-4 py-10 bg-gray-50">
      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-xl px-4 py-2 shadow-xl text-sm font-medium border backdrop-blur bg-white/90 ${
            toast.type === "success"
              ? "border-emerald-200"
              : toast.type === "error"
              ? "border-rose-200"
              : "border-slate-200"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : toast.type === "error" ? (
            <FileText className="h-4 w-4 text-rose-600" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-slate-600" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Card */}
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-2xl ring-1 ring-black/5 overflow-hidden">
          {/* Header */}
          <div className="px-8 pt-8 pb-6 border-b bg-gradient-to-b from-white to-slate-50">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-800">
              Borgs
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Submit your information and document for review.
            </p>
          </div>

          {/* Form */}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="p-8 grid gap-6"
          >
            {/* Name Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field
                label="First Name"
                name="firstName"
                icon={User}
                placeholder="Jane"
                required
              />
              <Field
                label="Last Name"
                name="lastName"
                icon={User}
                placeholder="Doe"
                required
              />
            </div>

            <Field
              label="Email Address"
              name="email"
              type="email"
              icon={Mail}
              placeholder="jane.doe@email.com"
              required
            />
            <Field
              label="Mobile Number"
              name="mobile"
              type="tel"
              icon={Phone}
              placeholder="+61 400 000 000"
              required
            />

            {/* File Uploader */}
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Upload File
              </label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`mt-2 relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
                  dragActive
                    ? "border-blue-400 bg-blue-50"
                    : "border-slate-300 hover:bg-slate-50"
                }`}
              >
                <Upload className="h-6 w-6" />
                <p className="text-sm text-slate-600">
                  Drag & drop a PDF or DOCX here, or
                  <span className="font-semibold"> browse</span>
                </p>
                <input
                  id="file"
                  name="file"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500 line-clamp-1">
                {fileNice}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-4 pt-2">
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" /> We store your data securely
                and only for the review process.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-white font-medium shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting
                  </>
                ) : (
                  <>Submit</>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer mini brand */}
        <p className="text-center text-xs text-slate-500 mt-4">
          © {new Date().getFullYear()} Borg Intake • Secure document submission
        </p>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
  icon: Icon,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <div className="mt-2 relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <Icon className="h-4 w-4 text-slate-400" />
        </div>
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          required={required}
          className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 shadow-sm placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        />
      </div>
    </div>
  );
}
