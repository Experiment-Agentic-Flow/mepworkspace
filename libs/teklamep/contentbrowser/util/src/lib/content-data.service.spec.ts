/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed } from '@angular/core/testing';

import { ContentDataService } from './content-data.service';

describe('ContentDataService', () => {
  let service: ContentDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContentDataService],
    });
    service = TestBed.inject(ContentDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('to be deleted duplicated to not use caching', () => {
    expect(service).toBeTruthy();
  });

  it('getData', () => {
    const testDataList = (service.dataList = 'Test Data List');
    const testServiceCall = service.getData();

    expect(testServiceCall).toBe(testDataList);
  });

  it('getAllCategories', () => {
    const testData = [
      {
        stabiGUID: '1',
        category: 'pipe',
      },
      {
        stabiGUID: '2',
        category: 'valve',
      },
    ];

    const spy = spyOn(service, 'getData').and.returnValues(testData);

    const testGetAllCategories = service.getAllCategories();
    const expectedGetAllCategoriesReturn = ['pipe', 'valve'];

    expect(testGetAllCategories).toEqual(expectedGetAllCategoriesReturn);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getAllManufacturers', () => {
    const testData = [
      {
        stabiGUID: '1',
        manufacturer: 'Belimo',
        category: 'pipe',
      },
      {
        stabiGUID: '2',
        manufacturer: 'Grundfos',
        category: 'valve',
      },
    ];

    const spy = spyOn(service, 'getData').and.returnValues(testData);

    const testGetAllManufacturers = service.getAllManufacturers();
    const expectedGetAllManufacturersReturn = ['Belimo', 'Grundfos'];

    expect(testGetAllManufacturers).toEqual(expectedGetAllManufacturersReturn);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getManufacturerOrCategoryFilteredList', async () => {
    const testData = [
      {
        stabiGUID: '1',
        manufacturer: 'Belimo',
        componentGroup: 'Pipes',
      },
      {
        stabiGUID: '2',
        manufacturer: 'Grunduf',
        componentGroup: 'Valves',
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrCategory').and.returnValues(testData);

    const testGetFilteredList = await service
      .getManufacturerOrCategoryFilteredList('manufacturer', 'Belimo')
      .toPromise();
    const expectedGetFilteredList = ['Pipes', 'Valves'];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByManufacturer', () => {
    const testData = [
      {
        stabiGUID: '1',
        manufacturer: 'Belimo',
      },
      {
        stabiGUID: '2',
        manufacturer: 'Grunduf',
      },
    ];

    const spy = spyOn(service as any, 'getData').and.returnValues(testData);

    const testGetFilteredList = (service as any).getFilteredDataByManufacturerOrCategory('manufacturer', 'Belimo');
    const expectedGetFilteredList = [
      {
        stabiGUID: '1',
        manufacturer: 'Belimo',
      },
    ];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByCategory', () => {
    const testData = [
      {
        stabiGUID: '1',
        category: 'pipe',
      },
      {
        stabiGUID: '2',
        category: 'valve',
      },
    ];

    const spy = spyOn(service as any, 'getData').and.returnValues(testData);

    const testGetFilteredList = (service as any).getFilteredDataByManufacturerOrCategory('category', 'pipe');
    const expectedGetFilteredList = [
      {
        stabiGUID: '1',
        category: 'pipe',
      },
    ];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByInvalidValue', () => {
    const testData = [
      {
        stabiGUID: '1',
        category: 'pipe',
      },
      {
        stabiGUID: '2',
        category: 'valve',
      },
    ];

    const spy = spyOn(service as any, 'getData').and.returnValues(testData);

    const testGetFilteredList = (service as any).getFilteredDataByManufacturerOrCategory('invalidValue', 'pipe');

    expect(testGetFilteredList).toEqual(undefined);
    expect(spy).toHaveBeenCalledTimes(0);
  });

  it('getComponentGroupFilteredList', async () => {
    const testData = [
      {
        stabiGUID: '1',
        componentGroup: 'Pipes',
        productClass: 'Pipe',
      },
      {
        stabiGUID: '2',
        componentGroup: 'Valves',
        productClass: 'Valve',
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByComponentGroup').and.returnValues(testData);

    const testGetFilteredList = await service.getComponentGroupFilteredList('category', 'Pipes', '').toPromise();
    const expectedGetFilteredList = ['Pipe', 'Valve'];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByComponentGroup', () => {
    const testData = [
      {
        stabiGUID: '1',
        componentGroup: 'Pipes',
        productClass: 'Pipe',
      },
      {
        stabiGUID: '2',
        componentGroup: 'Valves',
        productClass: 'Valve',
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrCategory').and.returnValues(testData);

    const testGetFilteredList = (service as any).getFilteredDataByComponentGroup('category', '', 'Pipes');
    const expectedGetFilteredList = [
      {
        stabiGUID: '1',
        componentGroup: 'Pipes',
        productClass: 'Pipe',
      },
    ];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getProductClassFilteredList', async () => {
    const testData = [
      {
        stabiGUID: '1',
        productClass: 'Pipe',
        productType: 'Pipe Valve',
      },
      {
        stabiGUID: '2',
        productClass: 'Valve',
        productType: 'Ball Valve',
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByProductClass').and.returnValues(testData);

    const testGetFilteredList = await service.getProductClassFilteredList('category', 'Valve', '', '').toPromise();
    const expectedGetFilteredList = ['Pipe Valve', 'Ball Valve'];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByProductClass', () => {
    const testData = [
      {
        stabiGUID: '1',
        productClass: 'Pipe',
        productType: 'Pipe Valve',
      },
      {
        stabiGUID: '2',
        productClass: 'Valve',
        productType: 'Ball Valve',
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByComponentGroup').and.returnValues(testData);

    const testGetFilteredList = (service as any).getFilteredDataByProductClass('category', '', '', 'Valve');
    const expectedGetFilteredList = [
      {
        stabiGUID: '2',
        productClass: 'Valve',
        productType: 'Ball Valve',
      },
    ];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByProductType', async () => {
    const testData = [
      {
        stabiGUID: '1',
        productClass: 'Pipe',
        productType: 'Pipe Valve',
      },
      {
        stabiGUID: '2',
        productClass: 'Valve',
        productType: 'Ball Valve',
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByProductClass').and.returnValues(testData);

    const testGetFilteredList = await service
      .getFilteredDataByProductType('category', '', '', '', 'Ball Valve')
      .toPromise();
    const expectedGetFilteredList = [
      {
        stabiGUID: '2',
        productClass: 'Valve',
        productType: 'Ball Valve',
      },
    ];

    expect(testGetFilteredList).toEqual(expectedGetFilteredList);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
