"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Camera, ImagePlus, Loader2, RotateCw, Trash2 } from "lucide-react";
import { bn } from "@/lib/format";
import type { Page } from "@/lib/types";

const MAX_SIDE = 1600;
const QUALITY = 0.75;

/** Loads an image file, scales it to at most MAX_SIDE and re-encodes it as JPEG. */
async function compress(src: Blob | string, rotate = 0): Promise<Page & { bytes: number }> {
  const url = typeof src === "string" ? src : URL.createObjectURL(src);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = url;
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const turned = rotate % 180 !== 0;
  const canvas = document.createElement("canvas");
  canvas.width = turned ? h : w;
  canvas.height = turned ? w : h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotate * Math.PI) / 180);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), "image/jpeg", QUALITY));
  if (typeof src !== "string") URL.revokeObjectURL(url);
  return { url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height, bytes: blob.size };
}

export type UploadPage = Page & { bytes: number };

/**
 * Lets a student add homework pages from the camera or gallery, then reorder,
 * rotate or remove them. Images are shrunk in the browser before upload
 * (a 5 MB phone photo becomes roughly 300-500 KB).
 */
export default function PageUploader({ pages, onChange }: { pages: UploadPage[]; onChange: (p: UploadPage[]) => void }) {
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const added = await Promise.all([...files].filter((f) => f.type.startsWith("image/")).map((f) => compress(f)));
      onChange([...pages, ...added]);
    } finally {
      setBusy(false);
    }
  };

  const move = (i: number, d: number) => {
    const next = [...pages];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const rotate = async (i: number) => {
    setBusy(true);
    const r = await compress(pages[i].url, 90);
    onChange(pages.map((p, j) => (j === i ? r : p)));
    setBusy(false);
  };
  const remove = (i: number) => onChange(pages.filter((_, j) => j !== i));
  const kb = pages.reduce((t, p) => t + p.bytes, 0) / 1024;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => camRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 px-4 py-6 font-medium text-blue-700 hover:bg-blue-100"
        >
          <Camera className="h-5 w-5" /> ক্যামেরায় ছবি তোলো
        </button>
        <button
          type="button"
          onClick={() => galRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-6 font-medium text-gray-700 hover:bg-gray-100"
        >
          <ImagePlus className="h-5 w-5" /> গ্যালারি থেকে বেছে নাও
        </button>
      </div>
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => add(e.target.files)} />
      <input ref={galRef} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />

      {busy && (
        <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin" /> ছবি ছোট করা হচ্ছে…
        </p>
      )}

      {pages.length > 0 && (
        <>
          <p className="mt-4 text-sm text-gray-500">
            {bn(pages.length)}টা পাতা · মোট {bn(Math.round(kb))} KB · পাতার ক্রম ঠিক আছে কিনা দেখে নাও
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {pages.map((p, i) => (
              <div key={p.url} className="overflow-hidden rounded-xl border bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={`পাতা ${i + 1}`} className="aspect-3/4 w-full object-cover" />
                <div className="flex items-center justify-between px-2 py-1.5">
                  <span className="text-xs font-medium text-gray-600">পাতা {bn(i + 1)}</span>
                  <div className="flex">
                    <IconBtn label="উপরে" disabled={i === 0} onClick={() => move(i, -1)} icon={ArrowUp} />
                    <IconBtn label="নিচে" disabled={i === pages.length - 1} onClick={() => move(i, 1)} icon={ArrowDown} />
                    <IconBtn label="ঘোরাও" onClick={() => rotate(i)} icon={RotateCw} />
                    <IconBtn label="মুছে ফেলো" onClick={() => remove(i)} icon={Trash2} danger />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function IconBtn({
  icon: Icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: typeof Trash2;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded p-1 disabled:opacity-30 ${danger ? "text-red-500 hover:bg-red-50" : "text-gray-500 hover:bg-gray-100"}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
