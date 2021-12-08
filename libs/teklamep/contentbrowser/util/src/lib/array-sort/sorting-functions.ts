export const diametersSortingFunction = (array: any[]): any[] => {
  const tryGetEquation = (string: string) =>
    eval(
      string
        .replace(/[^-()\d/*+. ]/g, '') //remove averything that is not an operand or a space
        .trim() //trim trailing spaces
        .replace(' ', '+') //replace every space left with '+'
    );
  return array.sort((firstElement, secondElement) => {
    try {
      const result = tryGetEquation(firstElement) - tryGetEquation(secondElement);
      return result;
    } catch {
      return 1;
    }
  });
};
