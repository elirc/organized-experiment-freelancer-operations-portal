import { authRepository } from "@/modules/auth/repository";

describe("authRepository learning-mode lookup", () => {
  it("finds the seeded admin account by email", async () => {
    const user = await authRepository.findUserByEmail("admin@opsportal.dev");

    expect(user?.id).toBe("user_admin");
    expect(user?.name).toBe("Avery Stone");
  });

  it("returns null for an unknown email", async () => {
    const user = await authRepository.findUserByEmail("missing@example.com");

    expect(user).toBeNull();
  });
});
