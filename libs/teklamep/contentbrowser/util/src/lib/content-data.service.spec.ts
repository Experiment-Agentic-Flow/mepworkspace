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

  it('should spy on getData', () => {
    const testDataList = (service.dataList = 'Test Data List');
    const testServiceCall = service.getData();

    expect(testServiceCall).toBe(testDataList);
  });

  it('should spy on getAllCategories', () => {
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

  it('should spy on getAllManufacturers', () => {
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

  it('should spy on getManufacturerOrCategoryFilteredList', async () => {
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

  it('should spy on getFilteredDataByManufacturerOrCategory', () => {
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

  it('should spy on getComponentGroupFilteredList', async () => {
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

  it('should spy on getFilteredDataByComponentGroup', () => {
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

  it('should spy on getProductClassFilteredList', async () => {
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

  it('should spy on getFilteredDataByProductClass', () => {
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

  it('should spy on getFilteredDataByProductType', async () => {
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
