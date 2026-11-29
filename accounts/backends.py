from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend


class EmailOrUsernameBackend(ModelBackend):
    """Authenticate with a username or an email address, plus the password."""

    def authenticate(self, request, username=None, password=None, **kwargs):
        User = get_user_model()
        if username is None:
            username = kwargs.get(User.USERNAME_FIELD)
        if not username or password is None:
            return None

        user = self._find_user(username.strip())
        if user is None:
            # Hash the password anyway, so the response time does not reveal
            # whether the account exists (the same trick Django's backend uses).
            User().set_password(password)
            return None
        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None

    @staticmethod
    def _find_user(identifier):
        User = get_user_model()
        # A username always wins
        user = User.objects.filter(**{User.USERNAME_FIELD: identifier}).first()
        if user is not None:
            return user
        # Otherwise try the email, but only if exactly one account has it.
        # (Emails are not unique in the database, and an ambiguous match
        # must never log someone into the wrong account.)
        if "@" in identifier:
            matches = list(User.objects.filter(email__iexact=identifier)[:2])
            if len(matches) == 1:
                return matches[0]
        return None