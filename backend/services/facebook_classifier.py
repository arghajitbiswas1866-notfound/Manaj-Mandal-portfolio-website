
import re


EVENT_KEYWORDS = [
    "event",
    "meeting",
    "agm",
    "annual general meeting",
    "conference",
    "seminar",
    "workshop",
    "celebration",
    "ceremony",
    "inauguration",
    "program",
    "programme",
    "gathering",
    "registration",
    "venue",
    "schedule",
    "invitation",
]

NEWS_KEYWORDS = [
    "announcement",
    "notice",
    "important update",
    "press release",
    "information",
    "association update",
    "official update",
    "congratulations",
    "condolence",
    "circular",
]

DOCUMENT_EXTENSIONS = (
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".ppt",
    ".pptx",
)


def classify_attachment(attachment):
    """
    Classify an attachment independently of its parent post.
    Every image goes to Gallery.
    Genuine documents go to Resources.
    """

    mime_type = (
        attachment.get("mime_type") or ""
    ).lower()

    file_name = (
        attachment.get("file_name") or ""
    ).lower()

    attachment_type = (
        attachment.get("type") or ""
    ).lower()

    is_image = (
        mime_type.startswith("image/")
        or attachment_type == "image"
    )

    if is_image:
        return {
            "attachment_type": "image",
            "destination_type": "gallery",
        }

    is_document = (
        mime_type in [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        ]
        or file_name.endswith(DOCUMENT_EXTENSIONS)
    )

    if is_document:
        return {
            "attachment_type": "document",
            "destination_type": "resources",
        }

    return {
        "attachment_type": "other",
        "destination_type": "ignore",
    }


def classify_post(message="", attachments=None):
    """
    Identify the primary content type of a Facebook post.

    Event and news photos are handled separately as Gallery
    attachments. Documents are routed independently to Resources.
    """

    attachments = attachments or []

    text = re.sub(
        r"\s+",
        " ",
        (message or "").lower()
    ).strip()

    event_matches = [
        keyword for keyword in EVENT_KEYWORDS
        if keyword in text
    ]

    news_matches = [
        keyword for keyword in NEWS_KEYWORDS
        if keyword in text
    ]

    if event_matches and len(event_matches) >= len(news_matches):
        detected_type = "event"
        confidence = min(
            95.0,
            65.0 + len(event_matches) * 8.0
        )

    elif news_matches:
        detected_type = "news"
        confidence = min(
            90.0,
            60.0 + len(news_matches) * 8.0
        )

    elif text and not event_matches and not news_matches:
        detected_type = "unknown"
        confidence = 0.0

    else:
        detected_type = "unknown"
        confidence = 0.0

    classified_attachments = [
        classify_attachment(item)
        for item in attachments
    ]

    has_image = any(
        item["attachment_type"] == "image"
        for item in classified_attachments
    )

    has_document = any(
        item["attachment_type"] == "document"
        for item in classified_attachments
    )

    # A standalone image post belongs to Gallery.
    # Its images are also individually routed to Gallery.
    if (
        detected_type == "unknown"
        and not text
        and has_image
    ):
        detected_type = "photo"
        confidence = 85.0

    # Require administrator review when classification
    # is uncertain or the post has no identifiable content.
    review_required = (
        detected_type == "unknown"
        or confidence < 75.0
    )

    return {
        "detected_type": detected_type,
        "classification_confidence": confidence,
        "review_required": review_required,
        "has_image": has_image,
        "has_document": has_document,
        "attachments": classified_attachments,
    }
