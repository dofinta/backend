const RANGE_CONFIG = {
  '7d': { buckets: 7, span: 7 },
  '30d': { buckets: 5, span: 30 },
  '90d': { buckets: 3, span: 90 },
};

const DAY_MS = 24 * 60 * 60 * 1000;

function labelFor(date) {
  return date.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' });
}

export function deriveLocalizationActivity(activity = [], range = '7d', now = Date.now()) {
  const config = RANGE_CONFIG[range] ?? RANGE_CONFIG['7d'];
  const bucketSize = config.span / config.buckets;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const buckets = Array.from({ length: config.buckets }, (_, index) => {
    const start = today.getTime() - (config.buckets - 1 - index) * bucketSize * DAY_MS;
    return {
      start,
      end: start + bucketSize * DAY_MS,
      date: labelFor(new Date(start)),
      created: 0,
      localized: 0,
      delivered: 0,
    };
  });

  activity.forEach((record) => {
    const timestamp = new Date(record.createdAt ?? record.updatedAt).getTime();
    if (!Number.isFinite(timestamp)) return;

    const bucket = buckets.find((item) => timestamp >= item.start && timestamp < item.end);
    if (!bucket) return;

    const module = (record.module ?? '').toLowerCase();
    const action = (record.action ?? '').toLowerCase();

    if (module === 'projects' && action.includes('creat')) {
      bucket.created += 1;
    } else if (module === 'deliveries' && (action.includes('deliver') || action.includes('complet'))) {
      bucket.delivered += 1;
    } else if (['languages', 'subtitles', 'dubbing'].includes(module) || (module === 'reviews' && action.includes('approv'))) {
      bucket.localized += 1;
    }
  });

  return buckets.map(({ date, created, localized, delivered }) => ({ date, created, localized, delivered }));
}
