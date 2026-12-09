import React, { useState, useRef, useEffect } from 'react';
import { Upload, Loader2, MoveUp, MoveDown, Trash2, RefreshCw } from 'lucide-react';
import { resolveProductImage } from '../../lib/imageResolver';

interface AdminImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  category: string;
  onUploadingChange?: (uploading: boolean) => void;
}

const MAX_FILES_PER_BATCH = 2;
const MAX_BATCH_BYTES = 6 * 1024 * 1024;
const BATCH_PACING_MS = 350;
const RETRY_DELAYS_MS = [1500, 3500, 6000];
const MAX_IMAGE_DIMENSION = 1800;
const WEBP_QUALITY = 0.9;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Validates that a selected image decodes cleanly in the browser and converts
 * heavy PNG/JPG assets into high-resolution WebP to prevent proxy/VPS saturation.
 */
async function optimizeImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Unable to decode image: ${file.name}`));
      image.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      throw new Error(`Invalid image dimensions: ${file.name}`);
    }

    // Already small WebP within dimension budget -> keep untouched
    if (file.type === 'image/webp' && file.size <= 500 * 1024 && Math.max(width, height) <= MAX_IMAGE_DIMENSION) {
      return file;
    }

    const scale = Math.max(width, height) > MAX_IMAGE_DIMENSION
      ? MAX_IMAGE_DIMENSION / Math.max(width, height)
      : 1;
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const webpBlob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY)
    );

    if (webpBlob && webpBlob.size > 0 && (webpBlob.size < file.size || scale < 1)) {
      const baseName = file.name.replace(/\.[^/.]+$/, '');
      return new File([webpBlob], `${baseName}.webp`, { type: 'image/webp' });
    }

    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function appendCacheBust(url: string, attempt: number): string {
  if (attempt <= 0 || !url || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}_retry=${attempt}&_t=${Date.now()}`;
}

function ResilientPreviewImage({ src, alt }: { src: string; alt: string }) {
  const resolvedBase = resolveProductImage(src);
  const [attempt, setAttempt] = useState(0);
  const [displaySrc, setDisplaySrc] = useState(resolvedBase);
  const [failed, setFailed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setAttempt(0);
    setFailed(false);
    setDisplaySrc(resolvedBase);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [resolvedBase]);

  const handleError = () => {
    if (attempt < 3) {
      const nextAttempt = attempt + 1;
      const delay = nextAttempt === 1 ? 800 : nextAttempt === 2 ? 2000 : 4000;
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setAttempt(nextAttempt);
        setDisplaySrc(appendCacheBust(resolvedBase, nextAttempt));
      }, delay);
    } else {
      setFailed(true);
    }
  };

  const handleManualReload = () => {
    setFailed(false);
    const nextAttempt = attempt + 1;
    setAttempt(nextAttempt);
    setDisplaySrc(appendCacheBust(resolvedBase, nextAttempt));
  };

  if (failed) {
    return (
      <button
        type="button"
        onClick={handleManualReload}
        title="Click to reload image"
        className="w-full h-full flex flex-col items-center justify-center gap-1 text-[9px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors cursor-pointer"
      >
        <RefreshCw size={14} />
        <span>Reload</span>
      </button>
    );
  }

  return (
    <img
      src={displaySrc}
      onError={handleError}
      className="w-full h-full object-contain p-1 transition-transform duration-500 group-hover:scale-125"
      alt={alt}
    />
  );
}

async function uploadFilesRequest(batch: File[], category: string): Promise<string[]> {
  const formData = new FormData();
  batch.forEach(file => formData.append('file', file));
  formData.append('category', category);
  formData.append('type', 'product');

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const data = await res.json();
  if (!data?.success || !Array.isArray(data.data)) {
    throw new Error(data?.error || 'Invalid upload response');
  }

  return data.data
    .map((item: any) => item?.url)
    .filter((u: any): u is string => typeof u === 'string' && u.length > 0);
}

async function uploadWithRetry(batch: File[], category: string): Promise<string[]> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await uploadFilesRequest(batch, category);
    } catch (err) {
      lastError = err;
      if (attempt < RETRY_DELAYS_MS.length) {
        await wait(RETRY_DELAYS_MS[attempt]);
      }
    }
  }
  throw lastError;
}

function buildFileBatches(files: File[]): File[][] {
  const batches: File[][] = [];
  let current: File[] = [];
  let currentBytes = 0;

  for (const file of files) {
    const exceedsCount = current.length >= MAX_FILES_PER_BATCH;
    const exceedsSize = current.length > 0 && currentBytes + file.size > MAX_BATCH_BYTES;
    if (exceedsCount || exceedsSize) {
      batches.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(file);
    currentBytes += file.size;
  }

  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}

export default function AdminImageUploader({ images = [], onChange, category, onUploadingChange }: AdminImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<string[]>(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  const appendUrls = (urls: string[]) => {
    if (urls.length === 0) return;
    const next = [...imagesRef.current, ...urls];
    imagesRef.current = next;
    onChange(next);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    if (!category) {
      alert('Please set a category for the product before uploading images.');
      return;
    }

    const rawFiles = Array.from(e.target.files);
    setUploading(true);
    onUploadingChange?.(true);
    setProgressText(`0/${rawFiles.length}`);

    const optimizedFiles: File[] = [];
    const failedNames: string[] = [];

    try {
      for (const rawFile of rawFiles) {
        try {
          const optimized = await optimizeImageForUpload(rawFile);
          optimizedFiles.push(optimized);
        } catch (decodeErr) {
          failedNames.push(rawFile.name);
          console.error('Image validation/optimization failed:', rawFile.name, decodeErr);
        }
      }

      const batches = buildFileBatches(optimizedFiles);
      let uploadedCount = 0;

      for (let bIdx = 0; bIdx < batches.length; bIdx++) {
        const batch = batches[bIdx];
        if (bIdx > 0) {
          await wait(BATCH_PACING_MS);
        }
        try {
          const urls = await uploadWithRetry(batch, category);
          appendUrls(urls);
          uploadedCount += urls.length;
          if (urls.length < batch.length) {
            failedNames.push(...batch.slice(urls.length).map(f => f.name));
          }
          setProgressText(`${uploadedCount}/${rawFiles.length}`);
        } catch (batchErr) {
          // If a multi-file batch still failed after retries, isolate individual files cleanly
          if (batch.length > 1) {
            for (const singleFile of batch) {
              try {
                const urls = await uploadWithRetry([singleFile], category);
                appendUrls(urls);
                uploadedCount += urls.length;
                setProgressText(`${uploadedCount}/${rawFiles.length}`);
              } catch (singleErr) {
                failedNames.push(singleFile.name);
                console.error('Failed to upload file after retries:', singleFile.name, singleErr);
              }
            }
          } else {
            failedNames.push(batch[0].name);
            console.error('Failed to upload file after retries:', batch[0].name, batchErr);
          }
        }
      }

      if (failedNames.length > 0) {
        if (uploadedCount === 0) {
          alert(`Upload failed for: ${failedNames.join(', ')}. Please try again in a few seconds.`);
        } else {
          alert(`Uploaded ${uploadedCount} image(s), but ${failedNames.length} failed (${failedNames.join(', ')}). Please re-upload the missing image.`);
        }
      }
    } catch (error) {
      console.error('General upload error:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setProgressText('');
      onUploadingChange?.(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const moveUp = (idx: number) => {
    if (idx === 0) return;
    const newImages = [...images];
    [newImages[idx - 1], newImages[idx]] = [newImages[idx], newImages[idx - 1]];
    onChange(newImages);
  };

  const moveDown = (idx: number) => {
    if (idx === images.length - 1) return;
    const newImages = [...images];
    [newImages[idx + 1], newImages[idx]] = [newImages[idx], newImages[idx + 1]];
    onChange(newImages);
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    const newImages = [...images];
    const item = newImages.splice(idx, 1)[0];
    newImages.unshift(item);
    onChange(newImages);
  };

  const remove = (idx: number) => {
    if (window.confirm('Remove this image from the product? (This will not delete the file from storage)')) {
      const newImages = images.filter((_, i) => i !== idx);
      onChange(newImages);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <label className="text-[10px] uppercase tracking-[0.3em] font-black text-brand-gold">Image Assets</label>
        
        <div>
          <input 
            type="file" 
            multiple 
            accept="image/jpeg,image/png,image/webp" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="text-[10px] font-bold bg-[#5d463c] hover:bg-[#4c3931] text-[#efe7e5] py-2 px-4 rounded-full uppercase tracking-widest flex items-center space-x-2 transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            <span>{uploading ? `Uploading ${progressText}` : 'Upload Images'}</span>
          </button>
        </div>
      </div>
      
      <p className="text-[10px] text-brand-text/50 uppercase tracking-widest mt-0">
        Requires Category to be set. PNG, JPG, WEBP up to 5MB. Will automatically convert to optimized WEBP.
      </p>

      {images.length === 0 && !uploading && (
        <div className="border-2 border-dashed border-brand-text/20 dark:border-white/20 rounded-3xl p-12 text-center text-brand-text/50 dark:text-white/50">
          No images added yet. Click upload to select files.
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {images.map((img: string, idx: number) => (
            <div key={idx} className="flex items-center space-x-4 p-4 bg-slate-50 dark:bg-white/5 rounded-2xl group border border-brand-text/10 hover:border-[#5d463c]/20 transition-all shadow-sm">
              <div className="w-24 h-24 rounded-2xl bg-white flex items-center justify-center overflow-hidden border border-slate-200 shrink-0 shadow-inner">
                <ResilientPreviewImage src={img} alt="Product" />
              </div>
              
              <div className="flex-1 overflow-hidden">
                <p className="text-[12px] font-medium truncate text-brand-text dark:text-white" title={img}>{img}</p>
                <div className="flex items-center space-x-2 mt-1">
                  {idx === 0 ? (
                    <span className="text-[9px] uppercase tracking-widest font-bold bg-[#5d463c] text-[#efe7e5] px-2 py-0.5 rounded-full">Primary</span>
                  ) : (
                    <button type="button" onClick={() => makePrimary(idx)} className="text-[9px] uppercase tracking-widest font-bold text-brand-text/50 hover:text-[#5d463c] transition-colors cursor-pointer">Make Primary</button>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-1">
                <button type="button" onClick={() => moveUp(idx)} disabled={idx === 0} className="p-2 text-brand-text/40 hover:text-[#5d463c] transition-colors disabled:opacity-20 cursor-pointer"><MoveUp size={14} /></button>
                <button type="button" onClick={() => moveDown(idx)} disabled={idx === images.length - 1} className="p-2 text-brand-text/40 hover:text-[#5d463c] transition-colors disabled:opacity-20 cursor-pointer"><MoveDown size={14} /></button>
                <button type="button" onClick={() => remove(idx)} className="p-2 text-brand-text/40 hover:text-red-500 transition-colors cursor-pointer"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
