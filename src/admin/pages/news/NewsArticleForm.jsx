
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "../../../lib/supabaseClient";
import "./NewsArticleForm.css";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "",
  status: "draft",
};

function getInitialForm(initialData) {
  if (!initialData) return EMPTY_FORM;

  return {
    title: initialData.title || "",
    slug: initialData.slug || "",
    excerpt: initialData.excerpt || "",
    content: initialData.content || "",
    category: initialData.category || "",
    status: initialData.status || "draft",
  };
}

export default function NewsArticleForm({
  onClose,
  onSubmit,
  saving,
  initialData = null,
}) {
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef(null);

  const [form, setForm] = useState(() => getInitialForm(initialData));
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(
    initialData?.cover_image_url || ""
  );
  const [removeImage, setRemoveImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  const isSaving = saving || uploading;
  const isEditing = Boolean(initialData);

  // Lock background scrolling and support Escape key.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isSaving, onClose]);

  useEffect(() => () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "title") {
      setForm((previous) => ({
        ...previous,
        title: value,
        slug: value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImage = (file) => {
    setUploadError("");

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError(
        "Please select a JPG, PNG, WEBP or GIF image."
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setUploadError("Image size must not exceed 10 MB.");
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = URL.createObjectURL(file);
    setPreview(previewUrlRef.current);
    setImageFile(file);
    setRemoveImage(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    handleImage(event.dataTransfer.files?.[0]);
  };

  const uploadCoverImage = async () => {
    if (!imageFile) return null;

    const fileExtension =
      imageFile.name.split(".").pop()?.toLowerCase() || "jpg";

    const filePath =
      `news/${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;

    const { error } = await supabase.storage
      .from("website-media")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: imageFile.type,
      });

    if (error) {
      throw new Error(`Image upload failed: ${error.message}`);
    }

    const { data } = supabase.storage
      .from("website-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    setUploadError("");
    setUploading(true);

    try {
      let imageUrl;

      if (imageFile) {
        imageUrl = await uploadCoverImage();
      } else if (removeImage) {
        imageUrl = null;
      } else {
        imageUrl = initialData?.cover_image_url || null;
      }

      await onSubmit({
        ...form,
        cover_image_url: imageUrl,
      });
    } catch (error) {
      setUploadError(
        error.message || "Unable to save the article."
      );
    } finally {
      setUploading(false);
    }
  };

  const removeSelectedImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setImageFile(null);
    setPreview("");
    setRemoveImage(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const modal = (
    <div
      className="article-modal-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSaving
        ) {
          onClose();
        }
      }}
    >
      <div
        className="article-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-modal-title"
      >
        <div className="article-modal-header">
          <div>
            <h2 id="article-modal-title">
              {isEditing ? "Edit Article" : "Create New Article"}
            </h2>

            <p>
              {isEditing
                ? "Update this Manaj Mandal news article."
                : "Add a news article to Manaj Mandal."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close form"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            Article Title *
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={255}
              placeholder="Enter article title"
            />
          </label>

          <label>
            URL Slug *
            <input
              name="slug"
              value={form.slug}
              onChange={handleChange}
              required
              maxLength={255}
              placeholder="article-url-slug"
            />
          </label>

          <label>
            Category
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Community, Events"
            />
          </label>

          <label>
            Short Description
            <textarea
              name="excerpt"
              value={form.excerpt}
              onChange={handleChange}
              rows="3"
              placeholder="Write a short summary..."
            />
          </label>

          <label>
            Article Content *
            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              rows="8"
              required
              placeholder="Write the full article..."
            />
          </label>

          <div className="article-image-field">
            <span className="article-field-label">
              Cover Image
            </span>

            {preview ? (
              <div className="article-image-preview">
                <img
                  src={preview}
                  alt="Cover preview"
                />

                <div className="article-image-preview-actions">
                  <span>
                    {imageFile?.name ||
                      (isEditing ? "Current cover image" : "Selected image")}
                  </span>

                  <button
                    type="button"
                    onClick={removeSelectedImage}
                    disabled={isSaving}
                  >
                    Remove image
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="article-image-dropzone"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <div className="article-upload-icon">＋</div>

                <strong>
                  Drag and drop your image here
                </strong>

                <span>or click to browse files</span>

                <small>
                  JPG, PNG, WEBP or GIF · Maximum 10 MB
                </small>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              hidden
              disabled={isSaving}
              onChange={(event) =>
                handleImage(event.target.files?.[0])
              }
            />
          </div>

          <label>
            Publication Status
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="draft">Save as Draft</option>
              <option value="published">Publish Article</option>
            </select>
          </label>

          {uploadError && (
            <div
              className="article-upload-error"
              role="alert"
            >
              {uploadError}
            </div>
          )}

          <div className="article-form-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>

            <button type="submit" disabled={isSaving}>
              {uploading
                ? "Uploading image..."
                : saving
                  ? "Saving article..."
                  : isEditing
                    ? "Update Article"
                    : "Save Article"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
