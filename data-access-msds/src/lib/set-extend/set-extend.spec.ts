/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Value } from './value.entity';
import { using } from 'jasmine-test-cases';
import './set-extend';

describe('Set extensions', () => {
  let set: Set<Value> = new Set<Value>([
    {
      value: 'aaa',
      sortingValue: '10inch',
      dictionary: [],
      disabled: false
    },
    {
      value: '1aaa',
      sortingValue: undefined,
      dictionary: [],
      disabled: false
    },
    {
      value: '101',
      dictionary: [],
      disabled: false
    },
    {
      value: '',
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '10inches',
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '1aaaa',
      dictionary: [],
      disabled: false
    },
    {
      value: 'bbb',
      sortingValue: '10inch',
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '10',
      dictionary: [],
      disabled: false
    }
  ]);
  const expectedSortedSet: Set<Value> = new Set<Value>([
    {
      value: '1aaa',
      sortingValue: undefined,
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '1aaaa',
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '10',
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '10inch',
      dictionary: [],
      disabled: false
    },
    {
      value: 'bbb',
      sortingValue: '10inch',
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '10inches',
      dictionary: [],
      disabled: false
    },
    {
      value: '101',
      dictionary: [],
      disabled: false
    },
    {
      value: '',
      dictionary: [],
      disabled: false
    }
  ]);
  const addvalueSet: Set<Value> = new Set<Value>([
    {
      value: '1aaa',
      sortingValue: undefined,
      dictionary: [],
      disabled: false
    },
    {
      value: 'aaa',
      sortingValue: '10inches',
      dictionary: [],
      disabled: false
    },
    {
      value: 'bbb',
      sortingValue: '10inch',
      dictionary: [],
      disabled: false
    },
    {
      value: '101',
      dictionary: [],
      disabled: false
    },
    {
      value: '',
      dictionary: [],
      disabled: false
    }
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
