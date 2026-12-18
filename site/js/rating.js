// Valid facts, whatever their age: the score stays on the page, and the reviews section says when it was checked.
export function validRating(data) { return freshRating(data, Date.parse(data?.checkedAt)); }

export function freshRating(data, now = Date.now()) {
  if (!data || !Number.isFinite(data.score) || data.score < 0 || data.score > 10 || !Number.isInteger(data.reviewCount) || data.reviewCount < 1 || !Number.isInteger(data.maxAgeDays) || data.maxAgeDays < 1) return false;
  const checked = Date.parse(data.checkedAt);
  return Number.isFinite(checked) && checked <= now && now - checked <= data.maxAgeDays * 86400000;
}
