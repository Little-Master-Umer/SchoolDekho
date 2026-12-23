import type { User } from "firebase/auth";

export const BOOTSTRAP_ADMIN_EMAIL = "www.umermuhammad21@gmail.com";

export function isBootstrapAdmin(user: User): boolean {
  return (
    user.emailVerified &&
    user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL
  );
}
