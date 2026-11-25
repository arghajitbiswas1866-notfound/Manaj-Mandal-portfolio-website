
import os
import smtplib
import ssl

from dotenv import load_dotenv
from email.message import EmailMessage

load_dotenv()


def send_enquiry_notification(enquiry: dict) -> bool:

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    recipient_email = os.getenv("CONTACT_RECIPIENT_EMAIL")
    sender_email = os.getenv("SMTP_FROM_EMAIL") or smtp_username

    required_settings = [
        smtp_host,
        smtp_username,
        smtp_password,
        recipient_email,
        sender_email,
    ]

    if not all(required_settings):
        print("Contact email notification skipped: SMTP is not configured.")
        return False

    try:
        message = EmailMessage()

        message["Subject"] = (
            f"New Website Enquiry: {enquiry.get('subject', 'Contact Enquiry')}"
        )
        message["From"] = sender_email
        message["To"] = recipient_email
        message["Reply-To"] = enquiry["email"]

        message.set_content(
            f"""
A new enquiry has been submitted through the Manaj Mandal website.

Visitor Name: {enquiry['name']}
Visitor Email: {enquiry['email']}
Subject: {enquiry['subject']}

Message:
{enquiry['message']}
"""
        )

        context = ssl.create_default_context()

        if smtp_port == 465:
            with smtplib.SMTP_SSL(
                smtp_host,
                smtp_port,
                context=context,
                timeout=30
            ) as server:
                server.ehlo()
                server.login(smtp_username, smtp_password)
                server.send_message(message)

        else:
            with smtplib.SMTP(
                smtp_host,
                smtp_port,
                timeout=30
            ) as server:
                server.ehlo()
                server.starttls(context=context)
                server.ehlo()
                server.login(smtp_username, smtp_password)
                server.send_message(message)

        print("Contact enquiry email notification sent successfully.")
        return True

    except Exception as error:
        print(f"Contact enquiry email notification failed: {error}")
        return False
