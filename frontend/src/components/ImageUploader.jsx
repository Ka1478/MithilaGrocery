// frontend/src/components/ImageUploader.jsx
import React, { useState, useRef } from 'react';
import { Upload, X, Image, Loader, Link, Plus } from 'lucide-react';
import { uploadImages } from '../api/upload';
import toast from 'react-hot-toast';

const ImageUploader = ({ images = [], onChange, maxImages = 6 }) => {
  const [uploading, setUploading]   = useState(false);
  const [urlInput, setUrlInput]     = useState('');
  const [showUrlBox, setShowUrlBox] = useState(false);
  const [dragOver, setDragOver]     = useState(false);
  const fileRef = useRef();

  // ── Upload files to Cloudinary ──────────────────────────────
  const handleFiles = async (files) => {
    const fileArr = Array.from(files);

    if (fileArr.length === 0) return;

    const remaining = maxImages - images.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${maxImages} images allowed`);
      return;
    }

    const toUpload = fileArr.slice(0, remaining);
    if (fileArr.length > remaining) {
      toast(`Only ${remaining} more image(s) can be added`, { icon: 'ℹ️' });
    }

    // Validate each file
    for (const file of toUpload) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Max 5MB per image`);
        return;
      }
    }

    setUploading(true);
    try {
      const urls = await uploadImages(toUpload);
      onChange([...images, ...urls]);
      toast.success(`${urls.length} image(s) uploaded!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed. Check Cloudinary settings.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  // ── Add image by URL ────────────────────────────────────────
  const handleAddUrl = () => {
    const url = urlInput.trim();
    if (!url) { toast.error('Please enter a URL'); return; }

    // Basic URL validation
    try { new URL(url); } catch {
      toast.error('Please enter a valid URL');
      return;
    }

    if (images.includes(url)) {
      toast.error('This image URL is already added');
      return;
    }

    if (images.length >= maxImages) {
      toast.error(`Maximum ${maxImages} images allowed`);
      return;
    }

    onChange([...images, url]);
    setUrlInput('');
    setShowUrlBox(false);
    toast.success('Image URL added!');
  };

  // ── Remove image ────────────────────────────────────────────
  const handleRemove = (index) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  // ── Set as primary (move to first) ──────────────────────────
  const handleSetPrimary = (index) => {
    if (index === 0) return;
    const updated = [images[index], ...images.filter((_, i) => i !== index)];
    onChange(updated);
    toast.success('Set as primary image');
  };

  // ── Drag and drop ───────────────────────────────────────────
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFiles(files);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black text-gray-600 dark:text-gray-300 uppercase tracking-wider">
          Product Images
          <span className="ml-2 text-green-600 font-bold normal-case">
            {images.length}/{maxImages}
          </span>
        </label>
        {images.length > 0 && (
          <span className="text-[10px] text-gray-400">First image = primary</span>
        )}
      </div>

      {/* Image Previews Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((url, i) => (
            <div key={i} className="relative group aspect-square">
              <img
                src={url}
                alt={`Product ${i + 1}`}
                className={`w-full h-full object-contain rounded-xl border-2 bg-gray-50 dark:bg-gray-700 p-1 ${
                  i === 0
                    ? 'border-green-500 shadow-md'
                    : 'border-gray-200 dark:border-gray-600'
                }`}
                onError={e => {
                  e.target.src = 'https://via.placeholder.com/100/f0fdf4/16a34a?text=Error';
                }}
              />

              {/* Primary badge */}
              {i === 0 && (
                <span className="absolute top-1 left-1 bg-green-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                  PRIMARY
                </span>
              )}

              {/* Hover actions */}
              <div className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {i !== 0 && (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(i)}
                    className="bg-green-500 hover:bg-green-600 text-white text-[9px] font-bold px-2 py-1 rounded-lg"
                  >
                    Set Primary
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(i)}
                  className="bg-red-500 hover:bg-red-600 text-white p-1 rounded-lg"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          ))}

          {/* Add more slot */}
          {images.length < maxImages && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="aspect-square border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl flex flex-col items-center justify-center hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 transition-all disabled:opacity-50"
            >
              {uploading ? (
                <Loader size={18} className="animate-spin text-green-500" />
              ) : (
                <>
                  <Plus size={18} className="text-gray-400" />
                  <span className="text-[9px] text-gray-400 mt-1">Add More</span>
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Upload Zone — shown when no images yet */}
      {images.length === 0 && (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => !uploading && fileRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-green-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
          } ${uploading ? 'pointer-events-none opacity-60' : ''}`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader size={28} className="animate-spin text-green-500" />
              <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                Uploading to Cloudinary...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 bg-green-50 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
                <Upload size={22} className="text-green-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                  Drop images here or click to browse
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  JPG, PNG, WebP • Max 5MB each • Up to {maxImages} images
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      {/* OR divider + URL option */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200 dark:bg-gray-600" />
        <span className="text-xs text-gray-400 font-bold">OR</span>
        <div className="flex-1 h-px bg-gray-200 dark:bg-gray-600" />
      </div>

      {/* URL Input Toggle */}
      {!showUrlBox ? (
        <button
          type="button"
          onClick={() => setShowUrlBox(true)}
          disabled={images.length >= maxImages}
          className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-sm font-bold text-gray-500 dark:text-gray-400 hover:border-green-400 hover:text-green-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Link size={14} />
          Add Image by URL
        </button>
      ) : (
        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-600 dark:text-gray-300 block">
            Image URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddUrl()}
              placeholder="https://example.com/image.jpg"
              className="flex-1 px-3 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-transparent text-sm focus:outline-none focus:border-green-500 text-gray-700 dark:text-white"
              autoFocus
            />
            <button
              type="button"
              onClick={handleAddUrl}
              className="px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-sm transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => { setShowUrlBox(false); setUrlInput(''); }}
              className="px-3 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-200 transition-colors"
            >
              <X size={15} />
            </button>
          </div>
          {/* URL Preview */}
          {urlInput && (
            <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <img
                src={urlInput}
                alt="preview"
                className="w-10 h-10 rounded-lg object-contain bg-white"
                onError={e => { e.target.style.display = 'none'; }}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate flex-1">
                {urlInput}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Min image warning */}
      {images.length === 0 && (
        <p className="text-xs text-red-500 font-semibold text-center">
          ⚠️ At least 1 image is required
        </p>
      )}
    </div>
  );
};

export default ImageUploader;