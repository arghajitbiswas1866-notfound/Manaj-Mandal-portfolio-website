
import React, { useEffect, useMemo, useState } from "react";
import "./Gallery.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Gallery() {
  const [galleryItems, setGalleryItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchGallery() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/api/gallery/`);

        if (!response.ok) {
          throw new Error("Unable to load gallery photographs.");
        }

        const data = await response.json();

        if (!cancelled) {
          setGalleryItems(
            Array.isArray(data)
              ? data.filter(
                  (item) =>
                    item.status === "published" && item.image_url
                )
              : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Something went wrong while loading the gallery."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchGallery();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage]);

  const categories = useMemo(() => {
    const availableCategories = [
      ...new Set(
        galleryItems
          .map((item) => item.category)
          .filter(Boolean)
      ),
    ].sort();

    return ["All", ...availableCategories];
  }, [galleryItems]);

  const filteredImages = useMemo(() => {
    return galleryItems.filter((item) => {
      return (
        activeCategory === "All" ||
        item.category === activeCategory
      );
    });
  }, [galleryItems, activeCategory]);

  return (
    <main className="gallery-page">
      <section className="gallery-hero">
        <div className="gallery-container">
          <span className="gallery-eyebrow">OUR MEMORIES</span>

          <h1>
            Photo <span>Gallery</span>
          </h1>

          <p>
            A collection of photographs capturing the activities,
            programmes and memorable moments of the association.
          </p>

          <div className="gallery-breadcrumb">
            Home / Gallery
          </div>
        </div>
      </section>

      <section className="gallery-section">
        <div className="gallery-container">
          <div className="gallery-heading">
            <div>
              <span className="gallery-eyebrow">
                PHOTO COLLECTION
              </span>

              <h2>Moments & Memories</h2>

              <p>
                Explore photographs from the association's activities
                and programmes.
              </p>
            </div>

            <span className="gallery-count">
              {filteredImages.length}{" "}
              {filteredImages.length === 1 ? "photo" : "photos"}
            </span>
          </div>

          {!loading && !error && galleryItems.length > 0 && (
            <div className="gallery-filters">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category
                      ? "gallery-filter active"
                      : "gallery-filter"
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="gallery-empty-state">
              <p>Loading photographs...</p>
            </div>
          ) : error ? (
            <div className="gallery-empty-state">
              <h3>Unable to load gallery</h3>
              <p>{error}</p>

              <button
                type="button"
                className="gallery-filter active"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          ) : filteredImages.length > 0 ? (
            <div className="gallery-grid">
              {filteredImages.map((item) => (
                <button
                  type="button"
                  className="gallery-item"
                  key={item.id}
                  onClick={() => setSelectedImage(item)}
                  aria-label={`View ${item.title}`}
                >
                  <div className="gallery-image-placeholder">
                    <img
                      src={item.image_url}
                      alt={item.image_alt || item.title}
                      loading="lazy"
                    />
                  </div>

                  <div className="gallery-item-info">
                    <span>{item.category || "Gallery"}</span>
                    <h3>{item.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="gallery-empty-state">
              <h3>
                {galleryItems.length === 0
                  ? "No photographs published yet"
                  : "No photographs in this category"}
              </h3>

              <p>
                {galleryItems.length === 0
                  ? "Association photographs will appear here once they are published."
                  : "Try selecting another category."}
              </p>

              {galleryItems.length > 0 && (
                <button
                  type="button"
                  className="gallery-filter active"
                  onClick={() => setActiveCategory("All")}
                >
                  View All Photos
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {selectedImage && (
        <div
          className="gallery-modal"
          onClick={() => setSelectedImage(null)}
          role="presentation"
        >
          <div
            className="gallery-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="gallery-modal-close"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image preview"
            >
              ×
            </button>

            <img
              src={selectedImage.image_url}
              alt={selectedImage.image_alt || selectedImage.title}
            />

            <h3>{selectedImage.title}</h3>

            {selectedImage.category && (
              <span>{selectedImage.category}</span>
            )}

            {selectedImage.description && (
              <p>{selectedImage.description}</p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default Gallery;
