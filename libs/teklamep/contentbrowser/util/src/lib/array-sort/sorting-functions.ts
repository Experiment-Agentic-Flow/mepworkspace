/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export const numericalSortingFunction = (array: any[]): any[] => {
  const trySolveEquation = (string: string): number => {
    const equationElements = string.match(/\d+([\/.]\d+)?/g);
    let equationResult = 0;
    equationElements.forEach((element) => {
      let result = Number.parseFloat(element);
      if (element.includes('/')) {
        const fractionOperators = element.split('/');
        result = Number.parseFloat(fractionOperators[0]) / Number.parseFloat(fractionOperators[1]);
      }
      equationResult += result;
    });
    return equationResult;
  };
  return array.sort((firstElement, secondElement) => {
    try {
      const result = trySolveEquation(firstElement.toString()) - trySolveEquation(secondElement.toString());
      return result;
    } catch {
      return -1;
    }
  });
};

export const sortAlphabeticallyWithNumbersFunction = (array: string[]): string[] => {
  return array
    .filter((item) => item)
    .sort((a, b) => {
      for (let index = 0; index <= a.length; index++) {
        if (a[index] === undefined) {
          return -1;
        } else if (b[index] === undefined) {
          return 1;
        }
        const compareValue = a[index].localeCompare(b[index], 'en', { sensitivity: 'base' });
        if (compareValue) {
          if (Number(a[index]) && Number(b[index])) {
            return parseFloat(a.slice(index)) - parseFloat(b.slice(index));
          } else {
            return compareValue;
          }
        }
      }
    });
};
