import { useState, type FormEvent } from 'react';

const themes = ['Light', 'Dark', 'System'] as const;
type Theme = (typeof themes)[number];

const digests = ['Daily', 'Weekly', 'Never'] as const;
type Digest = (typeof digests)[number];

export interface Preferences {
  readonly displayName: string;
  readonly theme: Theme;
  readonly emailNotifications: boolean;
  readonly digest: Digest;
}

export const defaultPreferences: Preferences = {
  displayName: 'Ada Lovelace',
  theme: 'Light',
  emailNotifications: true,
  digest: 'Daily',
};

interface Props {
  readonly saved: Preferences;
  readonly onSave: (preferences: Preferences) => void;
}

export function Settings({ saved, onSave }: Props) {
  const [draft, setDraft] = useState<Preferences>(saved);
  const [status, setStatus] = useState<string | null>(null);
  const update = (patch: Partial<Preferences>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setStatus(null);
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (draft.displayName.trim() === '') return setStatus('Display name is required.');
    onSave({ ...draft, displayName: draft.displayName.trim() });
    setStatus('Settings saved.');
  };

  return (
    <section aria-labelledby="settings-heading">
      <h2 id="settings-heading">Settings</h2>
      <form className="form" aria-label="Preferences" noValidate onSubmit={save}>
        <label>
          Display name
          <input value={draft.displayName} onChange={(event) => update({ displayName: event.target.value })} />
        </label>
        <fieldset>
          <legend>Theme</legend>
          {themes.map((theme) => (
            <label key={theme} className="inline">
              <input type="radio" name="theme" checked={draft.theme === theme} onChange={() => update({ theme })} />
              {theme}
            </label>
          ))}
        </fieldset>
        <label className="inline">
          <input
            type="checkbox"
            role="switch"
            checked={draft.emailNotifications}
            onChange={(event) => update({ emailNotifications: event.target.checked })}
          />
          Email notifications
        </label>
        <label>
          Digest frequency
          <select
            value={draft.digest}
            disabled={!draft.emailNotifications}
            onChange={(event) => update({ digest: event.target.value as Digest })}
          >
            {digests.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        {status && (
          <p className="notice" role="status">
            {status}
          </p>
        )}
        <button type="submit" className="primary">
          Save settings
        </button>
      </form>
      <h3>Saved preferences</h3>
      <dl className="summary" aria-label="Saved preferences">
        <dt>Display name</dt>
        <dd data-testid="saved-display-name">{saved.displayName}</dd>
        <dt>Theme</dt>
        <dd>{saved.theme}</dd>
        <dt>Email notifications</dt>
        <dd>{saved.emailNotifications ? 'On' : 'Off'}</dd>
        <dt>Digest</dt>
        <dd>{saved.emailNotifications ? saved.digest : 'Off'}</dd>
      </dl>
    </section>
  );
}
