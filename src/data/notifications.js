export const notifications = [
  { id: 'ntf-001', title: 'Review approved', body: 'Keynote Hero - ES subtitle v3 was approved by Hiroshi Tanaka.', createdAt: '2026-11-17T17:30:00Z', read: false, kind: 'review' },
  { id: 'ntf-002', title: 'Delivery completed', body: 'Keynote Hero - ES final package was delivered to Meridian Group.', createdAt: '2026-11-17T14:20:00Z', read: false, kind: 'delivery' },
  { id: 'ntf-003', title: 'Changes requested', body: 'KO dubbing v1.2 needs a warmer read on the closing line.', createdAt: '2026-11-16T12:30:00Z', read: false, kind: 'review' },
  { id: 'ntf-004', title: 'New assignment', body: 'Sofia Laurent was assigned to Digital Learning Series.', createdAt: '2026-11-17T11:48:00Z', read: true, kind: 'team' },
  { id: 'ntf-005', title: 'Deadline approaching', body: 'Brand Campaign - Summer is due in 10 days.', createdAt: '2026-11-16T08:00:00Z', read: true, kind: 'project' },
  { id: 'ntf-006', title: 'New project created', body: 'Accessibility Initiative - Launch Videos was added to the workspace.', createdAt: '2026-11-19T10:05:00Z', read: false, kind: 'project' },
  { id: 'ntf-007', title: 'Subtitle ready for review', body: 'Town Hall Recap - DE subtitle v1 is awaiting review.', createdAt: '2026-11-20T09:20:00Z', read: false, kind: 'review' },
];

export const chartActivity = {
  '7d': {
    labels: ['Nov 12', 'Nov 13', 'Nov 14', 'Nov 15', 'Nov 16', 'Nov 17', 'Nov 18'],
    created: [0, 1, 0, 0, 1, 0, 1],
    localized: [1, 2, 1, 3, 2, 4, 2],
    delivered: [0, 0, 1, 0, 1, 1, 0],
  },
  '30d': {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5'],
    created: [2, 1, 3, 2, 1],
    localized: [8, 11, 9, 14, 12],
    delivered: [4, 6, 5, 8, 7],
  },
  '90d': {
    labels: ['Sep', 'Oct', 'Nov'],
    created: [6, 5, 4],
    localized: [22, 31, 28],
    delivered: [12, 18, 15],
  },
};
