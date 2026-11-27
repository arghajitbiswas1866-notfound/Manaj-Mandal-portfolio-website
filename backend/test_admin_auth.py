import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

import auth


ADMIN_ID = "f5caca63-1130-4519-8da7-a04029df5321"
OTHER_ID = "00000000-0000-0000-0000-000000000001"
CREDENTIALS = HTTPAuthorizationCredentials(
    scheme="Bearer",
    credentials="test-token",
)


class FakeClient:
    def __init__(self, user_id):
        self.auth = SimpleNamespace(
            get_user=lambda token: SimpleNamespace(
                user=SimpleNamespace(id=user_id)
            )
        )
        self.postgrest = SimpleNamespace(auth=self.forward_auth)
        self.forwarded_token = None

    def forward_auth(self, token):
        self.forwarded_token = token


class AdminAuthorizationTests(unittest.TestCase):
    def test_missing_admin_configuration_fails_closed(self):
        with (
            patch.dict(os.environ, {"ADMIN_USER_ID": ""}),
            patch.object(auth, "create_client") as create_client,
        ):
            with self.assertRaises(HTTPException) as raised:
                auth.get_admin_client(CREDENTIALS)

        self.assertEqual(raised.exception.status_code, 503)
        create_client.assert_not_called()

    def test_invalid_admin_configuration_fails_closed(self):
        with (
            patch.dict(os.environ, {"ADMIN_USER_ID": "not-a-uuid"}),
            patch.object(auth, "create_client") as create_client,
        ):
            with self.assertRaises(HTTPException) as raised:
                auth.get_admin_client(CREDENTIALS)

        self.assertEqual(raised.exception.status_code, 503)
        create_client.assert_not_called()

    def test_different_valid_user_is_forbidden(self):
        client = FakeClient(OTHER_ID)

        with (
            patch.dict(os.environ, {"ADMIN_USER_ID": ADMIN_ID}),
            patch.object(auth, "create_client", return_value=client),
        ):
            with self.assertRaises(HTTPException) as raised:
                auth.get_admin_client(CREDENTIALS)

        self.assertEqual(raised.exception.status_code, 403)

    def test_configured_admin_is_accepted_and_token_is_forwarded(self):
        client = FakeClient(ADMIN_ID)

        with (
            patch.dict(os.environ, {"ADMIN_USER_ID": ADMIN_ID}),
            patch.object(auth, "create_client", return_value=client),
        ):
            self.assertIs(auth.get_admin_client(CREDENTIALS), client)

        self.assertEqual(client.forwarded_token, "test-token")


if __name__ == "__main__":
    unittest.main()
