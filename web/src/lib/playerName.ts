/* A name for the pass and the game (user ask 2026-12-17: a single "j" is not a name). Two to 24 characters: letters in
   any script, with spaces, dots, apostrophes and hyphens between them, and at least two letters. */
export const NAME_RE = /^\p{L}[\p{L}\p{M} .'’-]{0,22}[\p{L}\p{M}.]$/u;
export const okName = (v: string) => NAME_RE.test(v.trim());
export const NAME_HINT = "At least two letters, please.";

// self-check, run once in development
if (process.env.NODE_ENV !== "production") {
  const yes = ["Jo", "Jinay", "Mahek Gupta", "Anne-Marie", "D'Souza", "Zoë", "जिनय"], no = ["", "j", "J ", "12", "a1", "--", "Jo!"];
  console.assert(yes.every(okName) && !no.some(okName), "playerName: NAME_RE is wrong");
}
