import { supabase } from '../lib/supabaseClient';
import { safeCacheWrite, safeCacheRead, getOfflineStacks, removeOfflineStack } from '../lib/db';

const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};

async function listSavedItems(stackIds) {
  if (!stackIds.length) return [];
  const items = [];
  const size = 500;
  for (let offset = 0; ; offset += size) {
    let query = supabase
      .from('saved_items')
      .select('*')
      .order('created_at', { ascending: false })
      .order('id')
      .range(offset, offset + size - 1);
    query =
      stackIds.length === 1 ? query.eq('stack_id', stackIds[0]) : query.in('stack_id', stackIds);
    const page = unwrap(await query);
    items.push(...page);
    if (page.length < size) break;
  }
  return items;
}

export async function fetchStacks(userId, online = navigator.onLine) {
  if (!online) return (await getOfflineStacks(userId)).map((row) => row.stack);
  try {
    const stacks = unwrap(
      await supabase
        .from('stacks')
        .select('*, stack_members(user_id, role)')
        .order('updated_at', { ascending: false }),
    );
    const ids = stacks.map((stack) => stack.id);
    const previous = await getOfflineStacks(userId);
    await Promise.all(
      previous
        .filter((row) => !ids.includes(row.stackId))
        .map((row) => removeOfflineStack(userId, row.stackId)),
    );
    const items = await listSavedItems(ids);
    await Promise.all(
      stacks.map(async (stack) => {
        const id = `${userId}:${stack.id}`;
        const detail = { stack, items: items.filter((item) => item.stack_id === stack.id) };
        await safeCacheWrite('offlineStacks', {
          id,
          stackId: stack.id,
          userId,
          stack,
          detail,
          syncedAt: Date.now(),
        });
      }),
    );
    return stacks;
  } catch (error) {
    const cached = await getOfflineStacks(userId);
    if (cached.length && !['PGRST116', '42501'].includes(error.code))
      return cached.map((row) => row.stack);
    throw error;
  }
}

export async function fetchStackDetail(stackId, userId, online = navigator.onLine) {
  const cacheId = `${userId}:${stackId}`;
  if (!online) return (await safeCacheRead('offlineStacks', cacheId))?.detail || null;
  try {
    const stack = unwrap(
      await supabase
        .from('stacks')
        .select('*, stack_members(user_id,role)')
        .eq('id', stackId)
        .single(),
    );
    const items = await listSavedItems([stackId]);
    const detail = { stack, items };
    await safeCacheWrite('offlineStacks', {
      id: cacheId,
      stackId,
      userId,
      stack,
      detail,
      syncedAt: Date.now(),
    });
    return detail;
  } catch (error) {
    const cached = await safeCacheRead('offlineStacks', cacheId);
    if (['PGRST116', '42501'].includes(error.code) || [401, 403].includes(error.status)) {
      await removeOfflineStack(userId, stackId);
      throw error;
    }
    if (cached?.detail) return cached.detail;
    throw error;
  }
}

export async function createStack(name, description = '') {
  return unwrap(
    await supabase
      .from('stacks')
      .insert({ name: name.trim(), description: description.trim() })
      .select()
      .single(),
  );
}

export async function updateStack(id, updates) {
  return unwrap(await supabase.from('stacks').update(updates).eq('id', id).select().single());
}

export async function deleteStack(id, userId) {
  unwrap(await supabase.from('stacks').delete().eq('id', id));
  await removeOfflineStack(userId, id);
}

export async function saveToStack(stackId, itemType, payload, userId) {
  const itemKey = itemType === 'repo' ? payload.full_name : payload.url;
  unwrap(
    await supabase.from('saved_items').upsert(
      {
        stack_id: stackId,
        item_type: itemType,
        item_key: itemKey,
        payload,
        added_by: userId,
      },
      { onConflict: 'stack_id,item_type,item_key', ignoreDuplicates: true },
    ),
  );
  await fetchStackDetail(stackId, userId);
}

export async function removeSavedItem(id, stackId, userId) {
  unwrap(await supabase.from('saved_items').delete().eq('id', id));
  await fetchStackDetail(stackId, userId);
}

export async function shareStack(stackId, email, role) {
  unwrap(
    await supabase.rpc('share_stack', { p_stack_id: stackId, p_email: email.trim(), p_role: role }),
  );
}

export async function loadStackMembers(stackId) {
  return unwrap(await supabase.rpc('list_stack_members', { p_stack_id: stackId }));
}

export async function removeStackMember(stackId, userId) {
  unwrap(await supabase.rpc('remove_stack_member', { p_stack_id: stackId, p_user_id: userId }));
}
