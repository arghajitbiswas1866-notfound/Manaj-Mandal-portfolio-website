
def build_distribution_plan(detected_type, attachments=None):
    """
    Build the website distribution plan for a classified
    Facebook post.

    Rules:
    - Event -> Events + related News
    - News -> News
    - Every image -> Gallery
    - Every genuine document -> Resources
    - Uncertain posts are not distributed automatically.
    """

    attachments = attachments or []

    post_destinations = []
    attachment_destinations = []

    # 1. Route the main post.

    if detected_type == "event":
        post_destinations = [
            {
                "destination_type": "events",
                "relationship": None,
            },
            {
                "destination_type": "news",
                "relationship": "event_announcement",
            },
        ]

    elif detected_type == "news":
        post_destinations = [
            {
                "destination_type": "news",
                "relationship": None,
            }
        ]

    elif detected_type in ("photo", "document", "unknown"):
        post_destinations = []

    # 2. Route every attachment independently.

    for index, attachment in enumerate(attachments):
        attachment_type = attachment.get("attachment_type")
        destination_type = attachment.get("destination_type")

        if attachment_type == "image":
            destination_type = "gallery"

        elif attachment_type == "document":
            destination_type = "resources"

        else:
            destination_type = "ignore"

        if destination_type in ("gallery", "resources"):
            attachment_destinations.append({
                "attachment_index": index,
                "attachment_type": attachment_type,
                "destination_type": destination_type,
            })

    return {
        "post_destinations": post_destinations,
        "attachment_destinations": attachment_destinations,
    }
