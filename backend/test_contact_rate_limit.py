import unittest

from routers import contact


class ContactRateLimitTests(unittest.TestCase):
    def setUp(self):
        contact._contact_attempts.clear()
        contact._next_cleanup = 0.0

    def test_limit_applies_per_ip_and_expires_after_window(self):
        ip = "203.0.113.10"

        for attempt in range(contact.CONTACT_RATE_LIMIT):
            self.assertEqual(
                contact._contact_rate_limit_delay(ip, now=1000 + attempt),
                0,
            )

        self.assertGreater(
            contact._contact_rate_limit_delay(ip, now=1010),
            0,
        )
        self.assertEqual(
            contact._contact_rate_limit_delay(
                ip,
                now=1000 + contact.CONTACT_RATE_WINDOW_SECONDS + 1,
            ),
            0,
        )

    def test_different_ips_have_separate_limits(self):
        ip = "203.0.113.11"

        for attempt in range(contact.CONTACT_RATE_LIMIT):
            contact._contact_rate_limit_delay(ip, now=2000 + attempt)

        self.assertEqual(
            contact._contact_rate_limit_delay("203.0.113.12", now=2005),
            0,
        )


if __name__ == "__main__":
    unittest.main()
