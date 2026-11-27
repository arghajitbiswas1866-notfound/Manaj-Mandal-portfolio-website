
import {
  createElement,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  FileText,
  FileSpreadsheet,
  FileImage,
  FileArchive,
  Plus,
  Search,
  Pencil,
  Trash2,
  Download,
  X,
  Upload,
  ArrowLeft,
  FolderOpen,
  Files,
  CheckCircle2,
  Clock,
  FileUp,
  BookOpen,
} from "lucide-react";

import { API_URL } from "../../../lib/api";
import { supabase } from "../../../lib/supabaseClient";
import "./ResourcesManagement.css";

const BUCKET_NAME = "website-resources";
const MAX_FILE_SIZE = 20 * 1024 * 1024;

const categories = [
  "Documents",
  "Forms",
  "Reports",
  "Notices",
  "Guidelines",
  "Other",
];

const allowedExtensions =
  /\.(pdf|doc|docx|xls|xlsx|ppt|pptx)$/i;

function formatFileSize(bytes) {
  if (!bytes) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileType(fileName = "") {
  const extension = fileName.split(".").pop().toLowerCase();

  const types = {
    pdf: "PDF",
    doc: "DOC",
    docx: "DOCX",
    xls: "XLS",
    xlsx: "XLSX",
    ppt: "PPT",
    pptx: "PPTX",
  };

  return types[extension] || extension.toUpperCase();
}

function getFileIcon(fileType) {
  if (["XLS", "XLSX"].includes(fileType)) {
    return FileSpreadsheet;
  }

  if (["PNG", "JPG", "JPEG", "WEBP"].includes(fileType)) {
    return FileImage;
  }

  if (["ZIP", "RAR"].includes(fileType)) {
    return FileArchive;
  }

  return FileText;
}

function createSlug(value = "") {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapResource(resource) {
  return {
    id: resource.id,
    title: resource.title || "",
    slug: resource.slug || "",
    description: resource.description || "",
    category: resource.category || "Documents",
    fileUrl: resource.file_url || "",
    fileName: resource.file_name || "",
    fileType:
      resource.file_type ||
      getFileType(resource.file_name || ""),
    fileSize: formatFileSize(
      Number(resource.file_size || 0)
    ),
    fileSizeBytes: Number(resource.file_size || 0),
    status: resource.status || "draft",
    createdAt: resource.created_at,
    updatedAt: resource.updated_at,
  };
}

async function getAuthHeaders() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  if (!session?.access_token) {
    throw new Error(
      "Your administrator session has expired. Please log in again."
    );
  }

  return {
    Authorization: `Bearer ${session.access_token}`,
    "Content-Type": "application/json",
  };
}

async function apiRequest(path, options = {}) {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.detail ||
        result?.message ||
        `Request failed (${response.status}).`
    );
  }

  return result;
}

function getStoragePath(fileUrl) {
  if (!fileUrl) return null;

  try {
    const url = new URL(fileUrl);
    const marker = `/object/public/${BUCKET_NAME}/`;
    const index = url.pathname.indexOf(marker);

    if (index === -1) return null;

    return decodeURIComponent(
      url.pathname.slice(index + marker.length)
    );
  } catch (error) {
    console.error("Could not determine resource file path:", error);
    return null;
  }
}

async function uploadResourceFile(file) {
  const safeFileName = file.name
    .replace(/[^a-zA-Z0-9._-]/g, "_");

  const filePath = `resources/${crypto.randomUUID()}-${safeFileName}`;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });

  if (error) {
    throw new Error(
      `File upload failed: ${error.message}`
    );
  }

  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  return {
    fileUrl: data.publicUrl,
    filePath,
  };
}

async function removeResourceFile(fileUrl) {
  const filePath = getStoragePath(fileUrl);

  if (!filePath) return;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) {
    console.error("Resource file deletion failed:", error);
  }
}

// --------------------------------------------------
// RESOURCE EDITOR
// --------------------------------------------------

function ResourceEditor({ resource, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    title: resource?.title || "",
    description: resource?.description || "",
    category: resource?.category || "Documents",
    status: resource?.status || "draft",
  });

  const [selectedFile, setSelectedFile] = useState(
    resource?.fileUrl
      ? {
          name: resource.fileName,
          size: resource.fileSizeBytes,
          type: resource.fileType,
          formattedSize: resource.fileSize,
          existing: true,
        }
      : null
  );

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 20 MB.");
      event.target.value = "";
      return;
    }

    if (!allowedExtensions.test(file.name)) {
      setError(
        "Unsupported file format. Please select PDF, DOC, DOCX, XLS, XLSX, PPT or PPTX."
      );
      event.target.value = "";
      return;
    }

    setSelectedFile({
      file,
      name: file.name,
      size: file.size,
      type: getFileType(file.name),
      formattedSize: formatFileSize(file.size),
      existing: false,
    });
  };

  const removeFile = () => {
    setSelectedFile(null);

    const input = document.getElementById(
      "resource-file-input"
    );

    if (input) input.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Please enter a resource title.");
      return;
    }

    if (!selectedFile) {
      setError("Please upload a resource file.");
      return;
    }

    setSaving(true);

    try {
      await onSave({
        ...formData,
        title: formData.title.trim(),
        slug: createSlug(formData.title),
        description: formData.description.trim(),
        selectedFile,
      });
    } catch (err) {
      setError(err.message || "Unable to save resource.");
    } finally {
      setSaving(false);
    }
  };

  const previewIcon = getFileIcon(
    selectedFile?.type || "PDF"
  );

  return (
    <div className="resource-editor-page">
      <button
        type="button"
        className="resource-back-button"
        onClick={onCancel}
      >
        <ArrowLeft size={17} />
        Back to Resources
      </button>

      <div className="resource-editor-heading">
        <span className="resources-eyebrow">
          RESOURCE MANAGEMENT
        </span>

        <h1>
          {resource ? "Edit Resource" : "Add New Resource"}
        </h1>

        <p>
          Upload and manage documents, forms, reports and
          other useful association resources.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="resource-editor-grid">
          <div className="resource-editor-main">
            <section className="resource-form-card">
              <div className="resource-form-card-heading">
                <div className="resource-form-icon">
                  <FileText size={19} />
                </div>

                <div>
                  <h2>Resource Information</h2>
                  <p>
                    Enter the basic details of your resource.
                  </p>
                </div>
              </div>

              <div className="resource-form-group">
                <label htmlFor="resource-title">
                  Resource Title *
                </label>

                <input
                  id="resource-title"
                  name="title"
                  type="text"
                  placeholder="Enter resource title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="resource-form-group">
                <label htmlFor="resource-description">
                  Description
                </label>

                <textarea
                  id="resource-description"
                  name="description"
                  placeholder="Write a short description about this resource..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                />
              </div>

              <div className="resource-form-grid">
                <div className="resource-form-group">
                  <label htmlFor="resource-category">
                    Category *
                  </label>

                  <select
                    id="resource-category"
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

                <div className="resource-form-group">
                  <label htmlFor="resource-status">
                    Publishing Status
                  </label>

                  <select
                    id="resource-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="resource-form-card">
              <div className="resource-form-card-heading">
                <div className="resource-form-icon">
                  <Upload size={19} />
                </div>

                <div>
                  <h2>Upload Resource File</h2>
                  <p>
                    Select the document you want to make
                    available.
                  </p>
                </div>
              </div>

              <label
                htmlFor="resource-file-input"
                className="resource-upload-area"
              >
                <div className="resource-upload-icon">
                  <FileUp size={25} />
                </div>

                <strong>
                  Click to browse or select a file
                </strong>

                <p>
                  Supported formats: PDF, DOC, DOCX, XLS,
                  XLSX, PPT and PPTX
                </p>

                <span className="resource-upload-browse">
                  Browse Files
                </span>
              </label>

              <input
                id="resource-file-input"
                className="resource-hidden-input"
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                onChange={handleFileChange}
              />

              <p className="resource-field-hint">
                Maximum file size: 20 MB
              </p>

              {selectedFile && (
                <div className="resource-selected-file">
                  <div className="resource-selected-file-icon">
                    {createElement(previewIcon, { size: 21 })}
                  </div>

                  <div className="resource-selected-file-info">
                    <strong>{selectedFile.name}</strong>

                    <span>
                      {selectedFile.formattedSize} ·{" "}
                      {selectedFile.type}
                      {selectedFile.existing
                        ? " · Existing file"
                        : " · New file"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="resource-remove-file"
                    onClick={removeFile}
                    aria-label="Remove selected file"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {error && (
                <p className="resource-form-error">
                  {error}
                </p>
              )}
            </section>

            <div className="resource-editor-actions">
              <button
                type="button"
                className="resource-cancel-button"
                onClick={onCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="resource-save-button"
                disabled={saving}
              >
                <CheckCircle2 size={17} />
                {saving
                  ? "Saving..."
                  : resource
                    ? "Update Resource"
                    : "Save Resource"}
              </button>
            </div>
          </div>

          <aside className="resource-editor-sidebar">
            <div className="resource-preview-card">
              <span className="resource-preview-label">
                RESOURCE PREVIEW
              </span>

              <div className="resource-preview-file-icon">
                {createElement(previewIcon, { size: 30 })}
              </div>

              <div className="resource-preview-details">
                <strong>
                  {formData.title || "Resource Title"}
                </strong>

                <p>
                  {formData.description ||
                    "Your resource description will appear here."}
                </p>

                <span>{formData.category}</span>

                {selectedFile && (
                  <p>
                    {selectedFile.name}
                    <br />
                    {selectedFile.formattedSize}
                  </p>
                )}
              </div>
            </div>

            <div className="resource-help-card">
              <h3>Publishing Information</h3>

              <p>
                <strong>Published:</strong> The resource
                becomes available to website visitors.
                <br />
                <br />
                <strong>Draft:</strong> The resource remains
                saved in the admin panel and is not intended
                for public display.
              </p>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}

// --------------------------------------------------
// RESOURCES MANAGEMENT
// --------------------------------------------------

export default function ResourcesManagement() {
  const [resources, setResources] = useState([]);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showEditor, setShowEditor] = useState(false);
  const [editingResource, setEditingResource] = useState(null);

  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadResources() {
      try {
        const data = await apiRequest("/api/resources/admin");

        if (active) {
          setResources(
            Array.isArray(data) ? data.map(mapResource) : []
          );
        }
      } catch (error) {
        console.error("Resources fetch error:", error);
        if (active) {
          setPageError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadResources();

    return () => {
      active = false;
    };
  }, []);

  const loadResources = async () => {
    setLoading(true);
    setPageError("");

    try {
      const data = await apiRequest("/api/resources/admin");
      setResources(
        Array.isArray(data) ? data.map(mapResource) : []
      );
    } catch (error) {
      console.error("Resources fetch error:", error);
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        resource.title.toLowerCase().includes(search) ||
        resource.description.toLowerCase().includes(search) ||
        resource.fileName.toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "All" ||
        resource.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        resource.status === statusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [
    resources,
    searchTerm,
    categoryFilter,
    statusFilter,
  ]);

  const publishedCount = resources.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = resources.filter(
    (item) => item.status === "draft"
  ).length;

  const handleAddResource = () => {
    setEditingResource(null);
    setShowEditor(true);
  };

  const handleEditResource = (resource) => {
    setEditingResource(resource);
    setShowEditor(true);
  };

  const handleSaveResource = async (resourceData) => {
    let uploadedFile = null;

    let fileUrl = editingResource?.fileUrl || null;
    let fileName = editingResource?.fileName || null;
    let fileType = editingResource?.fileType || null;
    let fileSize = editingResource?.fileSizeBytes || null;

    const selectedFile = resourceData.selectedFile;

    try {
      // Upload a new file only when one was selected.
      if (!selectedFile.existing) {
        uploadedFile = await uploadResourceFile(
          selectedFile.file
        );

        fileUrl = uploadedFile.fileUrl;
        fileName = selectedFile.name;
        fileType = selectedFile.type;
        fileSize = selectedFile.size;
      }

      const payload = {
        title: resourceData.title,
        slug: resourceData.slug,
        description: resourceData.description || null,
        category: resourceData.category,
        file_url: fileUrl,
        file_name: fileName,
        file_type: fileType,
        file_size: fileSize,
        status: resourceData.status,
      };

      let savedResource;

      if (editingResource) {
        savedResource = await apiRequest(
          `/api/resources/admin/${editingResource.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
      } else {
        savedResource = await apiRequest(
          "/api/resources/admin",
          {
            method: "POST",
            body: JSON.stringify(payload),
          }
        );
      }

      // Remove the old file only after the database update succeeds.
      if (
        editingResource &&
        uploadedFile &&
        editingResource.fileUrl
      ) {
        await removeResourceFile(editingResource.fileUrl);
      }

      setResources((previous) => {
        const mapped = mapResource(savedResource);

        if (editingResource) {
          return previous.map((item) =>
            item.id === mapped.id ? mapped : item
          );
        }

        return [mapped, ...previous];
      });

      setShowEditor(false);
      setEditingResource(null);
    } catch (error) {
      // If saving the database record failed, clean up the newly uploaded file.
      if (uploadedFile) {
        await removeResourceFile(uploadedFile.fileUrl);
      }

      throw error;
    }
  };

  const handleDeleteResource = async (resource) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resource.title}"? This will also delete its uploaded file.`
    );

    if (!confirmed) return;

    setDeletingId(resource.id);
    setPageError("");

    try {
      await apiRequest(
        `/api/resources/admin/${resource.id}`,
        {
          method: "DELETE",
        }
      );

      setResources((previous) =>
        previous.filter((item) => item.id !== resource.id)
      );

      await removeResourceFile(resource.fileUrl);
    } catch (error) {
      console.error("Resource deletion error:", error);
      setPageError(error.message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = (resource) => {
    if (!resource.fileUrl) {
      setPageError("This resource does not have a file URL.");
      return;
    }

    const link = document.createElement("a");

    link.href = resource.fileUrl;
    link.download = resource.fileName || "resource";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showEditor) {
    return (
      <ResourceEditor
        resource={editingResource}
        onSave={handleSaveResource}
        onCancel={() => {
          setShowEditor(false);
          setEditingResource(null);
        }}
      />
    );
  }

  return (
    <div className="resources-management">
      <div className="resources-page-heading">
        <div>
          <span className="resources-eyebrow">
            CONTENT MANAGEMENT
          </span>

          <h1>Resources</h1>

          <p>
            Manage documents, reports, forms and useful
            association resources.
          </p>
        </div>

        <button
          type="button"
          className="resource-add-button"
          onClick={handleAddResource}
        >
          <Plus size={18} />
          Add Resource
        </button>
      </div>

      {pageError && (
        <div className="resource-form-error">
          {pageError}

          <button
            type="button"
            onClick={() => setPageError("")}
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="resources-stats-grid">
        <div className="resources-stat-card">
          <div className="resources-stat-icon blue">
            <Files size={22} />
          </div>

          <div>
            <h3>Total Resources</h3>
            <strong>{resources.length}</strong>
          </div>
        </div>

        <div className="resources-stat-card">
          <div className="resources-stat-icon mint">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <h3>Published</h3>
            <strong>{publishedCount}</strong>
          </div>
        </div>

        <div className="resources-stat-card">
          <div className="resources-stat-icon lavender">
            <Clock size={22} />
          </div>

          <div>
            <h3>Drafts</h3>
            <strong>{draftCount}</strong>
          </div>
        </div>

        <div className="resources-stat-card">
          <div className="resources-stat-icon coral">
            <FolderOpen size={22} />
          </div>

          <div>
            <h3>Categories</h3>
            <strong>
              {
                new Set(
                  resources.map((item) => item.category)
                ).size
              }
            </strong>
          </div>
        </div>
      </div>

      <section className="resources-content-panel">
        <div className="resources-content-heading">
          <h2>All Resources</h2>

          <span className="resources-count">
            {filteredResources.length} Resources
          </span>
        </div>

        <div className="resources-toolbar">
          <div className="resources-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />
          </div>

          <select
            className="resources-filter"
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
            className="resources-filter"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="All">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="resources-table-wrapper">
          <table className="resources-table">
            <thead>
              <tr>
                <th>Resource</th>
                <th>Category</th>
                <th>File Type</th>
                <th>Date Added</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="resources-empty-state">
                      <BookOpen size={35} />
                      <h3>Loading resources...</h3>
                      <p>Please wait while we fetch your records.</p>
                    </div>
                  </td>
                </tr>
              ) : pageError && resources.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="resources-empty-state">
                      <BookOpen size={35} />
                      <h3>Unable to load resources</h3>
                      <p>{pageError}</p>

                      <button
                        type="button"
                        onClick={loadResources}
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredResources.length > 0 ? (
                filteredResources.map((resource) => {
                  const FileIcon = getFileIcon(
                    resource.fileType
                  );

                  return (
                    <tr key={resource.id}>
                      <td>
                        <div className="resource-name-cell">
                          <div className="resource-table-icon">
                            <FileIcon size={20} />
                          </div>

                          <div>
                            <strong>{resource.title}</strong>

                            <small>{resource.fileName}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="resource-category">
                          {resource.category}
                        </span>
                      </td>

                      <td>
                        <span className="resource-file-cell">
                          {resource.fileType} · {resource.fileSize}
                        </span>
                      </td>

                      <td>
                        {resource.createdAt
                          ? new Date(
                              resource.createdAt
                            ).toLocaleDateString("en-GB")
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`resource-status ${resource.status}`}
                        >
                          <span className="resource-status-dot" />
                          {resource.status === "published"
                            ? "Published"
                            : "Draft"}
                        </span>
                      </td>

                      <td>
                        <div className="resource-actions">
                          <button
                            type="button"
                            className="resource-action-button download"
                            title="Download"
                            onClick={() =>
                              handleDownload(resource)
                            }
                          >
                            <Download size={16} />
                          </button>

                          <button
                            type="button"
                            className="resource-action-button edit"
                            title="Edit"
                            onClick={() =>
                              handleEditResource(resource)
                            }
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="resource-action-button delete"
                            title="Delete"
                            disabled={deletingId === resource.id}
                            onClick={() =>
                              handleDeleteResource(resource)
                            }
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="resources-empty-state">
                      <BookOpen size={35} />

                      <h3>
                        {resources.length === 0
                          ? "No resources yet"
                          : "No resources found"}
                      </h3>

                      <p>
                        {resources.length === 0
                          ? "Add your first resource to get started."
                          : "Try changing your search or filters."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
