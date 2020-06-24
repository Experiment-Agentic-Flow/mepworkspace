/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Value } from './value.entity';
import { using } from 'jasmine-test-cases';
import './set-extend'; // Global declared extension cannot be used without this import

describe('Set extensions', () => {
  const addvalueSet: Set<Value> = new Set<Value>([
    {
      value: 'DN10',
      displayValue: 'DN 10',
      sortingValue: undefined,
      dictionary: [],
      disabled: false
    },
    {
      value: `10''`,
      displayValue: '10 in',
      sortingValue: '10inches',
      dictionary: [],
      disabled: false
    },
    {
      value: '15',
      displayValue: '15 mm',
      sortingValue: '10inch',
      dictionary: [],
      disabled: false
    },
    {
      value: '101',
      displayValue: '101 mm',
      dictionary: [],
      disabled: false,
      sortingValue: '101'
    },
    {
      value: '',
      displayValue: '',
      dictionary: [],
      disabled: false,
      sortingValue: undefined
    }
  ]);

  using
    .cases([{ value: '15' }, 0, false], [{ value: 'DN500', sortingValue: '500' }, 1, true])
    .it('addValueTest', (toAddValue, expectedAddCalledTimes, expectedHasValue) => {
      spyOn(Set.prototype, 'add').and.callThrough();

      addvalueSet.addValue(toAddValue);

      expect(Set.prototype.add).toHaveBeenCalledTimes(expectedAddCalledTimes);
      expect(addvalueSet.has(toAddValue)).toBe(expectedHasValue);
    });
});
