import importlib.util
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('refresh_rating', ROOT/'scripts/refresh_rating.py')
refresh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refresh)

class RatingRefreshTests(unittest.TestCase):
    def test_a_single_score_and_count_can_update_the_snapshot(self):
        self.assertEqual(refresh.extract_rating('reviewScore":9.0,"reviewCount":106'), (9.0, 106))

    def test_a_challenge_page_or_two_scores_do_not_invent_a_rating(self):
        self.assertIsNone(refresh.extract_rating('<html>aws waf challenge</html>'))
        self.assertIsNone(refresh.extract_rating('reviewScore":9.0 reviewScore":8.9 reviewCount":104'))

    def test_the_booking_page_data_card_is_read(self):
        self.assertEqual(refresh.extract_rating('"ratingValue":9.1,"reviewCount":111'), (9.1, 111))

    def test_a_new_snapshot_reaches_both_live_pages(self):
        for lang in ('he', 'en'):
            page = refresh.PAGES[lang].read_text()
            updated = refresh.update_page(page, lang, 8.8, 140, '2027-03-05T04:20:00Z')
            self.assertIn('"score":8.8,"reviewCount":140,"checkedAt":"2027-03-05T04:20:00Z"', updated)
            self.assertEqual(updated.count('<bdi class="score">8.8</bdi>'), 2)
            self.assertIn('140', re.search(r'<span class="rating-line">([^<]*)</span>', updated).group(1))
            self.assertNotIn('מעולה', re.search(r'<span class="rating-line">([^<]*)</span>', updated).group(1))
            self.assertIn('2027-03-05T04:20:00Z', re.search(r'<div class="big-rating".*?</div>', updated, re.S).group(0))
        he = refresh.update_page(refresh.PAGES['he'].read_text(), 'he', 9.2, 120, '2027-03-05T04:20:00Z')
        self.assertIn('מעולה · 120 חוות דעת ב-Booking.com', he)
        self.assertIn('נבדק ב-5 במרץ 2027', he)
        self.assertEqual(refresh.update_page(refresh.PAGES['he'].read_text(), 'he', 9.1, 111, '2026-12-18T08:00:00Z'), refresh.PAGES['he'].read_text())

if __name__ == '__main__':
    unittest.main()
