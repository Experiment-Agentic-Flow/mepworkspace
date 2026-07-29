import { TestBed } from '@angular/core/testing';

import { SortingService } from './sorting.service';
import { LOCALE_ID } from '@angular/core';

describe('SortingService', () => {
  let service: SortingService;

  it('should be created', () => {
    service = TestBed.inject(SortingService);
    expect(service).toBeTruthy();
  });

  describe('sortDataByProperty', () => {
    it('should sort data by the specified property', () => {
      const data = [
        { id: 1, name: 'test 23' },
        { id: 18, name: '   test  1  ' },
        { id: 2, name: 'test 8' },
        { id: 4, name: 'a            b   c       d' },
        { id: 3, name: 'test 11' },
        { id: 9, name: 'area 1:500' },
        { id: 5, name: 'a    b    d    f' },
        { id: 13, name: 'floor 1' },
        { id: 19, name: '   test  11  ' },
        { id: 12, name: '01area' },
        { id: 14, name: 'floor 1 area 1' },
        { id: 6, name: 'a    b    d    e' },
        { id: 10, name: 'area 1:499' },
        { id: 8, name: 'test' },
        { id: 15, name: 'floor 1 area 10' },
        { id: 13, name: '2area' },
        { id: 16, name: 'floor 10 area 1' },
        { id: 7, name: 'Test' },
        { id: 11, name: '_test' },
      ];

      const sortedData = SortingService.sortDataByProperty(data, 'name');

      expect(sortedData).toEqual([
        { id: 11, name: '_test' },
        { id: 12, name: '01area' },
        { id: 13, name: '2area' },
        { id: 4, name: 'a            b   c       d' },
        { id: 6, name: 'a    b    d    e' },
        { id: 5, name: 'a    b    d    f' },
        { id: 10, name: 'area 1:499' },
        { id: 9, name: 'area 1:500' },
        { id: 13, name: 'floor 1' },
        { id: 14, name: 'floor 1 area 1' },
        { id: 15, name: 'floor 1 area 10' },
        { id: 16, name: 'floor 10 area 1' },
        { id: 8, name: 'test' },
        { id: 7, name: 'Test' },
        { id: 18, name: '   test  1  ' },
        { id: 2, name: 'test 8' },
        { id: 3, name: 'test 11' },
        { id: 19, name: '   test  11  ' },
        { id: 1, name: 'test 23' },
      ]);
    });

    it('should handle null or undefined properties', () => {
      const data = [
        { id: 3, name: 'testC' },
        { id: 4, name: null },
        { id: 1, name: 'testA' },
        { id: 5, name: undefined },
      ];

      const sortedData = SortingService.sortDataByProperty(data, 'name');
      expect(sortedData).toEqual([
        { id: 5, name: undefined },
        { id: 4, name: null },
        { id: 1, name: 'testA' },
        { id: 3, name: 'testC' },
      ]);
    });

    [
      {
        locale: 'en-GB',
        items: [
          { id: 4, name: 'test 1,201' },
          { id: 2, name: 'test 1,200.003' },
          { id: 1, name: 'test 1,200' },
          { id: 3, name: 'test 1,200.010' },
        ],
        expected: [
          { id: 1, name: 'test 1,200' },
          { id: 2, name: 'test 1,200.003' },
          { id: 3, name: 'test 1,200.010' },
          { id: 4, name: 'test 1,201' },
        ],
      },
      {
        locale: 'en-US',
        items: [
          { id: 4, name: 'test 1,201' },
          { id: 2, name: 'test 1,200.50' },
          { id: 1, name: 'test 1,000' },
          { id: 3, name: 'test 1,200.51' },
        ],
        expected: [
          { id: 1, name: 'test 1,000' },
          { id: 2, name: 'test 1,200.50' },
          { id: 3, name: 'test 1,200.51' },
          { id: 4, name: 'test 1,201' },
        ],
      },
      {
        locale: 'fr',
        items: [
          { id: 4, name: 'test 1 201,01' },
          { id: 2, name: 'test 1 200,49' },
          { id: 1, name: 'test 1 201' },
          { id: 3, name: 'test 1 200,50' },
        ],
        expected: [
          { id: 2, name: 'test 1 200,49' },
          { id: 3, name: 'test 1 200,50' },
          { id: 1, name: 'test 1 201' },
          { id: 4, name: 'test 1 201,01' },
        ],
      },
    ].forEach((value) => {
      describe('locales', () => {
        beforeEach(() => {
          TestBed.configureTestingModule({
            providers: [{ provide: LOCALE_ID, useValue: value.locale }],
          });
        });
        it('should sort numerically based on specified locale', () => {
          const sortedData = SortingService.sortDataByProperty(value.items, 'name');

          expect(sortedData).toEqual(value.expected);
        });
      });
    });
  });

  describe('sortDataByMultipleProperties', () => {
    it('should sort data by multiple properties', () => {
      const data = [
        { id: 1, name: 'test 23', type: 'a' },
        { id: 18, name: '   test  1  ', type: 'b' },
        { id: 2, name: 'test 8', type: 'a' },
        { id: 4, name: 'a            b   c       d', type: 'b' },
        { id: 3, name: 'test 11', type: 'a' },
        { id: 9, name: 'area 1:500', type: 'b' },
        { id: 5, name: 'a    b    d    f', type: 'b' },
        { id: 13, name: 'floor 1', type: 'a' },
        { id: 19, name: '   test  11  ', type: 'b' },
        { id: 12, name: '01area', type: 'b' },
        { id: 14, name: 'floor 1 area 1', type: 'a' },
        { id: 6, name: 'a    b    d    e', type: 'b' },
        { id: 10, name: 'area 1:499', type: 'b' },
        { id: 8, name: 'test', type: 'a' },
        { id: 15, name: 'floor 1 area 10', type: 'a' },
        { id: 13, name: '2area', type: 'b' },
        { id: 16, name: 'floor 10 area 1', type: 'a' },
        { id: 7, name: 'Test', type: 'a' },
        { id: 11, name: '_test', type: 'a' },
      ];

      const sortedData = SortingService.sortDataByMultipleProperties(data, ['type', 'name']);

      expect(sortedData).toEqual([
        { id: 11, name: '_test', type: 'a' },
        { id: 13, name: 'floor 1', type: 'a' },
        { id: 14, name: 'floor 1 area 1', type: 'a' },
        { id: 15, name: 'floor 1 area 10', type: 'a' },
        { id: 16, name: 'floor 10 area 1', type: 'a' },
        { id: 8, name: 'test', type: 'a' },
        { id: 7, name: 'Test', type: 'a' },
        { id: 2, name: 'test 8', type: 'a' },
        { id: 3, name: 'test 11', type: 'a' },
        { id: 1, name: 'test 23', type: 'a' },
        { id: 12, name: '01area', type: 'b' },
        { id: 13, name: '2area', type: 'b' },
        { id: 4, name: 'a            b   c       d', type: 'b' },
        { id: 6, name: 'a    b    d    e', type: 'b' },
        { id: 5, name: 'a    b    d    f', type: 'b' },
        { id: 10, name: 'area 1:499', type: 'b' },
        { id: 9, name: 'area 1:500', type: 'b' },
        { id: 18, name: '   test  1  ', type: 'b' },
        { id: 19, name: '   test  11  ', type: 'b' },
      ]);
    });

    it('should handle null or undefined properties', () => {
      const data = [
        { id: 3, name: 'testC', type: 'a' },
        { id: 4, name: null, type: 'a' },
        { id: 1, name: 'testA', type: 'a' },
        { id: 5, name: undefined, type: 'b' },
      ];

      const sortedData = SortingService.sortDataByMultipleProperties(data, ['type', 'name']);
      expect(sortedData).toEqual([
        { id: 4, name: null, type: 'a' },
        { id: 1, name: 'testA', type: 'a' },
        { id: 3, name: 'testC', type: 'a' },
        { id: 5, name: undefined, type: 'b' },
      ]);
    });

    it('should handle duplicate properties', () => {
      const data = [
        { id: 1, name: 'test 1', type: 'a' },
        { id: 3, name: 'test 23', type: 'c' },
        { id: 2, name: 'test 2', type: 'b' },
      ];

      const unmodifiedExpectedData = [
        { id: 1, name: 'test 1', type: 'a' },
        { id: 3, name: 'test 23', type: 'c' },
        { id: 2, name: 'test 2', type: 'b' },
      ];

      const sortedData = SortingService.sortDataByMultipleProperties(data, ['type', 'type']);
      expect(sortedData).toEqual(undefined);
      expect(data).toEqual(unmodifiedExpectedData);
    });

    [null, undefined, []].forEach((value) => {
      it('should handle null, undefined or empty sort properties', () => {
        const data = [
          { id: 1, name: 'test 1', type: 'a' },
          { id: 3, name: 'test 23', type: 'c' },
          { id: 2, name: 'test 2', type: 'b' },
        ];

        const unmodifiedExpectedData = [
          { id: 1, name: 'test 1', type: 'a' },
          { id: 3, name: 'test 23', type: 'c' },
          { id: 2, name: 'test 2', type: 'b' },
        ];

        const sortedData = SortingService.sortDataByMultipleProperties(data, value);
        expect(sortedData).toEqual(undefined);
        expect(data).toEqual(unmodifiedExpectedData);
      });
    });
  });

  describe('sortByNumericProperty', () => {
    it('sorts items with a numeric value ascending', () => {
      const items = [
        { id: '1', priority: 2, label: 'zzz' },
        { id: '2', priority: 1, label: 'aaa' },
      ];

      const result = SortingService.sortByNumericProperty(items, 'priority', 'label');

      expect(result.map((item) => item.id)).toEqual(['2', '1']);
    });

    it('places items without a numeric value after items with a numeric value', () => {
      const items = [
        { id: '1', priority: null, label: 'aaa' },
        { id: '2', priority: 1, label: 'zzz' },
      ];

      const result = SortingService.sortByNumericProperty(items, 'priority', 'label');

      expect(result.map((item) => item.id)).toEqual(['2', '1']);
    });

    it('natural-sorts items without a numeric value by the fallback property', () => {
      const items = [
        { id: '1', priority: null, label: 'tree 11' },
        { id: '2', priority: null, label: '1 tree' },
        { id: '3', priority: null, label: 'tree 20' },
      ];

      const result = SortingService.sortByNumericProperty(items, 'priority', 'label');

      expect(result.map((item) => item.id)).toEqual(['2', '1', '3']);
    });

    it('returns an empty array when given no items', () => {
      expect(SortingService.sortByNumericProperty([], 'priority', 'label')).toEqual([]);
    });
  });
});
