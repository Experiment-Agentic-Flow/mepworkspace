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

  const addUniqueSet: Set<TestObject> = new Set<TestObject>([
    {
      testProperty1: 'test1',
      testProperty2: 2
    },
    {
      testProperty1: 'test2',
      testProperty2: 2
    },
    {
      testProperty1: 'test3',
      testProperty2: 2
    },
    {
      testProperty1: 'test4',
      testProperty2: 2
    }
  ]);

  using
    .cases([{ value: '15' }, 0, false], [{ value: 'DN500', sortingValue: '500' }, 1, true])
    .it('addValueTest', (toAddValue, expectedAddCalledTimes, expectedHasValue) => {
      spyOn(Set.prototype, 'add').and.callThrough();

      addvalueSet.addUnique<Value>(toAddValue, (item1, item2) => item1.value === item2.value);

      expect(Set.prototype.add).toHaveBeenCalledTimes(expectedAddCalledTimes);
      expect(addvalueSet.has(toAddValue)).toBe(expectedHasValue);
    });

  using
    .cases(
      [{ testProperty1: 'test1', testProperty2: 2 }, 0, false],
      [{ testProperty1: 'test1', testProperty2: 3 }, 1, true],
      [{ testProperty1: 'test5', testProperty2: 2 }, 1, true]
    )
    .it('addValueTest', (toAddValue, expectedAddCalledTimes, expectedHasValue) => {
      spyOn(Set.prototype, 'add').and.callThrough();

      addUniqueSet.addUnique(toAddValue);

      expect(Set.prototype.add).toHaveBeenCalledTimes(expectedAddCalledTimes);
      expect(addUniqueSet.has(toAddValue)).toBe(expectedHasValue);
    });
});
class TestObject {
  testProperty1: string;
  testProperty2: number;
}
