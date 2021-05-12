/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing'
import { ContentDataService } from './content-data.service';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';

describe('ContentDataService', () => {
  let service: ContentDataService;
  let httpClient: HttpClient;

  const mockedSearchFilter = {
    filterKey: 'categories',
    filterHeading: 'category',
    filterValue: 'categories',
    hasChildren: true,
    id: 'category_id',
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentDataService,
        { provide: 'topazV3ConsumerUrl', useValue: 'mockedURL'}
      ],
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(ContentDataService);
    httpClient = TestBed.inject(HttpClient);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getData', async () => {
    const mockedResponse = {
      items: ['testItem_1', 'testItem_2']
    }
    const requestSpy = spyOn(httpClient, 'get').and.returnValue(of(mockedResponse));
    const request = await service.getData();

    console.log(request);

    expect(request).toBeDefined();
    expect(requestSpy).toHaveBeenCalledTimes(1);
  });

  it('getInitialData', async () => {
    const categoriesSpy = spyOn(service, 'getAllCategories').and.returnValue(Promise.resolve([mockedSearchFilter]));
    const manufacturersSpy = spyOn(service, 'getAllManufacturers').and.returnValue(Promise.resolve([mockedSearchFilter]));

    const initialData = await service.getInitialData();

    expect(initialData.length).toBeGreaterThan(0);
    expect(categoriesSpy).toHaveBeenCalledTimes(1);
    expect(manufacturersSpy).toHaveBeenCalledTimes(1);
  });

  it('getAllCategories', async () => {

    const spy = spyOn(service, 'getData').and.returnValue(Promise.resolve([mockedSearchFilter]));

    const testGetAllCategories = await service.getAllCategories();

    expect(testGetAllCategories.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getAllManufacturers', async () => {
    const spy = spyOn(service, 'getData').and.returnValue(Promise.resolve([mockedSearchFilter]));

    const testGetAllManufacturers = await service.getAllManufacturers();

    expect(testGetAllManufacturers.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getManufacturerOrCategoryFilteredList', async () => {
    const testData = ['Belimo', 'Grunduf']

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrCategory').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await service
      .getManufacturerOrCategoryFilteredList(['Manufacturer', 'Belimo']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByManufacturer', async () => {
    const testData = [
      {
        id: 'test_1',
        manufacturerName: 'Belimo'
      },
      {
        id: 'test_1',
        manufacturerName: 'Unknown'
      }
    ]

    const spy = spyOn(service as any, 'getData').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByManufacturerOrCategory('Manufacturer', 'Belimo');

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByCategory', async () => {
    const testData = [
      {
        id: "test_1",
        componentGroup: 'Pipe'
      },
      {
        id: "test_1",
        componentGroup: 'Valve'
      }
    ]

    const spy = spyOn(service as any, 'getData').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByManufacturerOrCategory('Category', 'Pipe');

    expect(testGetFilteredList.length).toBeGreaterThan(0);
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
    const testData = ['Pipes', 'Valves'];

    const spy = spyOn(service as any, 'getFilteredDataByComponentGroup').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await service.getComponentGroupFilteredList(['category', 'Pipes', '']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByComponentGroup', async () => {
    const testData = [
      {
        id: "test_1",
        componentGroup: "Pipes"
      },
      {
        id: 'test_2',
        componentGroup: "Valves"
      }
    ]

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrCategory').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByComponentGroup('category', '', 'Pipes');

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getProductClassFilteredList', async () => {
    const testData = [ 'Pipe Valve','Ball Valve'];

    const spy = spyOn(service as any, 'getFilteredDataByProductClass').and.returnValues(Promise.resolve(testData));

    const testGetFilteredList = await service.getProductClassFilteredList(['category', 'Valve', '', '']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByProductClass', async () => {
    const testData = ['Pipe Valve', 'Ball Valve'];

    const spy = spyOn(service as any, 'getFilteredDataByComponentGroup').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByProductClass(['category', '', '', 'Valve']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByProductType', async () => {
    const testData = [
      {
        id: "test_1",
        productType: "Ball Valve"
      },
      {
        id: 'test_2',
        productType: "Valves"
      }
    ]

    const spy = spyOn(service as any, 'getFilteredDataByProductClass').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await service.getFilteredDataByProductType(['category', '', '', '', 'Ball Valve']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
