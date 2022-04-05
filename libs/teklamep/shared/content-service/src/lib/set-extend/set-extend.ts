/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import isEqual from 'lodash/isEqual';

declare global {
  interface Set<T> {
    addUnique<T>(value: T, comparer?: (item1: T, item2: T) => boolean): this;
  }
}

const defaultComparer = (item1, item2) => isEqual(item1, item2);

Set.prototype.addUnique = function <T>(this: Set<T>, value: T, comparer?: (item1: T, item2: T) => boolean): Set<T> {
  if (comparer === undefined) {
    comparer = defaultComparer;
  }
  let validObjectToAdd = true;
  this.forEach((item) => {
    if (comparer(item, value)) {
      validObjectToAdd = false;
    }
  });
  if (validObjectToAdd) {
    this.add(value);
  }
  return this;
};

export {};
