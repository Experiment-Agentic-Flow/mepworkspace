/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Value } from './value.entity';
import { using } from 'jasmine-test-cases';
import './set-extend';

describe('Set extensions', () => {
  let set: Set<Value> = new Set<Value>([
    { value: 'aaa', sortingValue: '10inch' },
    { value: '1aaa', sortingValue: undefined },
    { value: '101' },
    { value: '' },
    { value: 'aaa', sortingValue: '10inches' },
    { value: 'aaa', sortingValue: '1aaaa' },
    { value: 'bbb', sortingValue: '10inch' },
    { value: 'aaa', sortingValue: '10' }
  ]);
  const expectedSortedSet: Set<Value> = new Set<Value>([
    { value: '1aaa', sortingValue: undefined },
    { value: 'aaa', sortingValue: '1aaaa' },
    { value: 'aaa', sortingValue: '10' },
    { value: 'aaa', sortingValue: '10inch' },
    { value: 'bbb', sortingValue: '10inch' },
    { value: 'aaa', sortingValue: '10inches' },
    { value: '101' },
    { value: '' }
  ]);
  const addvalueSet: Set<Value> = new Set<Value>([
    { value: '1aaa', sortingValue: undefined },
    { value: 'aaa', sortingValue: '10inches' },
    { value: 'bbb', sortingValue: '10inch' },
    { value: '101' },
    { value: '' }
  ]);

  it('SortTest', () => {
    set = set.sort();

    expect(set).toEqual(expectedSortedSet);
  });

  using
    .cases(
      [{ value: 'bbb' }, 0, false],
      [{ value: 'abc', sortingValue: 'abc' }, 1, true]
    )
    .it(
      'addValueTest',
      (toAddValue, expectedAddCalledTimes, expectedHasValue) => {
        spyOn(Set.prototype, 'add').and.callThrough();

        addvalueSet.addValue(toAddValue);

        expect(Set.prototype.add).toHaveBeenCalledTimes(expectedAddCalledTimes);
        expect(addvalueSet.has(toAddValue)).toBe(expectedHasValue);
      }
    );
});
