# AgentForge

A mini n8n for AI workflows. Drag some steps together, hit run, and it'll pause to ask you before doing anything you want a human to sign off on.

**[Try it here](https://agentforge-web-delta.vercel.app)** (invite-only for now, working on a public demo)

## Why

I've always been into automating boring stuff. Tools like n8n had a loyal crowd even before the AI boom, and with LLMs in the mix they only get more interesting. I always wanted to build one, so I did.

Before this I'd mostly built regular MERN websites. Getting a workflow engine running in production was *not* on my bingo card.

## What it can do

- Build workflows on a visual canvas
- Call an LLM, hit an API, branch on a condition, save to the database
- Pass the output of one step into the next
- Pause for approval, then pick up where it left off
- Show each step's status live as it runs
- Start runs by hand or from a webhook

The engine lives in [agentforge-server](https://github.com/Rishav256/agentforge-server). That's also where the story of the bug that ate 6 hours of my life is.

## What's next

I cut a lot to actually finish this as one person: loops, item-by-item execution, fancier if/switch branching, dynamic UI.

The one I really want back is a code node (once I figure out how to sandbox it without regretting it). Also sticky notes and node grouping, because workflows get messy fast.

## Stack

Next.js 16, React 19, TypeScript, Tailwind v4, React Flow, Nhost, graphql-ws. Deployed on Vercel.

## Running it

You'll need Node 20.9+ and the [backend](https://github.com/Rishav256/agentforge-server) running.

```bash
git clone https://github.com/Rishav256/agentforge-web.git
cd agentforge-web
npm install
```

Add a `.env.local`:

```bash
NHOST_SUBDOMAIN=local
NHOST_REGION=local
APP_URL=http://localhost:3000
```

Then `npm run dev` and open http://localhost:3000.
