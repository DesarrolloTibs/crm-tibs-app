export const INACTIVE_USERS_FILTER_VALUE = '__INACTIVE_USERS__';
export const INACTIVE_USERS_FILTER_LABEL = 'Usuarios inactivos';

export interface AssigneeSelectOption {
  value: string;
  label: string;
}

/**
 * Determina si un registro pertenece a un usuario inactivo (excluyendo registros sin asignar).
 */
export function isAssignedToInactiveUser(
  ownerId: string | null | undefined,
  owner?: { id?: string | null; isActive?: boolean | null } | null,
  activeUserIds?: ReadonlySet<string>,
): boolean {
  if (!ownerId) return false;
  if (owner && typeof owner.isActive === 'boolean') {
    return owner.isActive === false;
  }
  return Boolean(activeUserIds && activeUserIds.size > 0 && !activeUserIds.has(ownerId));
}

/**
 * Mantiene visible en `<Select value>` al usuario inactivo originalmente guardado
 * mientras `options` conserva únicamente usuarios activos.
 */
export function resolveAssigneeOption(
  selectedId: string | null | undefined,
  activeOptions: readonly AssigneeSelectOption[],
  fallbackUser?: { id?: string | null; username?: string | null; role?: string | null } | null,
  includeRole = false,
): AssigneeSelectOption | null {
  if (!selectedId) return null;
  const activeMatch = activeOptions.find((opt) => opt.value === selectedId);
  if (activeMatch) return activeMatch;

  const matchesFallback = !fallbackUser?.id || fallbackUser.id === selectedId;
  const rawName = matchesFallback ? fallbackUser?.username?.trim() : undefined;
  const roleSuffix = includeRole && fallbackUser?.role ? ` (${fallbackUser.role})` : '';
  const baseLabel = rawName ? `${rawName}${roleSuffix}` : 'Usuario asignado';
  return { value: selectedId, label: `${baseLabel} (Inactivo)` };
}
