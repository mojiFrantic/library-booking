from datetime import timedelta
from io import StringIO

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone

from books.models import Book

from . import services
from .models import Reservation

User = get_user_model()


class ExpireReservationsCommandTests(TestCase):
    def test_command_expires_timed_out_pickups_and_reports_counts(self):
        user = User.objects.create_user("ali", password="x")
        book = Book.objects.create(title="Book", publication_year=2000, total_copies=1)
        reservation = services.reserve_book(user, book.pk)
        Reservation.objects.filter(pk=reservation.pk).update(
            pickup_deadline=timezone.now() - timedelta(minutes=1)
        )

        out = StringIO()
        call_command("expire_reservations", stdout=out)

        reservation.refresh_from_db()
        self.assertEqual(reservation.status, Reservation.Status.EXPIRED)
        self.assertIn("Expired 1 pickup(s)", out.getvalue())

    def test_command_is_safe_when_nothing_is_due(self):
        out = StringIO()
        call_command("expire_reservations", stdout=out)
        self.assertIn("Expired 0 pickup(s)", out.getvalue())