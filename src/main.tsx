import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { seedIssues, type Issue, type NewIssue, type Status } from './issues/data.ts';
import { IssueList } from './issues/issue-list.tsx';
import { NewIssueForm } from './issues/new-issue.tsx';
import { useRoute, type Route } from './router.ts';
import { Settings, defaultPreferences, type Preferences } from './settings/settings.tsx';
import { Team } from './team/team.tsx';
import './style.css';

const nav: readonly { route: Route; label: string }[] = [
  { route: '/issues', label: 'Issues' },
  { route: '/new', label: 'New issue' },
  { route: '/team', label: 'Team' },
  { route: '/settings', label: 'Settings' },
];

function App() {
  const [route, navigate] = useRoute();
  const [issues, setIssues] = useState<readonly Issue[]>(seedIssues);
  const [notice, setNotice] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);

  const create = (issue: NewIssue) => {
    const key = `TRK-${issues.length + 1}`;
    setIssues((current) => [...current, { ...issue, key, status: 'Open' }]);
    setNotice(`Created ${key}: ${issue.title}`);
    navigate('/issues');
  };

  const changeStatus = (key: string, status: Status) =>
    setIssues((current) => current.map((issue) => (issue.key === key ? { ...issue, status } : issue)));

  return (
    <div className="shell" data-theme={preferences.theme.toLowerCase()}>
      <header className="header">
        <h1>Tracker</h1>
        <nav aria-label="Main">
          {nav.map((item) => (
            <a
              key={item.route}
              href={item.route}
              aria-current={route === item.route ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                setNotice(null);
                navigate(item.route);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <p className="signed-in">Signed in as {preferences.displayName}</p>
      </header>
      <main className="main">
        {route === '/issues' && <IssueList issues={issues} notice={notice} onStatusChange={changeStatus} />}
        {route === '/new' && <NewIssueForm onCreate={create} />}
        {route === '/team' && <Team />}
        {route === '/settings' && <Settings saved={preferences} onSave={setPreferences} />}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
