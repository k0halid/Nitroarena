import { supabase } from './supabase/client';

export async function logChange(
  table: string,
  rowId: string | null,
  action: 'insert' | 'update' | 'delete',
  before: any,
  after: any
) {
  const { data: auth } = await supabase.auth.getUser();
  await supabase.from('change_log').insert({
    table_name: table,
    row_id: rowId,
    action,
    before,
    after,
    admin_id: auth.user?.id ?? null,
  });
}

/** Reverts the most recent change made by the current admin (client-side undo). */
export async function undoLastChange() {
  const { data: last } = await supabase
    .from('change_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!last) return { ok: false, message: 'لا توجد تغييرات لتراجع' };

  if (last.action === 'insert') {
    await supabase.from(last.table_name).delete().eq('id', last.row_id);
  } else if (last.action === 'update' && last.before) {
    await supabase.from(last.table_name).update(last.before).eq('id', last.row_id);
  } else if (last.action === 'delete' && last.before) {
    await supabase.from(last.table_name).insert(last.before);
  }

  await supabase.from('change_log').delete().eq('id', last.id);
  return { ok: true, message: 'تم التراجع عن آخر تغيير' };
}
