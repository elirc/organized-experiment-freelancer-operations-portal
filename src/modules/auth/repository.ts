import { getDemoState } from "@/lib/demo/state";

export const authRepository = {
  findUserByEmail(email: string) {
    return (
      getDemoState().users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null
    );
  },
};
