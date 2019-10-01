/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export default function validateAgainst(fn: (arg0: any, arg1: string, arg2: any) => void) {
  return (target: any, prop: string) => {
    /** Internal value we will be changing and returning in our getter */
    let value = null;

    // Create new property with getter and setter
    Object.defineProperty(target, prop, {
      get() {
        return value;
      },
      set(newVal) {
        value = newVal;
        fn(target, prop, newVal);
      },
      configurable: true,
      enumerable: true
    });
  };
}
