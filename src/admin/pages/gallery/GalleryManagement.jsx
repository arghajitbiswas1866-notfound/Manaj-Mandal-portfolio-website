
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
  Star,
  CheckCircle2,
  Clock,
  FolderOpen,
  ArrowLeft,
  Eye,
  Save,
} from "lucide-react";

import "./GalleryManagement.css";

const STORAGE_KEY = "apgtwa_gallery";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const categories = [
  "Events",
  "Meetings",
  "Activities",
  "Community",
  "Celebrations",
  "Other",
];

function readGallery() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not load gallery:", error);
    return [];
  }
}

function GalleryEditor({ image, onSave, onCancel }) {
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: image?.title || "",
    description: image?.description || "",
    category: image?.category || "Events",
    status: image?.status || "Draft",
    featured: image?.featured || false,
  });

  const [imagePreview, setImagePreview] = useState(
    image?.imageData || ""
  );

  const [imageName, setImageName] = useState(
    image?.imageName || ""
  );

  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result);
      setImageName(file.name);
    };

    reader.onerror = () => {
      setError("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview("");
    setImageName("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (event) => {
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

    const galleryItem = {
      ...formData,
      id: image?.id || Date.now(),
      title: formData.title.trim(),
      description: formData.description.trim(),
      imageData: imagePreview,
      imageName,
      createdAt:
        image?.createdAt ||
        new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
    };

    onSave(galleryItem);
  };

  return (
    <div className="gallery-editor-page">
      <button
        type="button"
        className="gallery-back-button"
        onClick={onCancel}
      >
        <ArrowLeft size={17} />
        Back to Gallery
      </button>

      <div className="gallery-editor-heading">
        <span className="gallery-eyebrow">
          CONTENT MANAGEMENT
        </span>

        <h1>{image ? "Edit Gallery Image" : "Add Gallery Image"}</h1>

        <p>
          Upload and manage photographs from association
          events, meetings and activities.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="gallery-editor-grid">
          <div className="gallery-editor-main">
            {/* IMAGE INFORMATION */}

            <section className="gallery-form-card">
              <div className="gallery-form-card-heading">
                <div className="gallery-form-icon">
                  <Images size={19} />
                </div>

                <div>
                  <h2>Image Information</h2>
                  <p>
                    Add a title and details for your gallery image.
                  </p>
                </div>
              </div>

              <div className="gallery-form-group">
                <label htmlFor="gallery-title">
                  Image Title *
                </label>

                <input
                  id="gallery-title"
                  name="title"
                  type="text"
                  placeholder="Enter image title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="gallery-form-group">
                <label htmlFor="gallery-description">
                  Description
                </label>

                <textarea
                  id="gallery-description"
                  name="description"
                  rows={4}
                  placeholder="Write a short description about this photograph..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="gallery-form-grid">
                <div className="gallery-form-group">
                  <label htmlFor="gallery-category">
                    Category
                  </label>

                  <select
                    id="gallery-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="gallery-form-group">
                  <label htmlFor="gallery-status">
                    Publishing Status
                  </label>

                  <select
                    id="gallery-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>

              <label className="gallery-featured-toggle">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      featured: event.target.checked,
                    }))
                  }
                />

                <span className="gallery-featured-checkbox">
                  <Star size={15} />
                </span>

                <span>
                  <strong>Feature this image</strong>
                  <small>
                    Highlight this photograph in the gallery.
                  </small>
                </span>
              </label>
            </section>

            {/* IMAGE UPLOAD */}

            <section className="gallery-form-card">
              <div className="gallery-form-card-heading">
                <div className="gallery-form-icon">
                  <ImagePlus size={19} />
                </div>

                <div>
                  <h2>Upload Photograph</h2>
                  <p>
                    Choose the image you want to add to the gallery.
                  </p>
                </div>
              </div>

              {!imagePreview ? (
                <label
                  htmlFor="gallery-image-input"
                  className="gallery-upload-area"
                >
                  <div className="gallery-upload-icon">
                    <Upload size={26} />
                  </div>

                  <strong>Click to upload an image</strong>

                  <p>
                    PNG, JPG, JPEG or WEBP
                  </p>

                  <span className="gallery-upload-browse">
                    Browse Images
                  </span>
                </label>
              ) : (
                <div className="gallery-upload-preview">
                  <img
                    src={imagePreview}
                    alt="Selected gallery preview"
                  />

                  <div className="gallery-upload-preview-info">
                    <div>
                      <strong>{imageName}</strong>
                      <small>Image selected successfully</small>
                    </div>

                    <button
                      type="button"
                      className="gallery-remove-image"
                      onClick={removeImage}
                      aria-label="Remove image"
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
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleImageChange}
              />

              <p className="gallery-field-hint">
                Maximum image size: 5 MB
              </p>

              {error && (
                <p className="gallery-form-error">
                  {error}
                </p>
              )}
            </section>

            {/* ACTIONS */}

            <div className="gallery-editor-actions">
              <button
                type="button"
                className="gallery-cancel-button"
                onClick={onCancel}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="gallery-save-button"
              >
                <Save size={17} />
                {image ? "Update Image" : "Save Image"}
              </button>
            </div>
          </div>

          {/* PREVIEW SIDEBAR */}

          <aside className="gallery-editor-sidebar">
            <div className="gallery-preview-card">
              <span className="gallery-preview-label">
                IMAGE PREVIEW
              </span>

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
                <strong>
                  {formData.title || "Image Title"}
                </strong>

                <p>
                  {formData.description ||
                    "Your image description will appear here."}
                </p>

                <span>{formData.category}</span>

                {formData.featured && (
                  <small className="gallery-featured-label">
                    <Star size={13} />
                    Featured Image
                  </small>
                )}
              </div>
            </div>

            <div className="gallery-help-card">
              <h3>Gallery Publishing</h3>

              <p>
                <strong>Published:</strong> The image can be
                displayed on the public website.
                <br />
                <br />
                <strong>Draft:</strong> The image stays in the
                admin panel until you publish it.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}

export default function GalleryManagement() {
  const [gallery, setGallery] = useState(readGallery);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showEditor, setShowEditor] = useState(false);
  const [editingImage, setEditingImage] = useState(null);

  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(gallery)
      );
    } catch (error) {
      console.error("Could not save gallery:", error);

      alert(
        "Unable to save gallery images. Browser storage may be full. Try using smaller images."
      );
    }
  }, [gallery]);

  const filteredGallery = useMemo(() => {
    return gallery.filter((item) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "All" ||
        item.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [
    gallery,
    searchTerm,
    categoryFilter,
    statusFilter,
  ]);

  const publishedCount = gallery.filter(
    (item) => item.status === "Published"
  ).length;

  const draftCount = gallery.filter(
    (item) => item.status === "Draft"
  ).length;

  const featuredCount = gallery.filter(
    (item) => item.featured
  ).length;

  const handleAddImage = () => {
    setEditingImage(null);
    setShowEditor(true);
  };

  const handleEditImage = (item) => {
    setEditingImage(item);
    setShowEditor(true);
  };

  const handleSaveImage = (imageData) => {
    setGallery((previous) => {
      const exists = previous.some(
        (item) => item.id === imageData.id
      );

      if (exists) {
        return previous.map((item) =>
          item.id === imageData.id ? imageData : item
        );
      }

      return [imageData, ...previous];
    });

    setShowEditor(false);
    setEditingImage(null);
  };

  const handleDeleteImage = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this gallery image?"
    );

    if (!confirmed) return;

    setGallery((previous) =>
      previous.filter((item) => item.id !== id)
    );

    if (previewImage?.id === id) {
      setPreviewImage(null);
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
        }}
      />
    );
  }

  return (
    <div className="gallery-management">
      {/* PAGE HEADER */}

      <div className="gallery-page-heading">
        <div>
          <span className="gallery-eyebrow">
            CONTENT MANAGEMENT
          </span>

          <h1>Gallery Management</h1>

          <p>
            Organize and publish photographs of association
            events, meetings and activities.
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

      {/* STATISTICS */}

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

        <div className="gallery-stat-card">
          <div className="gallery-stat-icon coral">
            <Star size={22} />
          </div>

          <div>
            <h3>Featured</h3>
            <strong>{featuredCount}</strong>
          </div>
        </div>
      </div>

      {/* GALLERY CONTENT */}

      <section className="gallery-content-panel">
        <div className="gallery-content-heading">
          <div>
            <h2>All Gallery Images</h2>
            <p>
              Manage your uploaded photographs.
            </p>
          </div>

          <span className="gallery-count">
            {filteredGallery.length} Images
          </span>
        </div>

        {/* SEARCH AND FILTERS */}

        <div className="gallery-toolbar">
          <div className="gallery-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search images..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />
          </div>

          <select
            className="gallery-filter"
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(event.target.value)
            }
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
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="All">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        {/* IMAGE GRID */}

        {filteredGallery.length > 0 ? (
          <div className="gallery-admin-grid">
            {filteredGallery.map((item) => (
              <article
                className="gallery-admin-card"
                key={item.id}
              >
                <div className="gallery-admin-image">
                  <img
                    src={item.imageData}
                    alt={item.title}
                  />

                  {item.featured && (
                    <span className="gallery-card-featured">
                      <Star size={12} fill="currentColor" />
                      Featured
                    </span>
                  )}

                  <span
                    className={`gallery-card-status ${item.status.toLowerCase()}`}
                  >
                    {item.status}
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
                      onClick={() => handleDeleteImage(item.id)}
                      title="Delete image"
                      aria-label="Delete image"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="gallery-admin-card-info">
                  <div>
                    <h3>{item.title}</h3>
                    <p>
                      {item.description ||
                        "No description added."}
                    </p>
                  </div>

                  <div className="gallery-admin-card-footer">
                    <span className="gallery-category-tag">
                      {item.category}
                    </span>

                    <small>
                      {new Date(
                        item.createdAt
                      ).toLocaleDateString("en-GB")}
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

            <h3>No gallery images found</h3>

            <p>
              Upload your first photograph or change your
              search filters.
            </p>

            <button
              type="button"
              className="gallery-empty-add-button"
              onClick={handleAddImage}
            >
              <Plus size={16} />
              Add First Image
            </button>
          </div>
        )}
      </section>

      {/* IMAGE PREVIEW MODAL */}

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
              src={previewImage.imageData}
              alt={previewImage.title}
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
