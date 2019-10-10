/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Value } from './value.entity';

declare global {
  interface Set<T> {
    sort(): this;
    addValue(value: Value): this;
  }
}

Set.prototype.sort = function(this: Set<any>): Set<any> {
  return new Set<any>(
    Array.from(this).sort((a, b: any) => {
      if (a.sortingValue) {
        a = a.sortingValue;
      } else {
        if (a.value) {
          a = a.value;
        }
      }
      if (b.sortingValue) {
        b = b.sortingValue;
      } else {
        if (b.value) {
          b = b.value;
        }
      }
      if (isNaN(Number(a)) === false && isNaN(Number(b)) === false) {
        return Number(a) - Number(b);
      } else {
        return a < b ? -1 : a > b ? 1 : 0;
      }
    })
  );
};

Set.prototype.addValue = function(this: Set<Value>, value: Value): Set<Value> {
  let validObjectToAdd = true;
  console.log('1');
  this.forEach(item => {
    if (item.value === value.value) {
      validObjectToAdd = false;
    }
  });
  if (validObjectToAdd) {
    this.add(value);
  }
  return this;
};

export {};
