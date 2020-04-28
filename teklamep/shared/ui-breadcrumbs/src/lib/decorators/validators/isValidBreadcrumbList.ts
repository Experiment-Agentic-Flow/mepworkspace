/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export default function isValidBreadCrumbList(
  minValue: number,
  maxValue: number
) {
  return (
    target: { constructor: { name: string } },
    prop: any,
    newVal: { breadcrumbLevels: { length: number } }
  ) => {
    /** Whether the new value matches the required type */
    const isValid =
      newVal.breadcrumbLevels.length > minValue &&
      newVal.breadcrumbLevels.length <= maxValue;

    if (!isValid) {
      console.error(
        target.constructor.name +
          `: @Input '${prop}' is expected to be bigger than ${minValue} and smaller than ${maxValue}, but value ${newVal.breadcrumbLevels.length} was provided`
      );
    }
  };
}
