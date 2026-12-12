'use server';

import type { NhostClient } from '@nhost/nhost-js';
import { getFunctionsBaseUrl } from '@/lib/nhost/config';
import { createNhostClient } from '@/lib/nhost/server';
import { triggerWorkflowRun as triggerWorkflowRunQuery } from '@/lib/graphql/actions';
import {
  createStep,
  updateStep,
  deleteStep,
  type StepType,
} from '@/lib/graphql/workflow-steps';
import { createHash, randomUUID } from 'node:crypto';
import { createTrigger, deleteTrigger } from '@/lib/graphql/triggers';

const UPDATE_STEP_POSITION = `
  mutation UpdateStepPosition($stepId: uuid!, $position: jsonb!) {
    update_workflow_steps_by_pk(
      pk_columns: { id: $stepId }
      _set: { position: $position }
    ) {
      id
    }
  }
`;

export async function updateStepPosition(
  stepId: string,
  position: { x: number; y: number },
): Promise<{ success: boolean; error?: string }> {
  try {
    const nhost: NhostClient = await createNhostClient();
    const response = await nhost.graphql.request({
      query: UPDATE_STEP_POSITION,
      variables: { stepId, position },
    });

    if (response.body.errors) {
      return {
        success: false,
        error: response.body.errors[0]?.message ?? 'Update failed',
      };
    }
    return { success: true };
  } catch (err) {
    console.error('[updateStepPosition] Raw error:', err);
    return { success: false, error: 'Failed to save position' };
  }
}

export async function triggerRun(workflowId: string) {
  const nhost = await createNhostClient();
  return triggerWorkflowRunQuery(nhost, workflowId);
}

export async function createStepAction(
  workflowId: string,
  type: StepType,
  config: Record<string, unknown>,
): Promise<{ success: boolean; error?: string }> {
  const nhost = await createNhostClient();
  return createStep(nhost, workflowId, type, config);
}

export async function updateStepAction(
  stepId: string,
  config: Record<string, unknown>,
): Promise<{ success: boolean; error?: string }> {
  const nhost = await createNhostClient();
  return updateStep(nhost, stepId, config);
}

export async function deleteStepAction(
  stepId: string,
): Promise<{ success: boolean; error?: string }> {
  const nhost = await createNhostClient();
  return deleteStep(nhost, stepId);
}

export async function createTriggerAction(
  workflowId: string,
): Promise<
  | { success: true; triggerId: string; webhookUrl: string }
  | { success: false; error: string }
> {
  const nhost = await createNhostClient();
  const secret = randomUUID();
  const secretHash = createHash('sha256').update(secret).digest('hex');
  const result = await createTrigger(nhost, workflowId, 'webhook', {
    secretHash,
  });
  if (!result.success) {
    return { success: false, error: result.error };
  }

  const url = new URL(`${getFunctionsBaseUrl()}/webhook-trigger`);
  url.searchParams.set('trigger_id', result.triggerId);
  url.searchParams.set('secret', secret);

  return { success: true, triggerId: result.triggerId, webhookUrl: url.href };
}

export async function deleteTriggerAction(
  triggerId: string,
): Promise<{ success: boolean; error?: string }> {
  const nhost = await createNhostClient();
  return deleteTrigger(nhost, triggerId);
}
