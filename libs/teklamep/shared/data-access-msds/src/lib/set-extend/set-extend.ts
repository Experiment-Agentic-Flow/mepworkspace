/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Value } from './value.entity';

declare global {
  interface Set<T> {
    addValue(value: Value): this;
  }
}

// TODO: make this generic
Set.prototype.addValue = function(this: Set<Value>, value: Value): Set<Value> {
  let validObjectToAdd = true;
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
