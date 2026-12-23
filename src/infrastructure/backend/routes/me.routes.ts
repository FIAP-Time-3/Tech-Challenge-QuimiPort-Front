import { api } from '@/infrastructure/backend/api';
import type {
  UserPasswordChangeDto,
  UserResponseDto,
} from '@/infrastructure/backend/dtos/user.dtos';

export const meApiRoutes = {
  getMe: () => {
    return api.get<UserResponseDto>('me');
  },
  changePassword: (data: UserPasswordChangeDto) => {
    return api.patch<UserResponseDto>('me/password', data);
  },
};
