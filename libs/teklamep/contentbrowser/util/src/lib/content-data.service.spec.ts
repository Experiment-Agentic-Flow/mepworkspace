/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentDataService } from './content-data.service';
import { PropertyConstants } from 'libs/teklamep/shared/content-service/src/lib/util/property-constants';

describe('ContentDataService', () => {
  let service: ContentDataService;

  const mockedSearchFilter = {
    filterKey: 'categories',
    filterHeading: 'category',
    filterValue: 'categories',
    hasChildren: true,
    id: 'category_id',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContentDataService, { provide: 'topazV3ApiUrl', useValue: 'mockedURL' }],
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(ContentDataService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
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

    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(Promise.resolve(testData));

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
    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(Promise.resolve(testData));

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

    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByManufacturerOrDiscipline(
      PropertyConstants.ManufacturerName,
      'Manufacturer',
      'Belimo',
      []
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

    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(Promise.resolve(testData));

    const testGetFilteredList = await (service as any).getFilteredDataByManufacturerOrDiscipline(
      PropertyConstants.TradeDisciplines,
      'Discipline',
      'Piping',
      []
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

    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValues(testData);

    const testGetFilteredList = (service as any).getFilteredDataByManufacturerOrDiscipline(
      '',
      'invalidValue',
      'pipe',
      []
    );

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

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrDiscipline').and.returnValue(
      Promise.resolve(testData)
    );

    const testGetFilteredList = await service.getComponentGroupFilteredList(['category', 'Pipes', '']);

    expect(testGetFilteredList.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
