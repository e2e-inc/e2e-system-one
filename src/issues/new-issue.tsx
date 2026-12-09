import { useState, type FormEvent } from 'react';
import {
  assignees,
  labels,
  priorities,
  validateIssue,
  type Assignee,
  type Label,
  type NewIssue,
  type Priority,
} from './data.ts';

interface Props {
  readonly onCreate: (issue: NewIssue) => void;
}

export function NewIssueForm({ onCreate }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [assignee, setAssignee] = useState<Assignee>('Unassigned');
  const [checked, setChecked] = useState<readonly Label[]>([]);
  const [errors, setErrors] = useState<Partial<Record<'title', string>>>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const issue: NewIssue = { title: title.trim(), description, priority, assignee, labels: checked };
    const found = validateIssue(issue);
    setErrors(found);
    if (Object.keys(found).length === 0) onCreate(issue);
  };

  const toggle = (label: Label) =>
    setChecked((current) => (current.includes(label) ? current.filter((item) => item !== label) : [...current, label]));

  return (
    <section aria-labelledby="new-issue-heading">
      <h2 id="new-issue-heading">New issue</h2>
      <form className="form" aria-label="New issue" noValidate onSubmit={submit}>
        <label>
          Title
          <input
            value={title}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'title-error' : undefined}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        {errors.title && (
          <p id="title-error" className="error" role="alert">
            {errors.title}
          </p>
        )}
        <label>
          Description
          <textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <label>
          Priority
          <select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
            {priorities.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          Assignee
          <select value={assignee} onChange={(event) => setAssignee(event.target.value as Assignee)}>
            {assignees.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Labels</legend>
          {labels.map((label) => (
            <label key={label} className="inline">
              <input type="checkbox" checked={checked.includes(label)} onChange={() => toggle(label)} />
              {label}
            </label>
          ))}
        </fieldset>
        <button type="submit" className="primary">
          Create issue
        </button>
      </form>
    </section>
  );
}
