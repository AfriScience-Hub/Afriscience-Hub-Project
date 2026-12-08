'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Eye, X } from 'lucide-react';
import { normalizeFileSrc } from '@/lib/files';

function extOf(...values: Array<string | undefined | null>) {
  for (const v of values) {
    if (!v) continue;
    const ext = v.split(/[?#]/)[0].split('.').pop()?.toLowerCase();
    if (ext && ext.length <= 5) return ext;
  }
  return '';
}

/** Maps a picked file's MIME type to a previewable extension. */
function extFromMime(mime?: string) {
  if (!mime) return '';
  if (mime === 'application/pdf') return 'pdf';
  if (mime.startsWith('image/')) return mime.replace('image/', '').replace('jpeg', 'jpg');
  return '';
}

export function DocumentModal({ isOpen, onClose, title, url, fileName }: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  url: string;
  /** Original file name, used to detect the type of a local blob: URL. */
  fileName?: string;
}) {
  if (!isOpen || !url) return null;
  const ext = extOf(fileName, url, title);
  const isImage = /^(jpg|jpeg|png|gif|webp|bmp|svg)$/.test(ext);
  const isPdf = ext === 'pdf';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="relative bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-neutral-gray-light">
          <h3 className="text-lg font-bold text-neutral-black truncate pr-4">{title}</h3>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-bg-light transition-colors cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 overflow-auto max-h-[calc(90vh-60px)]">
          {isImage && (
            <div className="relative w-full h-[70vh] min-h-[240px]">
              <Image
                src={url}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain"
                unoptimized={/^(data:|blob:)|X-Amz-/i.test(url)}
              />
            </div>
          )}
          {isPdf && (
            <iframe src={url} className="w-full h-[70vh] rounded-lg border border-neutral-gray-light" title={title} />
          )}
          {!isImage && !isPdf && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Eye className="h-12 w-12 text-neutral-gray-light mb-4" />
              <p className="text-neutral-gray-medium mb-4">Preview not available for this file type</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-brand-navy-900 hover:underline">
                Open in new tab
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function FilePreview({
  label,
  src,
  title,
  localFile,
  localPreviewUrl,
}: {
  label?: string;
  src?: string | null;
  title: string;
  localFile?: File | null;
  localPreviewUrl?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [localUrl, setLocalUrl] = useState('');

  // Create (and revoke) an object URL for a file picked this session so it can
  // be previewed before the profile is saved.
  useEffect(() => {
    if (!localFile) { setLocalUrl(''); return; }
    const url = URL.createObjectURL(localFile);
    setLocalUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [localFile]);

  const resolved = normalizeFileSrc(src);
  const previewUrl = localPreviewUrl || localUrl || resolved;
  const extHint = localFile?.name || extFromMime(localFile?.type);

  return (
    <div>
      {label && <label className="block text-xs text-neutral-gray-medium mb-1">{label}</label>}
      {previewUrl ? (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-brand-navy-900 border border-neutral-gray-light rounded-lg hover:bg-neutral-bg-light transition-colors cursor-pointer"
          >
            <Eye className="h-4 w-4 shrink-0" />
            View file
          </button>
          <DocumentModal
            isOpen={open}
            onClose={() => setOpen(false)}
            title={title}
            url={previewUrl}
            fileName={extHint}
          />
        </>
      ) : src ? (
        <p className="text-sm font-medium text-neutral-black">Uploaded</p>
      ) : (
        <p className="text-sm font-medium text-neutral-black">Not uploaded</p>
      )}
    </div>
  );
}
