import threading

from django.contrib.auth import get_user_model
from django.db import connection
from django.test import TransactionTestCase, override_settings

from books.models import Book

from . import services
from .models import Reservation

User = get_user_model()
THREAD_TIMEOUT = 60


def run_in_parallel(jobs):
    """Run each callable in its own thread, all released at the same moment.

    Returns one result per job. A raised exception is returned as the result.
    """
    barrier = threading.Barrier(len(jobs))
    results = [None] * len(jobs)

    def worker(index, job):
        try:
            barrier.wait(timeout=THREAD_TIMEOUT)
            results[index] = job()
        except Exception as exc:  # the tests assert on the outcome
            results[index] = exc
        finally:
            connection.close()  # every thread owns its own database connection

    threads = [
        threading.Thread(target=worker, args=(index, job))
        for index, job in enumerate(jobs)
    ]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join(timeout=THREAD_TIMEOUT)
    return results


def make_book(title, copies=1):
    return Book.objects.create(title=title, publication_year=2000, total_copies=copies)


class ConcurrentReservationTests(TransactionTestCase):
    """These need real commits, so they use TransactionTestCase."""

    def test_the_last_copy_goes_to_exactly_one_reader(self):
        book = make_book("Last copy", copies=1)
        readers = [User.objects.create_user(f"reader{i}", password="x") for i in range(8)]

        results = run_in_parallel(
            [lambda reader=reader: services.reserve_book(reader, book.pk) for reader in readers]
        )

        won = [r for r in results if isinstance(r, Reservation)]
        refused = [r for r in results if isinstance(r, services.ReservationError)]
        self.assertEqual(len(won), 1)
        self.assertEqual(len(refused), 7)
        self.assertEqual(Reservation.objects.active().filter(book=book).count(), 1)

    @override_settings(MAX_ACTIVE_RESERVATIONS=3)
    def test_parallel_requests_cannot_exceed_the_per_reader_limit(self):
        reader = User.objects.create_user("greedy", password="x")
        books = [make_book(f"Book {i}") for i in range(8)]

        results = run_in_parallel(
            [lambda book=book: services.reserve_book(reader, book.pk) for book in books]
        )

        self.assertEqual(sum(isinstance(r, Reservation) for r in results), 3)
        self.assertEqual(Reservation.objects.active().filter(user=reader).count(), 3)

    def test_a_double_submit_creates_a_single_reservation(self):
        reader = User.objects.create_user("clicky", password="x")
        book = make_book("Popular", copies=5)

        results = run_in_parallel(
            [lambda: services.reserve_book(reader, book.pk) for _ in range(5)]
        )

        self.assertEqual(sum(isinstance(r, Reservation) for r in results), 1)
        self.assertEqual(Reservation.objects.filter(user=reader, book=book).count(), 1)