import type { NhostClient } from '@nhost/nhost-js';

export type TriggerType = 'manual' | 'webhook' | 'scheduled' | 'event';

export interface WorkflowTrigger {
  id: string;
  type: TriggerType;
  createdAt: string;
}

const GET_WORKFLOW_TRIGGERS = `
  query GetWorkflowTriggers($workflowId: uuid!) {
    workflow_triggers(
      where: { workflow_id: { _eq: $workflowId } }
      order_by: { created_at: desc }
    ) {
      id
      type
      created_at
    }
  }
`;

interface GetWorkflowTriggersResponse {
  workflow_triggers: Array<{
    id: string;
    type: TriggerType;
    created_at: string;
  }>;
}

export async function getWorkflowTriggers(
  nhost: NhostClient,
  workflowId: string,
): Promise<WorkflowTrigger[]> {
  const response = await nhost.graphql.request<GetWorkflowTriggersResponse>({
    query: GET_WORKFLOW_TRIGGERS,
    variables: { workflowId },
  });

  if (response.body.errors) {
    throw new Error(
      response.body.errors[0]?.message ?? 'Failed to fetch triggers',
    );
  }

  return (response.body.data?.workflow_triggers ?? []).map((t) => ({
    id: t.id,
    type: t.type,
    createdAt: t.created_at,
  }));
}

const CREATE_TRIGGER = `
  mutation CreateTrigger($workflowId: uuid!, $type: trigger_type!, $config: jsonb!) {
    insert_workflow_triggers_one(object: {
      workflow_id: $workflowId, type: $type, config: $config
    }) { id }
  }
`;

interface CreateTriggerResponse {
  insert_workflow_triggers_one: { id: string } | null;
}

export async function createTrigger(
  nhost: NhostClient,
  workflowId: string,
  type: TriggerType,
  config: Record<string, unknown>,
): Promise<
  { success: true; triggerId: string } | { success: false; error: string }
> {
  try {
    const response = await nhost.graphql.request<CreateTriggerResponse>({
      query: CREATE_TRIGGER,
      variables: { workflowId, type, config },
    });

    if (response.body.errors) {
      return {
        success: false,
        error: response.body.errors[0]?.message ?? 'Failed to create trigger',
      };
    }

    if (!response.body.data?.insert_workflow_triggers_one) {
      return { success: false, error: 'No trigger returned after creation' };
    }

    return {
      success: true,
      triggerId: response.body.data.insert_workflow_triggers_one.id,
    };
  } catch (err) {
    console.error('[createTrigger] Raw error:', err);
    return { success: false, error: 'Failed to create trigger' };
  }
}

const DELETE_TRIGGER = `
  mutation DeleteTrigger($id: uuid!) {
    delete_workflow_triggers_by_pk(id: $id) { id }
  }
`;

interface DeleteTriggerResponse {
  delete_workflow_triggers_by_pk: { id: string } | null;
}

export async function deleteTrigger(
  nhost: NhostClient,
  triggerId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const response = await nhost.graphql.request<DeleteTriggerResponse>({
      query: DELETE_TRIGGER,
      variables: { id: triggerId },
    });

    if (response.body.errors) {
      return {
        success: false,
        error: response.body.errors[0]?.message ?? 'Failed to delete trigger',
      };
    }

    if (!response.body.data?.delete_workflow_triggers_by_pk) {
      return { success: false, error: 'Trigger not found or already deleted' };
    }

    return { success: true };
  } catch (err) {
    console.error('[deleteTrigger] Raw error:', err);
    return { success: false, error: 'Failed to delete trigger' };
  }
}
