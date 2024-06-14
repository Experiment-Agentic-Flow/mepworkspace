const invalidCharactersSequence = /[/:*?"<>|]/;

export function isValidName(stringValue: string | null | undefined): boolean {
  if (!stringValue) {
    return true;
  }
  const trimmedValue = stringValue.trim();
  const isWhitespace = trimmedValue.length === 0;
  const hasInvalidCharacters = invalidCharactersSequence.test(trimmedValue);

  if (!isWhitespace && hasInvalidCharacters) {
    return false;
  }

  return true;
}
