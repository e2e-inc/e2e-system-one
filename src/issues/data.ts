export const statuses = ['Open', 'In progress', 'Done'] as const;
export type Status = (typeof statuses)[number];

export const priorities = ['Low', 'Medium', 'High', 'Urgent'] as const;
export type Priority = (typeof priorities)[number];

export const assignees = ['Unassigned', 'Ada Lovelace', 'Grace Hopper', 'Linus Torvalds'] as const;
export type Assignee = (typeof assignees)[number];

export const labels = ['Bug', 'Feature', 'Docs'] as const;
export type Label = (typeof labels)[number];

export interface Issue {
  readonly key: string;
  readonly title: string;
  readonly description: string;
  readonly status: Status;
  readonly priority: Priority;
  readonly assignee: Assignee;
  readonly labels: readonly Label[];
}

export type NewIssue = Omit<Issue, 'key' | 'status'>;

export const seedIssues: readonly Issue[] = [
  {
    key: 'TRK-1',
    title: 'Login page times out on slow networks',
    description: '',
    status: 'Open',
    priority: 'High',
    assignee: 'Ada Lovelace',
    labels: ['Bug'],
  },
  {
    key: 'TRK-2',
    title: 'Add CSV export to reports',
    description: '',
    status: 'In progress',
    priority: 'Medium',
    assignee: 'Grace Hopper',
    labels: ['Feature'],
  },
  {
    key: 'TRK-3',
    title: 'Fix typo in onboarding email',
    description: '',
    status: 'Done',
    priority: 'Low',
    assignee: 'Linus Torvalds',
    labels: ['Docs'],
  },
  {
    key: 'TRK-4',
    title: 'Login button misaligned on mobile',
    description: '',
    status: 'In progress',
    priority: 'Low',
    assignee: 'Grace Hopper',
    labels: ['Bug'],
  },
  {
    key: 'TRK-5',
    title: 'Rate-limit the public API',
    description: '',
    status: 'Open',
    priority: 'Urgent',
    assignee: 'Unassigned',
    labels: ['Feature'],
  },
  {
    key: 'TRK-6',
    title: 'Document the webhook retries',
    description: '',
    status: 'Open',
    priority: 'Medium',
    assignee: 'Ada Lovelace',
    labels: ['Docs'],
  },
];

/** The issues whose status matches (or every status for `All`) and whose title contains the query. */
export function filterIssues(issues: readonly Issue[], status: Status | 'All', query: string): Issue[] {
  const needle = query.trim().toLowerCase();
  return issues.filter(
    (issue) => (status === 'All' || issue.status === status) && issue.title.toLowerCase().includes(needle),
  );
}

/** Why a new issue can't be created, by field, or an empty object when it can. */
export function validateIssue(issue: NewIssue): Partial<Record<'title', string>> {
  if (issue.title.trim().length < 5) return { title: 'Title must be at least 5 characters.' };
  return {};
}
