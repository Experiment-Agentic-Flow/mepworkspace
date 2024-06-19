const invalidCharactersSequence = /[/:*?"<>|]/;

export function hasInvalidCharactersInName(stringValue: string): boolean {
  if (!stringValue) {
    return false;
  }
  const trimmedValue = stringValue.trim();
  const isWhitespace = trimmedValue.length === 0;
  const hasInvalidCharacters = invalidCharactersSequence.test(trimmedValue);

  if (!isWhitespace && hasInvalidCharacters) {
    return true;
  }

  return false;
}
