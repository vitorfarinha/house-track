"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";

interface QRCodeDisplayProps {
  itemId: string;
}

export function QRCodeDisplay({ itemId }: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current && itemId) {
      QRCode.toCanvas(canvasRef.current, itemId, { width: 200 }, (err) => {
        if (err) console.error("QR Code generation error:", err);
      });
    }
  }, [itemId]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="border border-slate-200 rounded p-4 bg-white">
        <canvas ref={canvasRef} />
      </div>
      <p className="text-xs text-slate-500 text-center max-w-xs">
        Scan this QR code to quickly locate this item
      </p>
    </div>
  );
}
