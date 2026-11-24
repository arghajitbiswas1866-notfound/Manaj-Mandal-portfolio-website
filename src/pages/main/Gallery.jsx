
import React, { useState } from "react";
import "./Gallery.css";

const galleryItems = [
  {
    id: 1,
    title: "Association Activities",
    category: "Activities",
    image: "",
  },
  {
    id: 2,
    title: "Official Meetings",
    category: "Meetings",
    image: "",
  },
  {
    id: 3,
    title: "Member Programmes",
    category: "Programmes",
    image: "",
  },
  {
    id: 4,
    title: "Community Activities",
    category: "Activities",
    image: "",
  },
  {
    id: 5,
    title: "Association Gatherings",
    category: "Meetings",
    image: "",
  },
  {
    id: 6,
    title: "Special Occasions",
    category: "Programmes",
    image: "",
  },
];

const categories = ["All", "Activities", "Meetings", "Programmes"];

function Gallery() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  const filteredImages = galleryItems.filter((item) => {
    return (
      activeCategory === "All" ||
      item.category === activeCategory
    );
  });

  return (
    <main className="gallery-page">
      <section className="gallery-hero">
        <div className="gallery-container">
          <span className="gallery-eyebrow">OUR MEMORIES</span>
          <h1>Photo <span>Gallery</span></h1>
          <p>
            A collection of photographs capturing the activities,
            programmes and moments of APGTWA.
          </p>
          <div className="gallery-breadcrumb">Home / Gallery</div>
        </div>
      </section>

      <section className="gallery-section">
        <div className="gallery-container">
          <div className="gallery-heading">
            <div>
              <span className="gallery-eyebrow">PHOTO COLLECTION</span>
              <h2>Moments & Memories</h2>
              <p>
                Explore photographs from the association's activities
                and programmes.
              </p>
            </div>

            <span className="gallery-count">
              {filteredImages.length} photos
            </span>
          </div>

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

          <div className="gallery-grid">
            {filteredImages.map((item, index) => (
              <button
                type="button"
                className="gallery-item"
                key={item.id}
                onClick={() => setSelectedImage(item)}
                aria-label={`View ${item.title}`}
              >
                <div className="gallery-image-placeholder">
                  {item.image ? (
                    <img src={item.image} alt={item.title} />
                  ) : (
                    <div className="gallery-placeholder-content">
                      <span>APGTWA</span>
                      <small>{item.category}</small>
                    </div>
                  )}
                </div>

                <div className="gallery-item-info">
                  <span>{item.category}</span>
                  <h3>{item.title}</h3>
                </div>
              </button>
            ))}
          </div>

          <p className="gallery-note">
            These are temporary gallery placeholders. Official photographs
            will be added after they are provided and approved.
          </p>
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

            {selectedImage.image ? (
              <img
                src={selectedImage.image}
                alt={selectedImage.title}
              />
            ) : (
              <div className="gallery-modal-placeholder">
                <span>APGTWA</span>
                <p>Photograph will be added soon.</p>
              </div>
            )}

            <h3>{selectedImage.title}</h3>
            <span>{selectedImage.category}</span>
          </div>
        </div>
      )}
    </main>
  );
}

export default Gallery;
