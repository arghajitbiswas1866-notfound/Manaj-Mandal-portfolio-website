
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Images,
  ImagePlus,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Eye,
  Save,
} from "lucide-react";

import { API_URL } from "../../../lib/api";
import { supabase } from "../../../lib/supabaseClient";
import "./GalleryManagement.css";

const BUCKET = "website-media";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const categories = [
  "Events",
  "Meetings",
  "Activities",
  "Community",
  "Celebrations",
  "Other",
];

function getStoragePath(imageUrl) {
  if (!imageUrl) return null;

  const marker = `/object/public/${BUCKET}/`;
  const index = imageUrl.indexOf(marker);

  if (index === -1) return null;

  return decodeURIComponent(
    imageUrl.substring(index + marker.length).split("?")[0]
  );
}

function getErrorMessage(data, fallback) {
  if (typeof data?.detail === "string") return data.detail;
  if (typeof data?.message === "string") return data.message;

  return fallback;
}

async function getAuthHeaders() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) throw error;

  if (!session?.access_token) {
    throw new Error("Your admin session has expired. Please sign in again.");
  }

  return {
    Authorization: `Bearer ${session.access_token}`,
    "Content-Type": "application/json",
  };
}

async function apiRequest(endpoint, options = {}) {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      getErrorMessage(data, "Something went wrong. Please try again.")
    );
  }

  return data;
}

function validateImage(file) {
  if (!file) return "Please select an image.";

  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Please select a JPG, PNG, WEBP or GIF image.";
  }

  if (file.size > MAX_FILE_SIZE) {
    return "Image size must not exceed 10 MB.";
  }

  return "";
}

async function uploadGalleryImage(file) {
  const validationError = validateImage(file);

  if (validationError) {
    throw new Error(validationError);
  }

  const safeFileName = file.name
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-");

  const filePath = `gallery/${crypto.randomUUID()}-${safeFileName}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl) {
    await supabase.storage.from(BUCKET).remove([filePath]);
    throw new Error("Could not generate the image URL.");
  }

  return {
    path: filePath,
    url: data.publicUrl,
  };
}

function GalleryEditor({ image, onSave, onCancel }) {
  const fileInputRef = useRef(null);
  const imagePreviewUrl = useRef(null);
  const [formData, setFormData] = useState({
    title: image?.title || "",
    description: image?.description || "",
    category: image?.category || "Events",
    status: image?.status || "draft",
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    image?.image_url || ""
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => () => {
    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current);
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFile = (file) => {
    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setError(validationError);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setError("");
    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current);
    }
    imagePreviewUrl.current = URL.createObjectURL(file);
    setImagePreview(imagePreviewUrl.current);
    setSelectedFile(file);
  };

  const handleImageChange = (event) => {
    handleFile(event.target.files?.[0]);
  };

  const removeImage = () => {
    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current);
      imagePreviewUrl.current = null;
    }

    setSelectedFile(null);
    setImagePreview(image?.image_url || "");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Please enter an image title.");
      return;
    }

    if (!imagePreview) {
      setError("Please upload an image.");
      return;
    }

    setSaving(true);

    try {
      await onSave({
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        category: formData.category,
        status: formData.status,
        image_alt: formData.title.trim(),
        file: selectedFile,
      });
    } catch (err) {
      setError(err.message || "Unable to save this image.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="gallery-editor-page">
      <button
        type="button"
        className="gallery-back-button"
        onClick={onCancel}
        disabled={saving}
      >
        <ArrowLeft size={17} />
        Back to Gallery
      </button>

      <div className="gallery-editor-heading">
        <span className="gallery-eyebrow">CONTENT MANAGEMENT</span>

        <h1>{image ? "Edit Gallery Image" : "Add Gallery Image"}</h1>

        <p>
          Upload and manage photographs from association events,
          meetings and activities.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="gallery-editor-grid">
          <div className="gallery-editor-main">
            <section className="gallery-form-card">
              <div className="gallery-form-card-heading">
                <div className="gallery-form-icon">
                  <Images size={19} />
                </div>

                <div>
                  <h2>Image Information</h2>
                  <p>Add a title and details for your gallery image.</p>
                </div>
              </div>

              <div className="gallery-form-group">
                <label htmlFor="gallery-title">Image Title *</label>

                <input
                  id="gallery-title"
                  name="title"
                  type="text"
                  placeholder="Enter image title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>

              <div className="gallery-form-group">
                <label htmlFor="gallery-description">Description</label>

                <textarea
                  id="gallery-description"
                  name="description"
                  rows={4}
                  placeholder="Write a short description about this photograph..."
                  value={formData.description}
                  onChange={handleChange}
                  disabled={saving}
                />
              </div>

              <div className="gallery-form-grid">
                <div className="gallery-form-group">
                  <label htmlFor="gallery-category">Category</label>

                  <select
                    id="gallery-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="gallery-form-group">
                  <label htmlFor="gallery-status">Publishing Status</label>

                  <select
                    id="gallery-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="gallery-form-card">
              <div className="gallery-form-card-heading">
                <div className="gallery-form-icon">
                  <ImagePlus size={19} />
                </div>

                <div>
                  <h2>Upload Photograph</h2>
                  <p>Choose or drag an image into the upload area.</p>
                </div>
              </div>

              {!imagePreview ? (
                <div
                  className={`gallery-upload-area ${
                    dragging ? "gallery-upload-dragging" : ""
                  }`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false);
                    handleFile(event.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                >
                  <div className="gallery-upload-icon">
                    <Upload size={26} />
                  </div>

                  <strong>Click or drag an image here</strong>
                  <p>PNG, JPG, JPEG, WEBP or GIF</p>

                  <span className="gallery-upload-browse">
                    Browse Images
                  </span>
                </div>
              ) : (
                <div className="gallery-upload-preview">
                  <img
                    src={imagePreview}
                    alt="Selected gallery preview"
                  />

                  <div className="gallery-upload-preview-info">
                    <div>
                      <strong>
                        {selectedFile?.name || "Existing gallery image"}
                      </strong>
                      <small>
                        {selectedFile
                          ? "New image selected"
                          : "Current uploaded image"}
                      </small>
                    </div>

                    <button
                      type="button"
                      className="gallery-remove-image"
                      onClick={removeImage}
                      aria-label="Remove image"
                      disabled={saving}
                    >
                      <X size={17} />
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                id="gallery-image-input"
                className="gallery-hidden-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageChange}
                disabled={saving}
              />

              <p className="gallery-field-hint">
                Maximum image size: 10 MB
              </p>

              {error && <p className="gallery-form-error">{error}</p>}
            </section>

            <div className="gallery-editor-actions">
              <button
                type="button"
                className="gallery-cancel-button"
                onClick={onCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="gallery-save-button"
                disabled={saving}
              >
                <Save size={17} />
                {saving
                  ? "Saving..."
                  : image
                    ? "Update Image"
                    : "Save Image"}
              </button>
            </div>
          </div>

          <aside className="gallery-editor-sidebar">
            <div className="gallery-preview-card">
              <span className="gallery-preview-label">IMAGE PREVIEW</span>

              {imagePreview ? (
                <img
                  className="gallery-preview-image"
                  src={imagePreview}
                  alt={formData.title || "Gallery preview"}
                />
              ) : (
                <div className="gallery-preview-placeholder">
                  <Images size={35} />
                  <span>Your image will appear here</span>
                </div>
              )}

              <div className="gallery-preview-details">
                <strong>{formData.title || "Image Title"}</strong>

                <p>
                  {formData.description ||
                    "Your image description will appear here."}
                </p>

                <span>{formData.category}</span>
              </div>
            </div>

            <div className="gallery-help-card">
              <h3>Gallery Publishing</h3>

              <p>
                <strong>Published:</strong> The image can be displayed
                on the public website.
                <br />
                <br />
                <strong>Draft:</strong> The image stays in the admin
                panel until you publish it.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}

export default function GalleryManagement() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showEditor, setShowEditor] = useState(false);
  const [editingImage, setEditingImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadGallery() {
      try {
        const data = await apiRequest("/api/gallery/admin");

        if (active) {
          setGallery(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (active) {
          setPageError(error.message || "Unable to load gallery images.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadGallery();

    return () => {
      active = false;
    };
  }, []);

  const loadGallery = async () => {
    setLoading(true);
    setPageError("");

    try {
      const data = await apiRequest("/api/gallery/admin");
      setGallery(Array.isArray(data) ? data : []);
    } catch (error) {
      setPageError(error.message || "Unable to load gallery images.");
    } finally {
      setLoading(false);
    }
  };

  const filteredGallery = useMemo(() => {
    const search = searchTerm.toLowerCase();

    return gallery.filter((item) => {
      const matchesSearch =
        (item.title || "").toLowerCase().includes(search) ||
        (item.description || "").toLowerCase().includes(search) ||
        (item.category || "").toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "All" ||
        item.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [gallery, searchTerm, categoryFilter, statusFilter]);

  const publishedCount = gallery.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = gallery.filter(
    (item) => item.status === "draft"
  ).length;

  const handleAddImage = () => {
    setActionError("");
    setEditingImage(null);
    setShowEditor(true);
  };

  const handleEditImage = (item) => {
    setActionError("");
    setEditingImage(item);
    setShowEditor(true);
  };

  const handleSaveImage = async (formData) => {
    let uploadedImage = null;

    try {
      let imageUrl = editingImage?.image_url || null;

      if (formData.file) {
        uploadedImage = await uploadGalleryImage(formData.file);
        imageUrl = uploadedImage.url;
      }

      if (!imageUrl) {
        throw new Error("Please upload an image.");
      }

      const payload = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        status: formData.status,
        image_url: imageUrl,
        image_alt: formData.image_alt,
      };

      let savedItem;

      if (editingImage) {
        savedItem = await apiRequest(
          `/api/gallery/admin/${editingImage.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
      } else {
        savedItem = await apiRequest("/api/gallery/admin", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            display_order: 0,
          }),
        });
      }

      // Remove the previous image only after the database update succeeds.
      if (uploadedImage && editingImage?.image_url) {
        const oldPath = getStoragePath(editingImage.image_url);

        if (oldPath) {
          const { error } = await supabase.storage
            .from(BUCKET)
            .remove([oldPath]);

          if (error) {
            console.error("Old image cleanup failed:", error);
          }
        }
      }

      setGallery((previous) => {
        if (editingImage) {
          return previous.map((item) =>
            item.id === editingImage.id ? savedItem : item
          );
        }

        return [savedItem, ...previous];
      });

      setShowEditor(false);
      setEditingImage(null);
    } catch (error) {
      // If saving failed, remove the newly uploaded file to avoid orphaned files.
      if (uploadedImage?.path) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([uploadedImage.path]);

        if (cleanupError) {
          console.error("Upload cleanup failed:", cleanupError);
        }
      }

      throw error;
    }
  };

  const handleDeleteImage = async (item) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this gallery image?"
    );

    if (!confirmed) return;

    setDeletingId(item.id);
    setActionError("");

    try {
      await apiRequest(`/api/gallery/admin/${item.id}`, {
        method: "DELETE",
      });

      setGallery((previous) =>
        previous.filter((galleryItem) => galleryItem.id !== item.id)
      );

      if (previewImage?.id === item.id) {
        setPreviewImage(null);
      }

      const storagePath = getStoragePath(item.image_url);

      if (storagePath) {
        const { error } = await supabase.storage
          .from(BUCKET)
          .remove([storagePath]);

        if (error) {
          console.error("Storage image deletion failed:", error);
          setActionError(
            "The database record was deleted, but its stored image could not be removed."
          );
        }
      }
    } catch (error) {
      setActionError(error.message || "Unable to delete this image.");
    } finally {
      setDeletingId(null);
    }
  };

  if (showEditor) {
    return (
      <GalleryEditor
        image={editingImage}
        onSave={handleSaveImage}
        onCancel={() => {
          setShowEditor(false);
          setEditingImage(null);
          setActionError("");
        }}
      />
    );
  }

  return (
    <div className="gallery-management">
      <div className="gallery-page-heading">
        <div>
          <span className="gallery-eyebrow">CONTENT MANAGEMENT</span>

          <h1>Gallery Management</h1>

          <p>
            Organize and publish photographs of association events,
            meetings and activities.
          </p>
        </div>

        <button
          type="button"
          className="gallery-add-button"
          onClick={handleAddImage}
        >
          <Plus size={18} />
          Add Image
        </button>
      </div>

      {actionError && (
        <p className="gallery-form-error">{actionError}</p>
      )}

      <div className="gallery-stats-grid">
        <div className="gallery-stat-card">
          <div className="gallery-stat-icon blue">
            <Images size={22} />
          </div>

          <div>
            <h3>Total Images</h3>
            <strong>{gallery.length}</strong>
          </div>
        </div>

        <div className="gallery-stat-card">
          <div className="gallery-stat-icon mint">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <h3>Published</h3>
            <strong>{publishedCount}</strong>
          </div>
        </div>

        <div className="gallery-stat-card">
          <div className="gallery-stat-icon lavender">
            <Clock size={22} />
          </div>

          <div>
            <h3>Drafts</h3>
            <strong>{draftCount}</strong>
          </div>
        </div>
      </div>

      <section className="gallery-content-panel">
        <div className="gallery-content-heading">
          <div>
            <h2>All Gallery Images</h2>
            <p>Manage your uploaded photographs.</p>
          </div>

          <span className="gallery-count">
            {filteredGallery.length} Images
          </span>
        </div>

        <div className="gallery-toolbar">
          <div className="gallery-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search images..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            className="gallery-filter"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            className="gallery-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        {loading ? (
          <div className="gallery-empty-state">
            <Clock size={32} />
            <h3>Loading gallery...</h3>
            <p>Fetching images from the database.</p>
          </div>
        ) : pageError ? (
          <div className="gallery-empty-state">
            <div>
              <Images size={38} />
            </div>

            <h3>Unable to load gallery</h3>
            <p>{pageError}</p>

            <button
              type="button"
              className="gallery-empty-add-button"
              onClick={loadGallery}
            >
              Try Again
            </button>
          </div>
        ) : filteredGallery.length > 0 ? (
          <div className="gallery-admin-grid">
            {filteredGallery.map((item) => (
              <article className="gallery-admin-card" key={item.id}>
                <div className="gallery-admin-image">
                  <img
                    src={item.image_url}
                    alt={item.image_alt || item.title}
                    loading="lazy"
                  />

                  <span
                    className={`gallery-card-status ${item.status}`}
                  >
                    {item.status === "published" ? "Published" : "Draft"}
                  </span>

                  <div className="gallery-card-overlay">
                    <button
                      type="button"
                      onClick={() => setPreviewImage(item)}
                      title="Preview image"
                      aria-label="Preview image"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEditImage(item)}
                      title="Edit image"
                      aria-label="Edit image"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteImage(item)}
                      title="Delete image"
                      aria-label="Delete image"
                      disabled={deletingId === item.id}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="gallery-admin-card-info">
                  <div>
                    <h3>{item.title}</h3>

                    <p>
                      {item.description || "No description added."}
                    </p>
                  </div>

                  <div className="gallery-admin-card-footer">
                    <span className="gallery-category-tag">
                      {item.category || "Other"}
                    </span>

                    <small>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString(
                            "en-GB"
                          )
                        : "—"}
                    </small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="gallery-empty-state">
            <div>
              <ImagePlus size={38} />
            </div>

            <h3>
              {gallery.length === 0
                ? "No gallery images yet"
                : "No gallery images found"}
            </h3>

            <p>
              {gallery.length === 0
                ? "Upload your first photograph to get started."
                : "Try changing your search or filters."}
            </p>

            {gallery.length === 0 && (
              <button
                type="button"
                className="gallery-empty-add-button"
                onClick={handleAddImage}
              >
                <Plus size={16} />
                Add First Image
              </button>
            )}
          </div>
        )}
      </section>

      {previewImage && (
        <div
          className="gallery-preview-modal"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="gallery-preview-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="gallery-preview-close"
              onClick={() => setPreviewImage(null)}
              aria-label="Close preview"
            >
              <X size={21} />
            </button>

            <img
              src={previewImage.image_url}
              alt={previewImage.image_alt || previewImage.title}
            />

            <div className="gallery-preview-modal-info">
              <h2>{previewImage.title}</h2>
              <p>{previewImage.description}</p>
              <span>{previewImage.category}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
