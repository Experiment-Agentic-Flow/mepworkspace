import { TestBed } from '@angular/core/testing';

import { SortingService } from './sorting.service';

describe('SortingService', () => {
  let service: SortingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SortingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should sort data by the specified property', () => {
    const data = [
      { id: 3, name: 'testC' },
      { id: 1, name: 'testA' },
      { id: 2, name: 'testB' },
    ];

    const sortedData = SortingService.sortDataByProperty(data, 'name');
    expect(sortedData).toEqual([
      { id: 1, name: 'testA' },
      { id: 2, name: 'testB' },
      { id: 3, name: 'testC' },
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
      { id: 1, name: 'testA' },
      { id: 3, name: 'testC' },
      { id: 4, name: null },
      { id: 5, name: undefined },
    ]);
  });

  it('should collapse whitespace in property values', () => {
    const data = [
      { id: 3, name: 'testC' },
      { id: 2, name: 'test  B    C' },
      { id: 1, name: '  testA  ' },
      { id: 5, name: 'test A C' },
      { id: 4, name: 'test  A' },
    ];

    const sortedData = SortingService.sortDataByProperty(data, 'name');
    expect(sortedData).toEqual([
      { id: 4, name: 'test  A' },
      { id: 5, name: 'test A C' },
      { id: 2, name: 'test  B    C' },
      { id: 1, name: '  testA  ' },
      { id: 3, name: 'testC' },
    ]);
  });

  it('should sort numerically', () => {
    const data = [
      { id: 3, name: 'test 10' },
      { id: 1, name: 'test 2' },
      { id: 2, name: 'test 1' },
    ];

    const sortedData = SortingService.sortDataByProperty(data, 'name');
    expect(sortedData).toEqual([
      { id: 2, name: 'test 1' },
      { id: 1, name: 'test 2' },
      { id: 3, name: 'test 10' },
    ]);
  });
});
