import axiosInstance from '@core/axios/axiosInstance';
import { USERS } from '@/global/endpoints';
import type { User } from '@core/models/User';
import { configStore } from '@/store/useConfigStore';

let usersCache: Record<string, { data: User[]; timestamp: number }> = {};
const pendingUsersPromises: Record<string, { token: symbol; promise: Promise<User[]> }> = {};
let usersCacheEpoch = 0;

export const clearUsersCache = () => {
  usersCache = {};
  usersCacheEpoch++;
};

async function fetchCachedUserList(
  scope: 'all' | 'active',
  url: string,
  forceRefresh = false,
): Promise<User[]> {
  const selectedTenant = configStore.getSelectedTenant();
  const currentSchema = selectedTenant?.schema_name || 'public';
  const cacheKey = `${scope}:${currentSchema}`;
  const now = Date.now();

  if (!forceRefresh && usersCache[cacheKey] && now - usersCache[cacheKey].timestamp < 3000) {
    return usersCache[cacheKey].data;
  }

  if (!forceRefresh && cacheKey in pendingUsersPromises) {
    return pendingUsersPromises[cacheKey].promise;
  }

  const requestEpoch = usersCacheEpoch;
  const token = Symbol();
  const promise = (async () => {
    try {
      const response = await axiosInstance.get(url);
      const data = (Array.isArray(response.data) ? response.data : (response.data as any)?.data || []) as User[];
      // Avoid writing stale results if cache was cleared or tenant changed while in flight
      if (requestEpoch === usersCacheEpoch && (configStore.getSelectedTenant()?.schema_name || 'public') === currentSchema) {
        usersCache[cacheKey] = { data, timestamp: Date.now() };
      }
      return data;
    } finally {
      if (pendingUsersPromises[cacheKey]?.token === token) {
        delete pendingUsersPromises[cacheKey];
      }
    }
  })();

  pendingUsersPromises[cacheKey] = { token, promise };
  return promise;
}

export async function getUsers(forceRefresh = false): Promise<User[]> {
  return fetchCachedUserList('all', USERS.USERS, forceRefresh);
}

function sanitizeUserPayload(user: Partial<User>, isUpdate = false): Record<string, any> {
  const payload: Record<string, any> = {};
  if (user.username !== undefined) payload.username = user.username.trim();
  if (user.email !== undefined) payload.email = user.email.trim();
  if (user.role !== undefined) payload.role = user.role;
  if (user.isActive !== undefined) payload.isActive = Boolean(user.isActive);
  if (user.profileImageUrl !== undefined) {
    payload.profileImageUrl = typeof user.profileImageUrl === 'string'
      ? user.profileImageUrl.trim() || null
      : user.profileImageUrl;
  }
  if (user.password !== undefined) {
    if (!isUpdate || user.password !== '') {
      payload.password = user.password;
    }
  }
  return payload;
}

export async function createUser(user: Omit<User, 'id'>): Promise<User> {
    const response = await axiosInstance.post(USERS.USERS, sanitizeUserPayload(user, false));
    clearUsersCache();
    return response.data;
}

export async function updateUser(id: string, user: Partial<User>): Promise<User> {
    const response = await axiosInstance.patch(`${USERS.USERS}/${id}`, sanitizeUserPayload(user, true));
    clearUsersCache();
    return response.data;
}

export async function deleteUser(id: string): Promise<void> {
    await axiosInstance.delete(`${USERS.USERS}/${id}`);
    clearUsersCache();
}

export const getActiveUsers = async (forceRefresh = false): Promise<User[]> => {
  return fetchCachedUserList('active', `${USERS.USERS}/active`, forceRefresh);
};

export const updateUserStatus = async (id: string, isActive: boolean): Promise<void> => {
  await axiosInstance.patch(`${USERS.USERS}/${id}/status`, { isActive });
  clearUsersCache();
};
export {
  INACTIVE_USERS_FILTER_VALUE,
  INACTIVE_USERS_FILTER_LABEL,
  type AssigneeSelectOption,
  isAssignedToInactiveUser,
  resolveAssigneeOption,
} from './usersFilterHelpers';

export const uploadProfileImage = async (id: string, file: File): Promise<User> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axiosInstance.post<User>(
    `${USERS.USERS}/${id}/profile-image`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  clearUsersCache();
  return response.data;
};