export enum InvisibleUnicode {
  ZeroWidthSpace = '\u200B',
  ZeroWidthNonJoiner = '\u200C',
  ZeroWidthJoiner = '\u200D',
}

export const invisibleUnicodeText = `${InvisibleUnicode.ZeroWidthSpace}${InvisibleUnicode.ZeroWidthNonJoiner}${InvisibleUnicode.ZeroWidthJoiner}`;

export function stripInvisibleUnicodeCharacters(value: string): string {
  if (!value) return value;

  let result = value;
  Object.values(InvisibleUnicode).forEach((x) => {
    result = result?.replace(x, '');
  });

  return result;
}

export const clearSelectedAnnotation: string = 'clearSelectedAnnotation';
