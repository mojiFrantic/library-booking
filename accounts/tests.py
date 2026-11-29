from django.test import TestCase
from django.urls import reverse
from .models import User
from django.core.management import call_command
from .constants import STAFF_GROUP_NAME
from django.core.cache import cache


class AuthTests(TestCase):
    def test_register_creates_customer_even_if_role_is_posted(self):
        data = {
            "username": "ali",
            "email": "ali@example.com",
            "phone": "",
            "password1": "S3cretPass!xy",
            "password2": "S3cretPass!xy",
            "captcha_0": "x",
            "captcha_1": "passed",
            "role": "admin",  # attempt to escalate privileges
        }
        response = self.client.post(reverse("accounts:register"), data)
        self.assertEqual(response.status_code, 302)
        user = User.objects.get(username="ali")
        self.assertEqual(user.role, User.Role.CUSTOMER)
        self.assertFalse(user.is_staff)

    def test_staff_role_sets_is_staff(self):
        user = User.objects.create_user("sara", password="x", role=User.Role.STAFF)
        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_library_staff)

    def test_profile_requires_login(self):
        response = self.client.get(reverse("accounts:profile"))
        self.assertEqual(response.status_code, 302)

class StaffGroupTests(TestCase):
    def setUp(self):
        call_command("setup_roles")

    def test_staff_user_joins_group_and_gets_book_permissions(self):
        user = User.objects.create_user("sara", password="x", role=User.Role.STAFF)
        self.assertTrue(user.groups.filter(name=STAFF_GROUP_NAME).exists())
        self.assertTrue(user.has_perm("books.add_book"))
        self.assertTrue(user.has_perm("books.change_book"))
        self.assertFalse(user.has_perm("books.delete_book"))

    def test_customer_is_not_in_staff_group(self):
        user = User.objects.create_user("omid", password="x")
        self.assertFalse(user.groups.filter(name=STAFF_GROUP_NAME).exists())
        self.assertFalse(user.has_perm("books.add_book"))

class ProfilePageTests(TestCase):
    def test_profile_page_renders_for_logged_in_user(self):
        user = User.objects.create_user("ali", password="pass12345")
        self.client.force_login(user)
        response = self.client.get(reverse("accounts:profile"))
        self.assertContains(response, "Recent activity")

class LoginTests(TestCase):
    password = "S3cretPass!xy"

    def setUp(self):
        cache.clear()  # the login view is rate limited per IP
        self.user = User.objects.create_user(
            "ali", email="ali@example.com", password=self.password
        )
        self.url = reverse("accounts:login")

    def login(self, identifier, password=None):
        return self.client.post(
            self.url,
            {
                "username": identifier,
                "password": password or self.password,
                "captcha_0": "x",
                "captcha_1": "passed",
            },
        )

    def assertLoggedIn(self):
        self.assertIn("_auth_user_id", self.client.session)

    def assertNotLoggedIn(self):
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_login_with_username(self):
        self.assertEqual(self.login("ali").status_code, 302)
        self.assertLoggedIn()

    def test_login_with_email(self):
        self.assertEqual(self.login("ali@example.com").status_code, 302)
        self.assertLoggedIn()

    def test_email_login_ignores_letter_case(self):
        self.login("ALI@Example.COM")
        self.assertLoggedIn()

    def test_wrong_password_is_rejected_with_a_generic_message(self):
        response = self.login("ali@example.com", password="wrong-password")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "correct username")
        self.assertNotLoggedIn()

    def test_unknown_email_is_rejected(self):
        self.login("nobody@example.com")
        self.assertNotLoggedIn()

    def test_shared_email_is_ambiguous_but_usernames_still_work(self):
        User.objects.create_user("sara", email="ali@example.com", password=self.password)
        self.login("ali@example.com")
        self.assertNotLoggedIn()
        self.login("sara")
        self.assertLoggedIn()

    def test_inactive_user_cannot_log_in(self):
        self.user.is_active = False
        self.user.save()
        self.login("ali@example.com")
        self.assertNotLoggedIn()

    def test_login_page_labels_and_scripts(self):
        response = self.client.get(self.url)
        self.assertContains(response, "Username or email")
        self.assertContains(response, "form-helpers.js")
        self.assertContains(response, 'data-captcha-refresh-url="/captcha/refresh/"')


class CaptchaRefreshEndpointTests(TestCase):
    def test_ajax_request_returns_a_new_key_and_image(self):
        response = self.client.get(
            "/captcha/refresh/", HTTP_X_REQUESTED_WITH="XMLHttpRequest"
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("key", data)
        self.assertIn("image_url", data)

    def test_plain_request_is_refused(self):
        self.assertEqual(self.client.get("/captcha/refresh/").status_code, 404) 