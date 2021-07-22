/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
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
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContentDataService, { provide: 'topazV3ConsumerUrl', useValue: 'mockedURL' }],
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(ContentDataService);
    httpClient = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getData', async () => {
    const mockedResponse = {
      items: ['testItem_1', 'testItem_2'],
    };
    const requestSpy = spyOn(httpClient, 'get').and.returnValue(of(mockedResponse));
    const request = await service.getData();

    expect(request).toBeDefined();
    expect(requestSpy).toHaveBeenCalledTimes(1);
  });

  it('getInitialData', async () => {
    const disciplineSpy = spyOn(service, 'getAllDisciplines').and.returnValue(Promise.resolve([mockedSearchFilter]));
    const manufacturersSpy = spyOn(service, 'getAllManufacturers').and.returnValue(
      Promise.resolve([mockedSearchFilter])
    );

    const initialData = await service.getInitialData();

    expect(initialData.length).toBeGreaterThan(0);
    expect(disciplineSpy).toHaveBeenCalledTimes(1);
    expect(manufacturersSpy).toHaveBeenCalledTimes(1);
  });

  it('getAllDisciplines', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          tradeDisciplines: 'Piping',
        },
      },
      {
        id: 'test_1',
        product: {
          tradeDisciplines: 'Ventilation',
        },
      },
    ];

    const spy = spyOn(service, 'getData').and.returnValue(Promise.resolve(testData));

    const testGetAllDisciplines = await service.getAllDisciplines();

    expect(testGetAllDisciplines.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getAllManufacturers', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          manufacturerName: 'Belimo',
        },
      },
      {
        id: 'test_1',
        product: {
          manufacturerName: 'Unknown',
        },
      },
    ];
    const spy = spyOn(service, 'getData').and.returnValue(Promise.resolve(testData));

    const testGetAllManufacturers = await service.getAllManufacturers();

    expect(testGetAllManufacturers.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getManufacturerOrDisciplineFilteredList', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          manufacturerName: 'Belimo',
        },
      },
      {
        id: 'test_1',
        product: {
          manufacturerName: 'Grunduf',
        },
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrDiscipline').and.returnValue(
      Promise.resolve(testData)
    );

    const testGetFilteredList = await service.getManufacturerOrDisciplineFilteredList(['Manufacturer', 'Belimo']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByManufacturer', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          manufacturerName: 'Belimo',
        },
      },
      {
        id: 'test_1',
        product: {
          manufacturerName: 'Unknown',
        },
      },
    ];

    const spy = spyOn(service as any, 'getData').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByManufacturerOrDiscipline(
      'Manufacturer',
      'Belimo'
    );

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByDiscipline', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          tradeDisciplines: 'Piping',
        },
      },
      {
        id: 'test_1',
        product: {
          tradeDisciplines: 'Ventilation',
        },
      },
    ];

    const spy = spyOn(service as any, 'getData').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByManufacturerOrDiscipline(
      'Discipline',
      'Piping'
    );

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByInvalidValue', () => {
    const testData = [
      {
        stabiGUID: '1',
        product: {
          category: 'pipe',
        },
      },
      {
        stabiGUID: '2',
        product: {
          category: 'valve',
        },
      },
    ];

    const spy = spyOn(service as any, 'getData').and.returnValues(testData);

    const testGetFilteredList = (service as any).getFilteredDataByManufacturerOrDiscipline('invalidValue', 'pipe');

    expect(testGetFilteredList).toEqual(undefined);
    expect(spy).toHaveBeenCalledTimes(0);
  });

  it('getComponentGroupFilteredList', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          componentGroup: 'Pipes',
        },
      },
      {
        id: 'test_2',
        product: {
          componentGroup: 'Valves',
        },
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByComponentGroup').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await service.getComponentGroupFilteredList(['category', 'Pipes', '']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByComponentGroup', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          componentGroup: 'Pipes',
        },
      },
      {
        id: 'test_2',
        product: {
          componentGroup: 'Valves',
        },
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrDiscipline').and.returnValue(
      Promise.resolve(testData)
    );

    const testGetFilteredList = await (service as any).getFilteredDataByComponentGroup('category', '', 'Pipes');

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getFilteredDataByProductType', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          productType: 'Ball Valve',
        },
      },
      {
        id: 'test_2',
        product: {
          productType: 'Valves',
        },
      },
    ];

    const spy = spyOn(service as any, 'getFilteredDataByComponentGroup').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await service.getFilteredDataByProductType(['category', '', '', 'Ball Valve']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
