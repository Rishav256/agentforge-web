'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  createTriggerAction,
  deleteTriggerAction,
} from '@/app/orgs/[orgId]/workflows/[workflowId]/actions';
import type { WorkflowTrigger } from '@/lib/graphql/triggers';

interface TriggersPanelProps {
  workflowId: string;
  initialTriggers: WorkflowTrigger[];
}

export function TriggersPanel({
  workflowId,
  initialTriggers,
}: TriggersPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [triggers, setTriggers] = useState(initialTriggers);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justCreated, setJustCreated] = useState<{
    id: string;
    secret: string;
  } | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);
  const router = useRouter();

  const handleCreate = async () => {
    setError(null);
    setIsCreating(true);

    const secret = crypto.randomUUID();
    const result = await createTriggerAction(workflowId, 'webhook', {
      secret,
    });

    if (result.success && result.triggerId) {
      setJustCreated({ id: result.triggerId, secret });
      setTriggers((prev) => [
        {
          id: result.triggerId!,
          type: 'webhook',
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      router.refresh();
    } else {
      setError(result.error ?? 'Failed to create trigger');
    }
    setIsCreating(false);
  };

  const handleDelete = async (triggerId: string) => {
    setError(null);
    const result = await deleteTriggerAction(triggerId);

    if (result.success) {
      setTriggers((prev) => prev.filter((t) => t.id !== triggerId));
      setConfirmingDelete(null);
      router.refresh();
    } else {
      setError(result.error ?? 'Failed to delete trigger');
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="rounded-md border border-border px-3 py-1.5 text-xs text-text-secondary hover:border-teal"
      >
        Triggers
      </button>
    );
  }

  return (
    <div className="absolute right-4 top-28 z-10 flex w-96 flex-col gap-3 rounded-md border border-border bg-surface-elevated p-3 text-xs shadow-lg">
      <div className="flex items-center justify-between">
        <span className="font-mono font-medium text-text-primary">
          TRIGGERS
        </span>
        <button
          onClick={() => setIsOpen(false)}
          className="text-text-muted hover:text-text-primary"
        >
          ✕
        </button>
      </div>

      {error && <span className="text-red">{error}</span>}

      {justCreated && (
        <div className="flex flex-col gap-1 rounded-md border border-teal bg-surface p-2">
          <span className="font-medium text-teal">
            Trigger created — save this URL, the secret won&apos;t be shown
            again:
          </span>
          <code className="break-all text-text-primary">
            {`https://local.functions.local.nhost.run/v1/webhook-trigger?trigger_id=${justCreated.id}&secret=${justCreated.secret}`}
          </code>
          <button
            onClick={() => setJustCreated(null)}
            className="self-start text-text-secondary hover:text-teal"
          >
            Dismiss
          </button>
        </div>
      )}

      <button
        onClick={handleCreate}
        disabled={isCreating}
        className={cn(
          'self-start rounded-md bg-teal px-3 py-1.5 text-xs font-medium text-bg transition-colors hover:bg-teal-bright',
          isCreating && 'opacity-60',
        )}
      >
        {isCreating ? 'Creating…' : '+ New webhook trigger'}
      </button>

      <div className="flex flex-col gap-2">
        {triggers.length === 0 && (
          <p className="text-text-muted">No triggers yet.</p>
        )}
        {triggers.map((trigger) => (
          <div
            key={trigger.id}
            className="flex items-center justify-between rounded-md border border-border p-2"
          >
            <span className="font-mono text-text-secondary">
              {trigger.type.toUpperCase()} — {trigger.id.slice(0, 8)}
            </span>
            {confirmingDelete === trigger.id ? (
              <div className="flex gap-2">
                <button
                  onClick={() => handleDelete(trigger.id)}
                  className="text-red hover:underline"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmingDelete(null)}
                  className="text-text-secondary hover:text-teal"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmingDelete(trigger.id)}
                className="text-red hover:underline"
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
