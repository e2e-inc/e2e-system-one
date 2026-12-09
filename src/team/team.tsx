import { useState, type FormEvent } from 'react';

export const roles = ['Viewer', 'Editor', 'Admin'] as const;
type Role = (typeof roles)[number];

interface Member {
  readonly name: string;
  readonly email: string;
  readonly role: Role;
  readonly invited: boolean;
}

const seedMembers: readonly Member[] = [
  { name: 'Ada Lovelace', email: 'ada@tracker.test', role: 'Admin', invited: false },
  { name: 'Grace Hopper', email: 'grace@tracker.test', role: 'Editor', invited: false },
  { name: 'Linus Torvalds', email: 'linus@tracker.test', role: 'Viewer', invited: false },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Team() {
  const [members, setMembers] = useState<readonly Member[]>(seedMembers);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('Viewer');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const invite = (event: FormEvent) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!emailPattern.test(address)) return setError('Enter a valid email address.');
    if (members.some((member) => member.email === address)) return setError('That person is already on the team.');
    setError(null);
    setMembers((current) => [...current, { name: address, email: address, role, invited: true }]);
    setNotice(`Invited ${address} as ${role}.`);
    setEmail('');
    setRole('Viewer');
  };

  return (
    <section aria-labelledby="team-heading">
      <h2 id="team-heading">Team</h2>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <ul className="member-list" aria-label="Members">
        {members.map((member) => (
          <li key={member.email} className="member" aria-label={member.name}>
            <span className="member-name">{member.name}</span>
            <span className="member-email">{member.email}</span>
            <span className="badge">{member.role}</span>
            {member.invited && <span className="badge invited">Invited</span>}
            <button
              type="button"
              aria-label={`Remove ${member.name}`}
              onClick={() => {
                setMembers((current) => current.filter((item) => item.email !== member.email));
                setNotice(`Removed ${member.name} from the team.`);
              }}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form className="form" aria-label="Invite a member" noValidate onSubmit={invite}>
        <h3>Invite a member</h3>
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Role
          <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
            {roles.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="primary">
          Send invite
        </button>
      </form>
    </section>
  );
}
