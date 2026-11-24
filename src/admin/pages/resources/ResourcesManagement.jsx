
import { useEffect, useMemo, useState } from "react";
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
  Eye,
} from "lucide-react";

import "./ResourcesManagement.css";

const STORAGE_KEY = "apgtwa_resources";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const sampleResources = [
  {
    id: 1,
    title: "Association Constitution",
    description:
      "Official constitution and rules of the association.",
    category: "Documents",
    fileName: "association-constitution.pdf",
    fileType: "PDF",
    fileSize: "1.2 MB",
    fileData: "",
    status: "Published",
    createdAt: "2026-11-20",
  },
  {
    id: 2,
    title: "Membership Application Form",
    description:
      "Application form for new association members.",
    category: "Forms",
    fileName: "membership-form.pdf",
    fileType: "PDF",
    fileSize: "850 KB",
    fileData: "",
    status: "Published",
    createdAt: "2026-11-18",
  },
  {
    id: 3,
    title: "Annual Meeting Report",
    description:
      "Report of the annual general meeting.",
    category: "Reports",
    fileName: "annual-meeting-report.pdf",
    fileType: "PDF",
    fileSize: "2.4 MB",
    fileData: "",
    status: "Draft",
    createdAt: "2026-11-15",
  },
];

const categories = [
  "Documents",
  "Forms",
  "Reports",
  "Notices",
  "Guidelines",
  "Other",
];

function readResources() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error("Could not load resources:", error);
  }

  return sampleResources;
}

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
    csv: "CSV",
    png: "PNG",
    jpg: "JPG",
    jpeg: "JPEG",
    webp: "WEBP",
    zip: "ZIP",
    rar: "RAR",
  };

  return types[extension] || extension.toUpperCase();
}

function getFileIcon(fileType) {
  if (["XLS", "XLSX", "CSV"].includes(fileType)) {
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

function ResourceEditor({
  resource,
  onSave,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    title: resource?.title || "",
    description: resource?.description || "",
    category: resource?.category || "Documents",
    status: resource?.status || "Draft",
  });

  const [selectedFile, setSelectedFile] = useState(
    resource?.fileData
      ? {
          name: resource.fileName,
          size: 0,
          data: resource.fileData,
          type: resource.fileType,
          formattedSize: resource.fileSize,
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
      setError("File size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const allowedExtensions =
      /\.(pdf|doc|docx|xls|xlsx|csv|png|jpg|jpeg|webp|zip|rar)$/i;

    if (!allowedExtensions.test(file.name)) {
      setError("This file format is not supported.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setSelectedFile({
        name: file.name,
        size: file.size,
        data: reader.result,
        type: getFileType(file.name),
        formattedSize: formatFileSize(file.size),
      });
    };

    reader.onerror = () => {
      setError("Unable to read this file. Please try again.");
    };

    reader.readAsDataURL(file);
  };

  const removeFile = () => {
    setSelectedFile(null);

    const input = document.getElementById("resource-file-input");

    if (input) input.value = "";
  };

  const handleSubmit = (event) => {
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

    const resourceData = {
      ...formData,
      id: resource?.id || Date.now(),
      title: formData.title.trim(),
      description: formData.description.trim(),
      fileName: selectedFile.name,
      fileType: selectedFile.type,
      fileSize: selectedFile.formattedSize,
      fileData: selectedFile.data,
      createdAt:
        resource?.createdAt ||
        new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
    };

    onSave(resourceData);
  };

  const PreviewIcon = getFileIcon(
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
            {/* RESOURCE DETAILS */}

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
                      <option
                        key={category}
                        value={category}
                      >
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
                    <option value="Draft">Draft</option>
                    <option value="Published">
                      Published
                    </option>
                  </select>
                </div>
              </div>
            </section>

            {/* FILE UPLOAD */}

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
                  XLSX, CSV, images and ZIP
                </p>

                <span className="resource-upload-browse">
                  Browse Files
                </span>
              </label>

              <input
                id="resource-file-input"
                className="resource-hidden-input"
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.webp,.zip,.rar"
                onChange={handleFileChange}
              />

              <p className="resource-field-hint">
                Maximum file size: 5 MB
              </p>

              {selectedFile && (
                <div className="resource-selected-file">
                  <div className="resource-selected-file-icon">
                    <PreviewIcon size={21} />
                  </div>

                  <div className="resource-selected-file-info">
                    <strong>{selectedFile.name}</strong>

                    <span>
                      {selectedFile.formattedSize} ·{" "}
                      {selectedFile.type}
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

            {/* FORM ACTIONS */}

            <div className="resource-editor-actions">
              <button
                type="button"
                className="resource-cancel-button"
                onClick={onCancel}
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

          {/* RIGHT SIDEBAR */}

          <aside className="resource-editor-sidebar">
            <div className="resource-preview-card">
              <span className="resource-preview-label">
                RESOURCE PREVIEW
              </span>

              <div className="resource-preview-file-icon">
                <PreviewIcon size={30} />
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

export default function ResourcesManagement() {
  const [resources, setResources] = useState(readResources);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showEditor, setShowEditor] = useState(false);
  const [editingResource, setEditingResource] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(resources)
      );
    } catch (error) {
      console.error("Could not save resources:", error);
      alert(
        "Unable to save resources. Your browser storage may be full. Try using a smaller file."
      );
    }
  }, [resources]);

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
    (item) => item.status === "Published"
  ).length;

  const draftCount = resources.filter(
    (item) => item.status === "Draft"
  ).length;

  const handleAddResource = () => {
    setEditingResource(null);
    setShowEditor(true);
  };

  const handleEditResource = (resource) => {
    setEditingResource(resource);
    setShowEditor(true);
  };

  const handleSaveResource = (resourceData) => {
    setResources((previous) => {
      const exists = previous.some(
        (item) => item.id === resourceData.id
      );

      if (exists) {
        return previous.map((item) =>
          item.id === resourceData.id
            ? resourceData
            : item
        );
      }

      return [resourceData, ...previous];
    });

    setShowEditor(false);
    setEditingResource(null);
  };

  const handleDeleteResource = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resource?"
    );

    if (!confirmed) return;

    setResources((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const handleDownload = (resource) => {
    if (!resource.fileData) {
      alert(
        "This sample resource does not have an uploaded file. Edit it and upload the actual document."
      );
      return;
    }

    const link = document.createElement("a");

    link.href = resource.fileData;
    link.download = resource.fileName;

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
      {/* PAGE HEADING */}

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

      {/* STATISTICS */}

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

      {/* RESOURCE TABLE */}

      <section className="resources-content-panel">
        <div className="resources-content-heading">
          <h2>All Resources</h2>

          <span className="resources-count">
            {filteredResources.length} Resources
          </span>
        </div>

        {/* SEARCH AND FILTERS */}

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
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        {/* TABLE */}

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
              {filteredResources.length > 0 ? (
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

                            <small>
                              {resource.fileName}
                            </small>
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
                          {resource.fileType} ·{" "}
                          {resource.fileSize}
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
                          className={`resource-status ${
                            resource.status.toLowerCase()
                          }`}
                        >
                          <span className="resource-status-dot" />
                          {resource.status}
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
                            onClick={() =>
                              handleDeleteResource(resource.id)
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

                      <h3>No resources found</h3>

                      <p>
                        Try changing your search or filters,
                        or add a new resource.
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
