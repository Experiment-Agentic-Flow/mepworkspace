/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ContentDataService } from './content-data.service';
import {
  ComponentPropertyPathConstants,
  PropertyConstants,
  FileResponse,
  ViewBodyFilter,
  FileItem,
} from '@hcworkspace/teklamep/shared/content-service';
import { AsyncSubject, of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { AdditionalFilter, FilterProperties, FilterValueType } from './models/filter-properties';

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

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getInitialData', async () => {
    const disciplineSpy = spyOn(service, 'getAllDisciplines').and.returnValue(Promise.resolve(['discipline']));
    const convertToFilterCategorySpy = spyOn(service as any, 'convertToFilterCategory').and.returnValue(
      mockedSearchFilter
    );
    const manufacturersSpy = spyOn(service, 'getAllManufacturers').and.returnValue(
      Promise.resolve([mockedSearchFilter])
    );

    const initialData = await service.getInitialData();

    expect(initialData.length).toBeGreaterThan(0);
    expect(disciplineSpy).toHaveBeenCalledTimes(1);
    expect(convertToFilterCategorySpy).toHaveBeenCalledTimes(1);
    expect(manufacturersSpy).toHaveBeenCalledTimes(1);
  });

  it('getComponentFiles', async () => {
    const fileIds = ['fileId1', 'fileId2'];
    spyOn((service as any).contentService, 'getFiles').and.callFake(() => {});

    service.getComponentFiles(fileIds);

    expect((service as any).contentService.getFiles).toHaveBeenCalledTimes(1);
    expect((service as any).contentService.getFiles).toHaveBeenCalledWith(fileIds);
  });

  it('getDisciplinesByComponentGroup', async () => {
    const componentGroup = 'componentGroup';
    const bodyFilters = 'bodyFilters';
    spyOn(service as any, 'getProductClassificationsItems').and.callFake(() => {});
    spyOn(service as any, 'createViewFilters').and.returnValue(bodyFilters);

    service.getDisciplinesByComponentGroup(componentGroup);

    expect((service as any).getProductClassificationsItems).toHaveBeenCalledTimes(1);
    expect((service as any).getProductClassificationsItems).toHaveBeenCalledWith(
      PropertyConstants.TradeDisciplines,
      bodyFilters
    );
    expect((service as any).createViewFilters).toHaveBeenCalledTimes(1);
    expect((service as any).createViewFilters).toHaveBeenCalledWith({
      additionalFilters: [],
      discipline: '',
      manufacturers: [],
      productType: '',
      componentGroup: componentGroup,
    });
  });

  it('getDisciplinesByProductType', async () => {
    const productType = 'productType';
    const bodyFilters = 'bodyFilters';
    spyOn(service as any, 'getProductClassificationsItems').and.callFake(() => {});
    spyOn(service as any, 'createViewFilters').and.returnValue(bodyFilters);

    service.getDisciplinesByProductType(productType);

    expect((service as any).getProductClassificationsItems).toHaveBeenCalledTimes(1);
    expect((service as any).getProductClassificationsItems).toHaveBeenCalledWith(
      PropertyConstants.TradeDisciplines,
      bodyFilters
    );
    expect((service as any).createViewFilters).toHaveBeenCalledTimes(1);
    expect((service as any).createViewFilters).toHaveBeenCalledWith({
      additionalFilters: [],
      discipline: '',
      manufacturers: [],
      productType: productType,
      componentGroup: '',
    });
  });

  it('getComponentGroupsByProductType', async () => {
    const productType = 'productType';
    const bodyFilters = 'bodyFilters';
    spyOn(service as any, 'getProductClassificationsItems').and.callFake(() => {});
    spyOn(service as any, 'createViewFilters').and.returnValue(bodyFilters);

    service.getComponentGroupsByProductType(productType);

    expect((service as any).getProductClassificationsItems).toHaveBeenCalledTimes(1);
    expect((service as any).getProductClassificationsItems).toHaveBeenCalledWith(
      PropertyConstants.ComponentGroup,
      bodyFilters
    );
    expect((service as any).createViewFilters).toHaveBeenCalledTimes(1);
    expect((service as any).createViewFilters).toHaveBeenCalledWith({
      additionalFilters: [],
      discipline: '',
      manufacturers: [],
      productType: productType,
      componentGroup: '',
    });
  });

  it('createView', async () => {
    const testFilterProperties: FilterProperties = {
      manufacturers: [],
      componentGroup: 'componentGroup',
      discipline: 'discipline',
      productType: 'productType',
      additionalFilters: [],
    };
    spyOn((service as any).contentService, 'getView').and.callFake(() => {});
    spyOn(service as any, 'createViewFilters').and.returnValue([]);

    service.createView(testFilterProperties);

    expect((service as any).contentService.getView).toHaveBeenCalledTimes(1);
    expect((service as any).contentService.getView).toHaveBeenCalledWith([]);
    expect((service as any).createViewFilters).toHaveBeenCalledTimes(1);
    expect((service as any).createViewFilters).toHaveBeenCalledWith(testFilterProperties);
  });

  it('getComponentById', async () => {
    const id = 'testId';
    spyOn((service as any).contentService, 'getProductById').and.callFake(() => {});

    service.getComponentById(id);

    expect((service as any).contentService.getProductById).toHaveBeenCalledTimes(1);
    expect((service as any).contentService.getProductById).toHaveBeenCalledWith(id);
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
    const disciplines = ['Piping'];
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

    const testGetAllManufacturers = await service.getAllManufacturers(disciplines);

    expect(testGetAllManufacturers.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('getManufacturerOrDisciplineFilteredList', async () => {
    const testData = ['Valves', 'Pipes', 'Accessories', 'Pipe Fittings'];

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrDiscipline').and.returnValue(
      Promise.resolve(testData)
    );

    const testGetFilteredList = await service.getManufacturerOrDisciplineFilteredList(['Manufacturer', 'Belimo']);
    expect(testGetFilteredList[1].filterValue).toEqual('Valves');
    expect(testGetFilteredList[0].filterValue).toEqual('Accessories');
    expect(testGetFilteredList.length).toBe(2);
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

  it('getPaginatedDataByFilters', async () => {
    const testData = {
      items: [
        {
          id: 'test_1',
          image: 'image.url',
          contributors: [
            {
              provider: 'stabi',
              files: [
                {
                  fileId: 'imageId1',
                },
                {
                  fileId: 'tirmbimId1',
                },
              ],
            },
          ],
        },
        {
          id: 'test_2',
          contributors: [
            {
              provider: 'stabi',
              files: [
                {
                  fileId: 'imageId2',
                },
                {
                  fileId: 'tirmbimId2',
                },
              ],
            },
          ],
        },
      ],
    };

    const file: FileResponse = {
      itemCount: 1,
      items: [
        {
          identifier: 'id',
          item: {
            downloadUrl: 'trimbimUrl',
            fileId: 'test',
            filePath: 'test.trb',
            md5: 'md51',
            size: 1,
          },
        },
      ],
      missingCount: 0,
      requestCount: 1,
    };

    const stabiContributors = {
      files: [{ filedId: 'test', filePath: 'test.trb' }],
    };

    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(undefined);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(testData));
    spyOn(service as any, 'getComponentFiles').and.returnValue(of(file));
    spyOn(service as any, 'getComponentContributors').and.returnValue(stabiContributors);

    const result = await service.getPaginatedDataByFilters(undefined, 1, 1);

    expect(result.data.length).toEqual(2);
    expect(result.data[0].displayText).toBeUndefined();
    expect(result.data[0].trimbimUrl).toEqual('trimbimUrl');
    expect((service as any).contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
    expect((service as any).getComponentFiles).toHaveBeenCalledTimes(2);
    expect((service as any).checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
  });

  it('getPaginatedDataByFilters - No geometry', async () => {
    const testData = {
      items: [
        {
          id: 'test_1',
          contributors: [
            {
              provider: 'stabi',
              files: [],
            },
          ],
        },
        {
          id: 'test_2',
          contributors: [
            {
              provider: 'stabi',
              files: [],
            },
          ],
        },
      ],
    };

    const file: FileResponse = {
      itemCount: 1,
      items: [
        {
          identifier: 'id',
          item: {
            downloadUrl: 'trimbimUrl',
            fileId: 'test',
            filePath: '',
            md5: 'md51',
            size: 1,
          },
        },
      ],
      missingCount: 0,
      requestCount: 1,
    };

    const stabiContributors = {
      files: [{ filedId: 'test', filePath: '' }],
    };

    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(undefined);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(testData));
    spyOn(service as any, 'getComponentFiles').and.returnValue(of(file));
    spyOn(service as any, 'getComponentContributors').and.returnValue(stabiContributors);
    spyOn(service, 'setImageAndTrimbim').and.callFake(() => {});

    const result = await service.getPaginatedDataByFilters(undefined, 1, 1);

    expect(result.data.length).toEqual(2);
    expect(result.data[0].displayText).toEqual('noGeometry');
    expect(result.data[0].trimbimUrl).toBeUndefined();
    expect((service as any).contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
    expect((service as any).getComponentFiles).toHaveBeenCalledTimes(2);
    expect((service as any).checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
    expect(service.setImageAndTrimbim).toHaveBeenCalledTimes(2);
  });

  it('getPaginatedDataByFilters - NoFiles', async () => {
    const testData = {
      items: [
        {
          id: 'test_1',
          contributors: [
            {
              provider: 'stabi',
              files: [],
            },
          ],
        },
        {
          id: 'test_2',
          contributors: [
            {
              provider: 'stabi',
              files: [],
            },
          ],
        },
      ],
    };

    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(undefined);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(testData));
    spyOn(service as any, 'getComponentFiles');

    const result = await service.getPaginatedDataByFilters(undefined, 1, 1);

    expect(result.data.length).toEqual(2);
    expect(result.data[0].image).toBeUndefined();
    expect(result.data[0].trimbimUrl).toBeUndefined();
    expect(result.data[0].displayText).toEqual('noGeometry');
    expect((service as any).contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
    expect((service as any).getComponentFiles).toHaveBeenCalledTimes(0);
    expect((service as any).checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
  });

  it('getPaginatedDataByFilters - WithCache', async () => {
    const testData = {
      items: [
        {
          id: 'test_1',
          image: 'image.url',
          trimbimUrl: 'trimbim.url',
          contributors: [
            {
              provider: 'stabi',
              files: [
                {
                  fileId: 'imageId1',
                },
                {
                  fileId: 'tirmbimId1',
                },
              ],
            },
          ],
        },
        {
          id: 'test_2',
          image: 'image.url',
          trimbimUrl: 'trimbim.url',
          contributors: [
            {
              provider: 'stabi',
              files: [
                {
                  fileId: 'imageId2',
                },
                {
                  fileId: 'tirmbimId2',
                },
              ],
            },
          ],
        },
      ],
    };

    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(testData);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.callFake(() => {});
    spyOn(service as any, 'getComponentFiles').and.callFake(() => {});

    const result = await service.getPaginatedDataByFilters(undefined, 1, 1);

    expect(result.data.length).toEqual(2);
    expect(result.data[0].displayText).toBeUndefined();
    expect((service as any).contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(0);
    expect((service as any).getComponentFiles).toHaveBeenCalledTimes(0);
    expect((service as any).checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
  });

  it('getPaginatedDataByFilters - NoResults', async () => {
    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(null);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(null));
    spyOn(service as any, 'getComponentFiles').and.callFake(() => {});

    const result = await service.getPaginatedDataByFilters(undefined, 1, 1);

    expect(result.data.length).toEqual(0);
    expect((service as any).contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
    expect((service as any).checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
    expect((service as any).getComponentFiles).toHaveBeenCalledTimes(0);
  });

  it('setImageAndTrimbim', () => {
    const fileItem: FileItem = {
      identifier: 'id',
      item: {
        downloadUrl: 'trimbimUrl',
        fileId: 'fileId1',
        filePath: 'somepath.trb',
        md5: 'md51',
        size: 1,
      },
    };
    const testFileResponse: FileResponse = {
      itemCount: 1,
      items: [fileItem, { ...fileItem, item: { ...fileItem.item, filePath: 'image.png', downloadUrl: 'imageUrl' } }],
      missingCount: 0,
      requestCount: 1,
    };

    const element: any = { id: 'someElement' };

    service.setImageAndTrimbim(testFileResponse, element);

    expect(element.image).toEqual('imageUrl');
    expect(element.trimbimUrl).toEqual('trimbimUrl');
  });

  it('setImageAndTrimbim - no files', () => {
    const testFileResponse: FileResponse = {
      itemCount: 1,
      items: [],
      missingCount: 0,
      requestCount: 1,
    };

    const element: any = { id: 'someElement' };

    service.setImageAndTrimbim(testFileResponse, element);

    expect(element.image).toEqual(undefined);
    expect(element.trimbimUrl).toEqual(undefined);
  });

  it('setImageAndTrimbim - null response', () => {
    const element: any = { id: 'someElement' };

    const elementCoppy: any = { ...element };

    service.setImageAndTrimbim(null, element);

    expect(element.image).not.toBeDefined();
    expect(element.trimbimUrl).not.toBeDefined();
    expect(element).toEqual(elementCoppy);
  });

  it('getAllManufacturersForFilters', async () => {
    const filters: FilterProperties = {
      componentGroup: 'componentGroup',
      discipline: 'discipline',
      manufacturers: [],
      productType: 'type',
      additionalFilters: [],
    };
    const expectedBodyFilters: ViewBodyFilter[] = [];
    const prodcutClassificationSpy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(
      new Promise(() => {})
    );
    const bodyFiltersSpy = spyOn(service as any, 'createViewFilters').and.returnValue(expectedBodyFilters);
    service.getAllManufacturersForFilters(filters);

    expect(bodyFiltersSpy).toHaveBeenCalledWith(filters);
    expect(prodcutClassificationSpy).toHaveBeenCalledWith(PropertyConstants.ManufacturerName, expectedBodyFilters);
  });

  it('getAllPropertyValues - diameter', async () => {
    const testData = [
      {
        id: 'test_1',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1Description: 'diameter1',
              },
            },
          },
        ],
      },
      {
        id: 'test_2',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1Description: 'diameter1',
              },
            },
          },
        ],
      },
      {
        id: 'test_3',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1Description: '',
              },
            },
          },
        ],
      },
      {
        id: 'test_4',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter2: 'diameter2',
              },
            },
          },
        ],
      },
      {
        id: 'test_5',
        contributors: [
          {
            provider: 'stabi2',
            data: {
              templateAttributes: {
                diameter2: 'diameter2',
              },
            },
          },
        ],
      },
    ];

    (service as any).componentsSubject = new AsyncSubject();
    (service as any).componentsSubject.next(testData);
    (service as any).componentsSubject.complete();

    const result = await service
      .getAllPropertyValues(ComponentPropertyPathConstants.diameter1DescriptionPath)
      .toPromise();

    expect(result.length).toEqual(2);
  });

  it('getAllPropertyValues - productSeries', async () => {
    const testData = [
      {
        id: 'test_1',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
              },
            },
          },
        ],
      },
      {
        id: 'test_2',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
              },
            },
          },
        ],
      },
      {
        id: 'test_3',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1Description: '',
              },
            },
          },
        ],
      },
      {
        id: 'test_4',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter2: 'diameter2',
              },
            },
          },
        ],
      },
      {
        id: 'test_5',
        contributors: [
          {
            provider: 'stabi2',
            data: {
              templateAttributes: {
                diameter2: 'diameter2',
              },
            },
          },
        ],
      },
    ];

    (service as any).componentsSubject = new AsyncSubject();
    (service as any).componentsSubject.next(testData);
    (service as any).componentsSubject.complete();

    const result = await service.getAllPropertyValues(ComponentPropertyPathConstants.productSeriesPath).toPromise();

    expect(result.length).toEqual(2);
  });

  it('getAllComponents', () => {
    const testData = [
      {
        id: 'test_1',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
              },
            },
          },
        ],
      },
      {
        id: 'test_2',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
              },
            },
          },
        ],
      },
      {
        id: 'test_3',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1Description: '',
              },
            },
          },
        ],
      },
      {
        id: 'test_4',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter2: 'diameter2',
              },
            },
          },
        ],
      },
      {
        id: 'test_5',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter2: 'diameter2',
              },
            },
          },
          {
            provider: 'stabi2',
            data: {
              templateAttributes: {
                diameter2: 'diameter2',
              },
            },
          },
        ],
      },
    ];

    const filters: FilterProperties = {
      componentGroup: 'componentGroup',
      discipline: 'discipline',
      manufacturers: [],
      productType: 'type',
      additionalFilters: [],
    };

    const expectedBodyFilters: ViewBodyFilter[] = [];
    ContentDataService.components.items = [{}];

    spyOn(service as any, 'createViewFilters').and.returnValue(expectedBodyFilters);
    spyOn(service as any, 'areFilterPropertiesEqual').and.returnValue(false);
    spyOn((service as any).contentService, 'getAllComponents').and.returnValue(of(testData));
    spyOn((service as any).componentsSubject, 'next');

    (service as any).getAllComponents(filters);

    expect(ContentDataService.components.items.length).toEqual(5);
    expect((service as any).contentService.getAllComponents).toHaveBeenCalledTimes(1);
    expect((service as any).contentService.getAllComponents).toHaveBeenCalledWith(expectedBodyFilters);
    expect(ContentDataService.components.items).toEqual(testData);
    expect(ContentDataService.components.filters).toEqual(filters);
    expect(ContentDataService.components.haveloaded).toBeTruthy();
    expect((service as any).componentsSubject.next).toHaveBeenCalledWith(ContentDataService.components.items);
  });

  it('getAllComponentsEqualFilters', () => {
    const testData = [
      {
        id: 'test_1',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
              },
            },
          },
        ],
      },
    ];

    const filters: FilterProperties = {
      componentGroup: 'componentGroup',
      discipline: 'discipline',
      manufacturers: [],
      productType: 'type',
      additionalFilters: [],
    };

    const expectedBodyFilters: ViewBodyFilter[] = [];
    ContentDataService.components.items = testData;

    spyOn(service as any, 'createViewFilters').and.returnValue(expectedBodyFilters);
    spyOn(service as any, 'areFilterPropertiesEqual').and.returnValue(true);
    spyOn((service as any).contentService, 'getAllComponents').and.callFake(() => {});
    spyOn((service as any).componentsSubject, 'next');

    (service as any).getAllComponents(filters);

    expect(ContentDataService.components.items.length).toEqual(1);
    expect((service as any).contentService.getAllComponents).toHaveBeenCalledTimes(0);
    expect(ContentDataService.components.items).toEqual(testData);
    expect(ContentDataService.components.haveloaded).toBeTruthy();
    expect((service as any).componentsSubject.next).toHaveBeenCalledWith(ContentDataService.components.items);
  });

  it('getProductClassificationsItems', async () => {
    const items = ['classification1', 'classification2', 'classification3'];

    const testData = {
      classifications: {
        items,
      },
    };

    const classifyBy = 'testClassify';

    const expectedBodyFilters: ViewBodyFilter[] = [];

    spyOn((service as any).contentService, 'getProductClassifications').and.returnValue(of(testData));
    const result = await (service as any).getProductClassificationsItems(classifyBy, expectedBodyFilters);

    expect(result).toEqual(items);
    expect((service as any).contentService.getProductClassifications).toHaveBeenCalledWith(
      classifyBy,
      expectedBodyFilters
    );
  });

  it('getProductClassificationsItemsWithDefaultBodyFilters', async () => {
    const items = ['classification1', 'classification2', 'classification3'];

    const testData = {
      classifications: {
        items,
      },
    };

    const classifyBy = 'testClassify';

    spyOn((service as any).contentService, 'getProductClassifications').and.returnValue(of(testData));
    const result = await (service as any).getProductClassificationsItems(classifyBy);

    expect(result).toEqual(items);
    expect((service as any).contentService.getProductClassifications).toHaveBeenCalledWith(classifyBy, []);
  });

  it('getProductClassificationsItemsNoResult', async () => {
    const testData = null;

    const classifyBy = 'testClassify';

    const expectedBodyFilters: ViewBodyFilter[] = [];

    spyOn((service as any).contentService, 'getProductClassifications').and.returnValue(of(testData));
    const result = await (service as any).getProductClassificationsItems(classifyBy, expectedBodyFilters);

    expect(result).toBeFalsy();
    expect((service as any).contentService.getProductClassifications).toHaveBeenCalledWith(
      classifyBy,
      expectedBodyFilters
    );
  });

  it('getFilteredDataByManufacturerOrDiscipline', async () => {
    const classificationProperty = 'getFilteredDataByManufacturerOrDiscipline';
    const disciplineOrManufacturer = 'disciplineOrManufacturer';
    const filterValue = 'filterValue';

    spyOn(service as any, 'getProductClassificationsItems');
    await (service as any).getFilteredDataByManufacturerOrDiscipline(
      classificationProperty,
      disciplineOrManufacturer,
      filterValue
    );

    expect((service as any).getProductClassificationsItems).toHaveBeenCalledTimes(0);
  });

  it('createViewFilters', async () => {
    const filters: FilterProperties = {
      componentGroup: 'componentGroup',
      discipline: 'discipline',
      manufacturers: ['manufacturer'],
      productType: 'type',
      additionalFilters: [],
    };

    const result = await (service as any).createViewFilters(filters);

    expect(result.find((item) => item.property === PropertyConstants.ManufacturerName).values).toEqual(
      filters.manufacturers
    );
    expect(result.find((item) => item.property === PropertyConstants.TradeDisciplines).values).toEqual([
      filters.discipline,
    ]);
    expect(result.find((item) => item.property === PropertyConstants.ComponentGroup).values).toEqual([
      filters.componentGroup,
    ]);
    expect(result.find((item) => item.property === PropertyConstants.ProductType).values).toEqual([
      filters.productType,
    ]);
  });

  it('createViewFiltersWithEmptyFilters', async () => {
    const filters: FilterProperties = {
      componentGroup: '',
      discipline: '',
      manufacturers: [],
      productType: '',
      additionalFilters: [],
    };

    const result = await (service as any).createViewFilters(filters);

    expect(result.length).toEqual(0);
  });

  [
    {
      filters: [
        new AdditionalFilter(
          PropertyConstants.productSeries,
          PropertyConstants.stabiFilterProductSeries,
          { path: 'path', contributorName: 'stabi' },
          FilterValueType.Standard,
          'Series1'
        ),
        new AdditionalFilter(
          PropertyConstants.diameter1Description,
          PropertyConstants.stabiFilterDiameter1Description,
          { path: 'path', contributorName: 'stabi' },
          FilterValueType.Standard,
          ['diameter1', 'diameter2']
        ),
      ],
    },
    {
      filters: [
        new AdditionalFilter(
          PropertyConstants.productSeries,
          PropertyConstants.stabiFilterProductSeries,
          { path: 'path', contributorName: 'stabi' },
          FilterValueType.Standard,
          ['Series1']
        ),
        new AdditionalFilter(
          PropertyConstants.diameter1Description,
          PropertyConstants.stabiFilterDiameter1Description,
          { path: 'path', contributorName: 'stabi' },
          FilterValueType.Standard,
          'diameter1'
        ),
        new AdditionalFilter(
          PropertyConstants.productSeries,
          PropertyConstants.stabiFilterProductSeries,
          { path: 'path', contributorName: 'stabi' },
          FilterValueType.Standard,
          []
        ),
      ],
    },
  ].forEach((args) =>
    it('createComponentFilters', async () => {
      const filters: FilterProperties = {
        componentGroup: 'componentGroup',
        discipline: 'discipline',
        manufacturers: ['manufacturer'],
        productType: 'type',
        additionalFilters: args.filters,
      };

      const result = await (service as any).createComponentFilters(filters);

      expect(result.length).toEqual(2);
    })
  );

  it('createComponentFiltersWithEmptyFilters', async () => {
    const filters: FilterProperties = {
      componentGroup: '',
      discipline: '',
      manufacturers: [],
      productType: '',
      additionalFilters: [],
    };

    const result = await (service as any).createComponentFilters(filters);

    expect(result.length).toEqual(0);
  });

  using
    .cases(
      [
        undefined,
        {
          componentGroup: '',
          discipline: '',
          manufacturers: [],

          productType: '',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: '',

          discipline: '',
          manufacturers: [],

          productType: '',
          additionalFilters: [],
        },
        undefined,
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [
            { name: 'diameter', value: '20' },
            { name: 'productSeries', value: ['R20', 'R60'] },
          ],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [
            { name: 'diameter', value: '20' },
            { name: 'productSeries', value: ['R20', 'R60'] },
          ],
        },
        true,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo', 'Belimo2'],

          productType: 'Valve',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        {
          componentGroup: '',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [{ name: 'diameter', value: '20' }],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [{ name: 'diameter', value: '30' }],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        {
          componentGroup: 'componentGroup',

          discipline: '',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: [],

          productType: 'Valve',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: [],

          productType: 'Valve',
          additionalFilters: [],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [{ name: 'diameter', value: '30' }],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [{ name: 'diameter', value: '30' }],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: '',
          additionalFilters: [],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [{ name: 'diameter2', value: '31' }],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [{ name: 'diameter', value: '30' }],
        },
        false,
      ]
    )
    .it('areFilterPropertiesEqual', (firstFilter, secondFilter, expectedResult) => {
      const result = (service as any).areFilterPropertiesEqual(firstFilter, secondFilter);

      expect(result).toEqual(expectedResult);
    });

  it('checkPaginatedDataInCache - not found in cache', async () => {
    ContentDataService.components.haveloaded = false;
    const result = (service as any).checkPaginatedDataInCache(undefined, 1, 1);

    expect(result).toBeUndefined();
  });

  it('checkPaginatedDataInCache', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          manufacturerName: 'manufacturer',
          componentGroup: 'componentGroup',
          type: 'type',
          tradeDisciplines: 'discipline',
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
                diameter1Description: 'diameter',
                pressureStage: 2,
              },
            },
          },
        ],
      },
      {
        id: 'test_2',
        product: {
          manufacturerName: 'manufacturer',
          componentGroup: 'componentGroup',
          type: 'type',
          tradeDisciplines: 'discipline',
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
                diameter1Description: 'diameter',
                pressureStage: 1,
              },
            },
          },
        ],
      },
      {
        id: 'test_3',
        product: {
          manufacturerName: 'manufacturer',
          componentGroup: 'componentGroup',
          type: 'type',
          tradeDisciplines: 'discipline',
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
                diameter1Description: 'diameter',
                pressureStage: 3,
              },
            },
          },
        ],
      },
    ];

    const filters: FilterProperties = {
      componentGroup: 'componentGroup',
      discipline: 'discipline',
      manufacturers: ['manufacturer'],
      productType: 'type',
      additionalFilters: [
        new AdditionalFilter(
          PropertyConstants.productSeries,
          PropertyConstants.productSeries,
          ComponentPropertyPathConstants.productSeriesPath,
          FilterValueType.Standard,
          'productSeries'
        ),
        new AdditionalFilter(
          PropertyConstants.diameter1Description,
          PropertyConstants.stabiFilterDiameter1Description,
          ComponentPropertyPathConstants.diameter1DescriptionPath,
          FilterValueType.Standard,
          ['diameter']
        ),
        new AdditionalFilter(
          PropertyConstants.pressureStage,
          'pressureStageFilter',
          ComponentPropertyPathConstants.pressureStagePath,
          FilterValueType.Range,
          ['2', '3']
        ),
        new AdditionalFilter(
          PropertyConstants.pressureStage,
          'pressureStageFilter',
          ComponentPropertyPathConstants.pressureStagePath
        ),
      ],
    };

    ContentDataService.components.haveloaded = true;
    ContentDataService.components.items = testData;

    const result = (service as any).checkPaginatedDataInCache(filters, 1, 3);

    expect(result.items.length).toEqual(2);
    expect(result.items[0]).toEqual(testData[0]);
    expect(result.items[1]).toEqual(testData[2]);
  });

  it('checkPaginatedDataInCache - minimum filters', async () => {
    const testData = [
      {
        id: 'test_1',
        product: {
          manufacturerName: 'manufacturer',
          componentGroup: 'componentGroup',
          type: 'type',
          tradeDisciplines: 'discipline',
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                productSeries: 'productSeries',
                diameter1Description: 'diameter',
              },
            },
          },
        ],
      },
    ];

    const filters: FilterProperties = {
      componentGroup: 'componentGroup',
      discipline: '',
      manufacturers: [],
      productType: 'type',
      additionalFilters: [],
    };

    ContentDataService.components.haveloaded = true;
    ContentDataService.components.items = testData;

    const result = (service as any).checkPaginatedDataInCache(filters, 1, 1);

    expect(result.items.length).toEqual(1);
    expect(result.items[0]).toEqual(testData[0]);
  });

  it('getProperty', () => {
    const testData = {
      product: {
        manufacturerName: 'manufacturer',
      },
      contributors: [
        {
          provider: 'stabi',
          data: {
            templateAttributes: {
              productSeries: 'series',
              diameter1Description: 'diameter',
            },
          },
        },
      ],
    };

    const result1 = service.getProperty(testData, ComponentPropertyPathConstants.ManufacturerNamePath);
    const result2 = service.getProperty(testData, ComponentPropertyPathConstants.productSeriesPath);

    expect(result1).toEqual('manufacturer');
    expect(result2).toEqual('series');
  });
});
