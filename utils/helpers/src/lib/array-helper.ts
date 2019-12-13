/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Returns an array with the common elements from the two arrays
 */
export const findArrayInAnotherArray = (
  firstArray: any[],
  secondArray: any[]
) => {
  return firstArray.filter(i => {
    return secondArray.some(j => {
      return !Object.keys(j).some(prop => {
        return i[prop] !== j[prop];
      });
    });
  });
};
