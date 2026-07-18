import { AppError } from "@/lib/api/errors";
import { createSession } from "@/lib/auth/session";
import { authRepository } from "@/modules/auth/repository";

export const authService = {
  async login(email: string, password: string) {
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
      throw new AppError("Invalid email or password.", 401);
    }

    if (user.password !== password) {
      throw new AppError("Invalid email or password.", 401);
    }

    return createSession(user.id);
  },
};
