/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Returns an objects array with the common elements from the two arrays of objects
 * Example of input arrays: [{prop1:"value11", prop2:"value21"}, prop1:"value12", prop2:"value22"}]
 */
export const findArrayInAnotherArray = (
  firstArray: any[],
  secondArray: any[]
) => {
  if (
    !firstArray ||
    firstArray.length < 1 ||
    !secondArray ||
    secondArray.length < 1
  ) {
    return [];
  }
  return firstArray.filter(i => {
    return secondArray.some(j => {
      return !Object.keys(j).some(prop => {
        return i[prop] !== j[prop];
      });
    });
  });
};

/**
 * Sort a objects array based on property send as parameter.
 * Accept max two properties for sorting
 * Default sorting is ascending. Set desc boolean on true for descending sort.
 * Example of input arrays: [{prop1:"value11", prop2:"value21"}, prop1:"value12", prop2:"value22"}]
 */
export const sortObjectsArrayByProperties = (
  array: any[],
  firstProperty: string,
  secondProperty = '',
  desc = false
) => {
  return array.sort((a: any, b: any) => {
    if (!firstProperty) {
      return 0;
    }

    const aFirstProperty = transformToLowerIfString(a[firstProperty]);
    const bFirstProperty = transformToLowerIfString(b[firstProperty]);

    const firstPropCompareValue = compare(aFirstProperty, bFirstProperty, desc);
    if (firstPropCompareValue !== 0) {
      return firstPropCompareValue;
    } else {
      // if two elements have first property equal,
      // it is needed to sort by second property
      if (!secondProperty) {
        return 0;
      }

      const aSecondProperty = transformToLowerIfString(a[secondProperty]);
      const bSecondProperty = transformToLowerIfString(b[secondProperty]);

      const secondPropCompareValue = compare(
        aSecondProperty,
        bSecondProperty,
        desc
      );
      return secondPropCompareValue;
    }
  });
};

/**
 * Helper function to compare 2 properties in the given order
 * @param property1 first property to compare
 * @param property2 second property to compare
 * @param desc descending
 * @returns number
 */
const compare = (property1: any, property2: any, desc: boolean) => {
  if (property1 < property2) {
    return desc ? 1 : -1;
  }
  if (property1 > property2) {
    return desc ? -1 : 1;
  }
  return 0;
};

/**
 * Verify if parameter is string, if yes apply toLowerCase
 */
export const transformToLowerIfString = (property: any) => {
  return typeof property === 'string'
    ? String.prototype.toLowerCase.call(property)
    : property;
};
