/**
 * Invisible Unicode characters used for marking empty/unassigned item descriptions
 */
export enum InvisibleUnicode {
  ZeroWidthSpace = '\u200B',
  ZeroWidthNonJoiner = '\u200C',
  ZeroWidthJoiner = '\u200D',
}

/**
 * Combined invisible unicode text used as a marker for empty item descriptions
 * This allows translation at display time instead of storing hardcoded strings
 */
export const invisibleUnicodeText = `${InvisibleUnicode.ZeroWidthSpace}${InvisibleUnicode.ZeroWidthNonJoiner}${InvisibleUnicode.ZeroWidthJoiner}`;

/**
 * Strips invisible unicode characters from a string value
 * Used for validation to prevent saving only invisible characters
 */
export function stripInvisibleUnicodeCharacters(value: string): string {
  if (!value) return value;

  let result = value;
  Object.values(InvisibleUnicode).forEach((char) => {
    result = result?.replace(char, '');
  });

  return result;
}
