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

/**
 * Sort the array ignoring cases and taking into consideration numbers
 * @param array
 * @returns
 */
export const sortAlphabeticallyWithNumbersFunction = (array: string[]): string[] => {
  return array
    .filter((item) => item)
    .sort((a, b) => {
      //iterate through every character
      for (let index = 0; index <= a.length; index++) {
        if (a[index] === undefined) {
          //reached the end of the first word without beeing different from second word
          return -1;
        } else if (b[index] === undefined) {
          //reached the end of the second word while the first word still has letters
          return 1;
        }
        //compare the 2 letters ignoring cases - returning 0 if are equal, -1 or 1 if they are not
        const compareValue = a[index].localeCompare(b[index], 'en', { sensitivity: 'base' });
        if (compareValue) {
          //if they are not equal check if they are numbers
          if (Number(a[index]) && Number(b[index])) {
            //convert the strings to floats and substract one from the other to get the sorting order
            return parseFloat(a.slice(index)) - parseFloat(b.slice(index));
          } else {
            //if they are not numbers return the initial compare value
            return compareValue;
          }
        }
      }
    });
};
