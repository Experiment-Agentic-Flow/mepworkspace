/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export const diametersSortingFunction = (array: any[]): any[] => {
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
      const result = trySolveEquation(firstElement) - trySolveEquation(secondElement);
      return result;
    } catch {
      return -1;
    }
  });
};
