"use client";

import { useState, useEffect } from "react";
import UploadZone from "@/components/UploadZone";
import BeforeAfter from "@/components/BeforeAfter";

const DAILY_LIMIT = 5;
const STORAGE_KEY = "bg_remover_usage";
const MAX_UPLOAD_SIZE = 1024 * 1024; // 1MB

function compressImage(file: File, maxSize: number): Promise<File> {
  return new Promise((resolve) => {
    if (file.size <= maxSize) { resolve(file); return; }
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let { width, height } = img;
      // Scale down if too large
      const maxDim = 2048;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) { resolve(file); return; }
          resolve(new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.8
      );
    };
    img.src = URL.createObjectURL(file);
  });
}

function getUsageToday(): number {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return 0;
  const data = JSON.parse(raw);
  const today = new Date().toISOString().slice(0, 10);
  return data.date === today ? data.count : 0;
}

function incrementUsage() {
  const today = new Date().toISOString().slice(0, 10);
  const current = getUsageToday();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ date: today, count: current + 1 })
  );
}

export default function HomeClient() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [original, setOriginal] = useState<string | null>(null);
  const [processed, setProcessed] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(DAILY_LIMIT);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setRemaining(DAILY_LIMIT - getUsageToday());
  }, []);

  const handleUpload = async (file: File) => {
    setError(null);
    if (getUsageToday() >= DAILY_LIMIT) {
      setError("Daily free limit reached (5/day). Come back tomorrow!");
      return;
    }
    setIsProcessing(true);
    setOriginal(URL.createObjectURL(file));
    setProcessed(null);
    try {
      // Compress before upload to avoid tunnel timeout
      const compressed = await compressImage(file, MAX_UPLOAD_SIZE);
      const formData = new FormData();
      formData.append("image_file", compressed);
      const res = await fetch("/api/remove-bg", { method: "POST", body: formData });
      if (!res.ok) {
        let msg = "Failed to remove background";
        try {
          const data = await res.json();
          msg = data.error || msg;
        } catch {
          msg = await res.text() || msg;
        }
        throw new Error(msg);
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("image/")) {
        const data = await res.json().catch(() => ({ error: "Unexpected response" }));
        throw new Error(data.error || "Unexpected response from server");
      }
      const blob = await res.blob();
      setProcessed(URL.createObjectURL(blob));
      incrementUsage();
      setRemaining(DAILY_LIMIT - getUsageToday() - 1);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processed) return;
    const a = document.createElement("a");
    a.href = processed;
    a.download = "removed-bg.png";
    a.click();
  };

  const handleReset = () => {
    setOriginal(null);
    setProcessed(null);
    setError(null);
  };

  if (!mounted) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Remove Image Background <span className="text-blue-600">in Seconds</span>
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Free AI-powered background remover. Upload your photo, get a transparent PNG instantly. No signup required.
        </p>
      </section>

      {!processed ? (
        <UploadZone onUpload={handleUpload} isProcessing={isProcessing} />
      ) : (
        <div className="space-y-6">
          <BeforeAfter original={original!} processed={processed} />
          <div className="flex justify-center gap-4">
            <button onClick={handleDownload} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors">
              Download PNG
            </button>
            <button onClick={handleReset} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-8 py-3 rounded-lg font-medium transition-colors">
              Remove Another
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">{error}</div>
      )}

      <p className="text-center text-gray-400 text-sm mt-8">
        {remaining} free removals remaining today
      </p>

      <section className="mt-20 grid md:grid-cols-3 gap-8">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4"><span className="text-2xl">⚡</span></div>
          <h3 className="font-semibold mb-2">Lightning Fast</h3>
          <p className="text-gray-500 text-sm">AI removes backgrounds in under 5 seconds. No waiting around.</p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4"><span className="text-2xl">🎯</span></div>
          <h3 className="font-semibold mb-2">Pixel Perfect</h3>
          <p className="text-gray-500 text-sm">Advanced AI detects edges precisely, even for hair and complex objects.</p>
        </div>
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4"><span className="text-2xl">🔒</span></div>
          <h3 className="font-semibold mb-2">100% Private</h3>
          <p className="text-gray-500 text-sm">Your images are never stored. Processed in memory and discarded immediately.</p>
        </div>
      </section>
    </div>
  );
}
