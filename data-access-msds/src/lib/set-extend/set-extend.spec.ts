/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

// import { Value } from './value.entity';
// import { using } from 'jasmine-test-cases';
// import './set.extend';

/// describe('Set extensions', () => {
// it('SortTest', () => {
//   let set: Set<Value> = new Set<Value>([
//     { value: 'aaa', sortingValue: '10inch' },
//     { value: '1aaa', sortingValue: undefined },
//     { value: '101' },
//     { value: 'aaa', sortingValue: '10inches' },
//     { value: 'aaa', sortingValue: '1aaaa' },
//     { value: 'bbb', sortingValue: '10inch' },
//     { value: 'aaa', sortingValue: '10' }
//   ]);
//   const expectedSortedSet: Set<Value> = new Set<Value>([
//     { value: '1aaa', sortingValue: undefined },
//     { value: 'aaa', sortingValue: '1aaaa' },
//     { value: 'aaa', sortingValue: '10' },
//     { value: 'aaa', sortingValue: '10inch' },
//     { value: 'bbb', sortingValue: '10inch' },
//     { value: 'aaa', sortingValue: '10inches' },
//     { value: '101' }
//   ]);
//   set = set.sort();
//   expect(set).toEqual(expectedSortedSet);
// });
// using
//   .cases(
//     [{ value: 'bbb' }, 0, false],
//     [{ value: 'abc', sortingValue: 'abc' }, 1, true]
//   )
//   .it(
//     'addValueTest',
//     (toAddValue, expectedAddCalledTimes, expectedHasValue) => {
//       const set: Set<Value> = new Set<Value>([
//         { value: '1aaa', sortingValue: undefined },
//         { value: 'aaa', sortingValue: '1aaaa' },
//         { value: 'aaa', sortingValue: '10' },
//         { value: 'aaa', sortingValue: '10inch' },
//         { value: 'bbb', sortingValue: '10inch' },
//         { value: 'aaa', sortingValue: '10inches' },
//         { value: '101' }
//       ]);
//       spyOn(Set.prototype, 'add').and.callThrough();
//       set.addValue(toAddValue);
//       expect(Set.prototype.add).toHaveBeenCalledTimes(expectedAddCalledTimes);
//       expect(set.has(toAddValue)).toBe(expectedHasValue);
//     }
//   );
// });
