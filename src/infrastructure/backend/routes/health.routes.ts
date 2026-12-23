import { api } from '@/infrastructure/backend/api';
import type {
  DbHealthResponseDto,
  HealthResponseDto,
} from '@/infrastructure/backend/dtos/health.dtos';

const baseUrl = 'health';

export const healthApiRoutes = {
  getHealth: (signal?: AbortSignal) => {
    return api.get<HealthResponseDto>(baseUrl, { signal });
  },
  getDbHealth: () => {
    return api.get<DbHealthResponseDto>(`${baseUrl}/db`);
  },
};
