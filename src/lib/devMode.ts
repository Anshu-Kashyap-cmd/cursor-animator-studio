/**
 * Developer Mode Management
 * Grants developer privileges only to the verified owner Google account.
 * No client-side plaintext passcode is stored in the bundle.
 */

const OWNER_EMAIL = "mehraansh023@gmail.com";

export function isDeveloperUser(user: any): boolean {
  if (!user) return false;
  return user.emailVerified === true && user.email === OWNER_EMAIL;
}
