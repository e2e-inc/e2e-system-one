import { useState } from 'react';
import { filterIssues, statuses, type Issue, type Status } from './data.ts';

interface Props {
  readonly issues: readonly Issue[];
  readonly notice: string | null;
  readonly onStatusChange: (key: string, status: Status) => void;
}

export function IssueList({ issues, notice, onStatusChange }: Props) {
  const [status, setStatus] = useState<Status | 'All'>('All');
  const [query, setQuery] = useState('');
  const shown = filterIssues(issues, status, query);

  return (
    <section aria-labelledby="issues-heading">
      <h2 id="issues-heading">Issues</h2>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <div className="toolbar">
        <label>
          Search issues
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value as Status | 'All')}>
            <option>All</option>
            {statuses.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      {shown.length === 0 ? (
        <p className="empty">No issues match your filters.</p>
      ) : (
        <ul className="issue-list" aria-label="Issue list">
          {shown.map((issue) => (
            <li key={issue.key} className="issue" aria-label={issue.title}>
              <span className="issue-key">{issue.key}</span>
              <span className="issue-title">{issue.title}</span>
              <span className={`badge priority-${issue.priority.toLowerCase()}`}>{issue.priority}</span>
              <span className="issue-assignee">{issue.assignee}</span>
              <select
                aria-label={`Status of ${issue.title}`}
                value={issue.status}
                onChange={(event) => onStatusChange(issue.key, event.target.value as Status)}
              >
                {statuses.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      )}
      <p className="count">
        Showing {shown.length} of {issues.length} issues
      </p>
    </section>
  );
}
