import Link from 'next/link';

const STEP_TYPES = [
  {
    name: 'LLM_CALL',
    color: 'text-violet',
    desc: 'Prompt a model and pass its answer on',
  },
  { name: 'HTTP_REQUEST', color: 'text-teal', desc: 'Call a public API' },
  {
    name: 'APPROVAL_GATE',
    color: 'text-amber',
    desc: 'Pause until a human approves',
  },
  {
    name: 'CONDITIONAL_BRANCH',
    color: 'text-teal',
    desc: 'Skip ahead based on a result',
  },
  {
    name: 'DB_WRITE',
    color: 'text-teal',
    desc: 'Save a result to the database',
  },
  {
    name: 'NOTIFY',
    color: 'text-teal',
    desc: 'Post a message to a webhook URL',
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-bg p-6 sm:p-10">
      <div className="flex w-full max-w-2xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <span className="font-mono text-xs text-teal">AGENTFORGE</span>
          <h1 className="text-3xl font-semibold text-text-primary">
            Build AI workflows with a human in the loop
          </h1>
          <p className="text-sm text-text-secondary">
            Chain LLM calls, HTTP requests and database writes into a workflow,
            pause it for human approval, and watch every step run live.
          </p>
        </header>

        <section className="rounded-md border border-border bg-surface p-4">
          <ul className="flex flex-col gap-2 font-mono text-xs">
            {STEP_TYPES.map((s) => (
              <li key={s.name} className="flex gap-3">
                <span className={`w-44 shrink-0 ${s.color}`}>{s.name}</span>
                <span className="text-text-secondary">{s.desc}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/signin"
            className="rounded-md bg-teal px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-teal-bright"
          >
            Sign in
          </Link>
          <span className="text-xs text-text-muted">
            Invite-only demo. Use the demo account details you were given.
          </span>
        </div>
      </div>
    </div>
  );
}
