"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function CourseQRCode({ url, title = "course-qr-code" }: { url: string; title?: string }) {
  const [dataUrl, setDataUrl] = useState("");

  useEffect(() => {
    if (!url) return;

    QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: "M",
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [url]);

  function downloadQR() {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${title || "course-qr-code"}.png`;
    link.click();
  }

  if (!url) {
    return <p className="text-sm text-slate-500">尚未產生課程連結。</p>;
  }

  return (
    <div className="space-y-3">
      {dataUrl ? (
        <img
          src={dataUrl}
          alt="課程 QR Code"
          className="mx-auto rounded-2xl border bg-white p-3 shadow-sm"
        />
      ) : (
        <div className="rounded-xl border p-4 text-sm text-slate-500">
          QR Code 產生中...
        </div>
      )}

      <button
        type="button"
        onClick={downloadQR}
        disabled={!dataUrl}
        className="w-full rounded-xl bg-slate-100 px-4 py-2 text-slate-700 disabled:opacity-50"
      >
        下載 QR Code
      </button>
    </div>
  );
}
