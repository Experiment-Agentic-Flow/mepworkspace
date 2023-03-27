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
import { AsyncSubject, EMPTY, of } from 'rxjs';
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
      providers: [
        ContentDataService,
        { provide: 'topazV3ApiUrl', useValue: 'mockedURL' },
        { provide: 'predefinedServiceUrl', useValue: 'mockedURL' },
      ],
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(ContentDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getInitialData', () => {
    const disciplineSpy = spyOn(service, 'getAllDisciplines').and.returnValue(of(['discipline']));
    const convertToFilterCategorySpy = spyOn(service as any, 'convertToFilterCategory').and.returnValue(
      mockedSearchFilter
    );
    const manufacturersSpy = spyOn(service, 'getAllManufacturers').and.returnValue(of([mockedSearchFilter]));

    service.getInitialData().subscribe((result) => {
      expect(result.length).toBeGreaterThan(0);
      expect(convertToFilterCategorySpy).toHaveBeenCalledTimes(1);
      expect(manufacturersSpy).toHaveBeenCalledTimes(1);
      expect(disciplineSpy).toHaveBeenCalledTimes(1);
    });
  });

  [
    {
      returnGetFiles: {
        itemCount: 1,
        missingCount: 1,
        requestCount: 1,
        items: [],
      },
    },
    {
      returnGetFiles: undefined,
    },
  ].forEach((testCase) => {
    it('getComponentFiles', () => {
      const fileIds = ['fileId1', 'fileId2'];

      spyOn((service as any).contentService, 'getFiles').and.returnValue(of(testCase.returnGetFiles));

      service.getComponentFiles(fileIds).subscribe((result) => {
        expect((service as any).contentService.getFiles).toHaveBeenCalledTimes(1);
        expect((service as any).contentService.getFiles).toHaveBeenCalledWith(fileIds);
        expect(result).toBe(testCase.returnGetFiles);
      });
    });
  });

  [
    {
      returnGetDisciplineByComponent: 'testResult',
    },
    {
      returnGetDisciplineByComponent: undefined,
    },
  ].forEach((testCase) => {
    it('getDisciplinesByComponentGroup', () => {
      const componentGroup = 'componentGroup';
      const bodyFilters = 'bodyFilters';
      spyOn(service as any, 'getProductClassificationsItems').and.returnValue(
        of(testCase.returnGetDisciplineByComponent)
      );
      spyOn(service as any, 'createViewFilters').and.returnValue(bodyFilters);

      service.getDisciplinesByComponentGroup(componentGroup).subscribe((result) => {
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
        expect(result).toBe(testCase.returnGetDisciplineByComponent);
      });
    });
  });

  [
    {
      returGetDisciplinesByProductType: 'testResult',
    },
    {
      returGetDisciplinesByProductType: undefined,
    },
  ].forEach((testCase) => {
    it('getDisciplinesByProductType', () => {
      const productType = 'productType';
      const bodyFilters = 'bodyFilters';
      spyOn(service as any, 'getProductClassificationsItems').and.returnValue(
        of(testCase.returGetDisciplinesByProductType)
      );
      spyOn(service as any, 'createViewFilters').and.returnValue(bodyFilters);

      service.getDisciplinesByProductType(productType).subscribe((result) => {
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
        expect(result).toBe(testCase.returGetDisciplinesByProductType);
      });
    });
  });

  [
    {
      returnGetComponentGroupsByProductType: 'testResult',
    },
    {
      returnGetComponentGroupsByProductType: undefined,
    },
  ].forEach((testCase) => {
    it('getComponentGroupsByProductType', () => {
      const productType = 'productType';
      const bodyFilters = 'bodyFilters';
      spyOn(service as any, 'getProductClassificationsItems').and.returnValue(
        of(testCase.returnGetComponentGroupsByProductType)
      );
      spyOn(service as any, 'createViewFilters').and.returnValue(bodyFilters);

      service.getComponentGroupsByProductType(productType).subscribe((result) => {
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
        expect(result).toBe(testCase.returnGetComponentGroupsByProductType);
      });
    });
  });

  [
    {
      returnView: 'testResult',
    },
    {
      returnView: undefined,
    },
  ].forEach((testCase) => {
    it('createView', () => {
      const testFilterProperties: FilterProperties = {
        manufacturers: [],
        componentGroup: 'componentGroup',
        discipline: 'discipline',
        productType: 'productType',
        additionalFilters: [],
      };
      spyOn((service as any).contentService, 'getView').and.returnValue(of(testCase.returnView));
      spyOn(service as any, 'createViewFilters').and.returnValue([]);

      service.createView(testFilterProperties).subscribe((result) => {
        expect((service as any).contentService.getView).toHaveBeenCalledTimes(1);
        expect((service as any).contentService.getView).toHaveBeenCalledWith([]);
        expect((service as any).createViewFilters).toHaveBeenCalledTimes(1);
        expect((service as any).createViewFilters).toHaveBeenCalledWith(testFilterProperties);
        expect(result).toBe(testCase.returnView);
      });
    });
  });

  [
    {
      returnComponent: undefined,
    },
    {
      returnComponent: 'test',
    },
  ].forEach((testCase) => {
    it('getComponentById return EMPTY', () => {
      const id = 'testId';
      spyOn((service as any).contentService, 'getProductById').and.returnValue(of(testCase.returnComponent));

      service.getComponentById(id).subscribe((result) => {
        expect((service as any).contentService.getProductById).toHaveBeenCalledTimes(1);
        expect((service as any).contentService.getProductById).toHaveBeenCalledWith(id);
        expect(result).toBe(testCase.returnComponent);
      });
    });
  });

  it('getAllDisciplines', () => {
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

    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(of(testData));

    service.getAllDisciplines().subscribe((testGetAllDisciplines) => {
      expect(testGetAllDisciplines.length).toBeGreaterThan(0);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('getAllManufacturers', () => {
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
    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(of(testData));

    service.getAllManufacturers(disciplines).subscribe((testGetAllManufacturers) => {
      expect(testGetAllManufacturers.length).toBeGreaterThan(0);
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  it('getManufacturerOrDisciplineFilteredList', () => {
    const testData = ['Valves', 'Pipes', 'Accessories', 'Pipe Fittings'];

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrDiscipline').and.returnValue(of(testData));

    // why before the filterValues from the testGetFilterList it was not sorted alphabetic?
    // verify if on stg are ascending order

    service.getManufacturerOrDisciplineFilteredList(['Manufacturer', 'Belimo']).subscribe((testGetFilteredList) => {
      expect(testGetFilteredList[0].filterValue).toEqual('Accessories');
      expect(testGetFilteredList[1].filterValue).toEqual('Valves');
      expect(testGetFilteredList.length).toBe(2);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('getFilteredDataByManufacturer', () => {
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

    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(of(testData));

    (service as any)
      .getFilteredDataByManufacturerOrDiscipline(PropertyConstants.ManufacturerName, 'Manufacturer', 'Belimo', [])
      .subscribe((testGetFilteredList) => {
        expect(testGetFilteredList.length).toBeGreaterThan(0);
        expect(spy).toHaveBeenCalledTimes(1);
      });
  });

  it('getFilteredDataByDiscipline', () => {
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
    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValue(of(testData));

    (service as any)
      .getFilteredDataByManufacturerOrDiscipline(PropertyConstants.TradeDisciplines, 'Discipline', 'Piping', [])
      .subscribe((testGetFilteredList) => {
        expect(testGetFilteredList.length).toBeGreaterThan(0);
        expect(spy).toHaveBeenCalledTimes(1);
      });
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

    const spy = spyOn(service as any, 'getProductClassificationsItems').and.returnValues(of(testData));

    (service as any)
      .getFilteredDataByManufacturerOrDiscipline('', 'invalidValue', 'pipe', [])
      .subscribe((testGetFilteredList) => {
        expect(testGetFilteredList).toEqual(undefined);
        expect(spy).toHaveBeenCalledTimes(0);
      });
  });

  it('getComponentGroupFilteredList', () => {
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

    const spy = spyOn(service as any, 'getFilteredDataByManufacturerOrDiscipline').and.returnValue(of(testData));

    service.getComponentGroupFilteredList(['category', 'Pipes', '']).subscribe((testGetFilteredList) => {
      expect(testGetFilteredList.length).toBeGreaterThan(0);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  [
    {
      data: { trimbnail: 'trimbnailUrl', thumbnail: 'thumbnailUrl' },
      expectedElement: { image: 'thumbnailUrl', trimbimUrl: 'trimbnailUrl', displayText: undefined },
      expectedReturnValue: true,
    },
    {
      data: undefined,
      expectedElement: { image: undefined, trimbimUrl: undefined, displayText: 'noGeometry' },
      expectedReturnValue: false,
    },
  ].forEach((testCase) => {
    it('setMateriaImageAndGeometry', () => {
      const element = { image: undefined, trimbimUrl: undefined, displayText: 'noGeometry' };
      const materiaContributors = { data: testCase.data };
      spyOn((service as any).contentService, 'getComponentContributors').and.returnValue(materiaContributors);

      const returnValue = service.setMateriaImageAndGeometry(element);

      expect(element).toEqual(testCase.expectedElement);
      expect(returnValue).toEqual(testCase.expectedReturnValue);
    });
  });

  it('setMateriaImageAndGeometry - undefined', () => {
    const element = { image: undefined, trimbimUrl: undefined, displayText: 'noGeometry' };
    const materiaContributors = undefined;
    spyOn((service as any).contentService, 'getComponentContributors').and.returnValue(materiaContributors);

    service.setMateriaImageAndGeometry(element);

    expect(element.image).toEqual(undefined);
    expect(element.trimbimUrl).toEqual(undefined);
    expect(element.displayText).toEqual('noGeometry');
  });

  [
    {
      stabiFiles: [
        { fileId: 'id1', filePath: 'trimbim.trb' },
        { fileId: 'id2', filePath: 'image.png' },
      ],
      filePath: 'trimbim.trb',
      fileIdentifier1: 'id1',
      fileIdentifier2: 'id2',
      expectedImage: 'imageUrl',
      expectedTrimbim: 'trimbimUrl',
      expectedDisplayText: undefined,
      expectedGetComponentFilesCalls: 1,
    },
    {
      stabiFiles: [],
      filePath: 'trimbim.trb',
      fileIdentifier1: 'id3',
      fileIdentifier2: 'id4',
      expectedImage: undefined,
      expectedTrimbim: undefined,
      expectedDisplayText: 'noGeometry',
      expectedGetComponentFilesCalls: 0,
    },
    {
      stabiFiles: [
        { fileId: 'id1', filePath: 'trimbim.exe' },
        { fileId: 'id2', filePath: 'image.png' },
      ],
      filePath: 'trimbim.exe',
      fileIdentifier1: 'id3',
      fileIdentifier2: 'id4',
      expectedImage: undefined,
      expectedTrimbim: undefined,
      expectedDisplayText: 'noGeometry',
      expectedGetComponentFilesCalls: 1,
    },
  ].forEach((testCase) => {
    it('setStabiImageAndGeometry', () => {
      const element = { image: undefined, trimbimUrl: undefined, displayText: 'noGeometry' };
      const stabiContributors = {
        files: testCase.stabiFiles,
      };

      const fileResponse: FileResponse = {
        itemCount: 2,
        items: [
          {
            identifier: testCase.fileIdentifier1,
            item: { downloadUrl: 'trimbimUrl', filePath: testCase.filePath, fileId: 'fileId1', md5: 'md51', size: 1 },
          },
          {
            identifier: testCase.fileIdentifier2,
            item: { downloadUrl: 'imageUrl', filePath: 'image.png', fileId: 'fileId2', md5: 'md52', size: 1 },
          },
        ],
        missingCount: 0,
        requestCount: 2,
      };
      spyOn((service as any).contentService, 'getComponentContributors').and.returnValue(stabiContributors);
      spyOn(service, 'getComponentFiles').and.returnValue(of(fileResponse));

      service.setStabiImageAndGeometry(element);

      expect((service as any).contentService.getComponentContributors).toHaveBeenCalledTimes(1);
      expect(service.getComponentFiles).toHaveBeenCalledTimes(testCase.expectedGetComponentFilesCalls);
      expect(element.image).toEqual(testCase.expectedImage);
      expect(element.trimbimUrl).toEqual(testCase.expectedTrimbim);
      expect(element.displayText).toBe(testCase.expectedDisplayText);
    });
  });

  it('setStabiImageAndGeometry - noFilesProperty', () => {
    const element = { image: undefined, trimbimUrl: undefined, displayText: 'noGeometry' };
    const stabiContributors = {};

    spyOn((service as any).contentService, 'getComponentContributors').and.returnValue(stabiContributors);
    spyOn(service, 'getComponentFiles');

    service.setStabiImageAndGeometry(element);

    expect((service as any).contentService.getComponentContributors).toHaveBeenCalledTimes(1);
    expect(service.getComponentFiles).toHaveBeenCalledTimes(0);
  });

  [
    {
      stabiMembers: {
        trimbimUrl: 'defined',
        image: 'defined',
        displayText: undefined,
      },

      materiaMembers: {
        trimbimUrl: undefined,
        image: undefined,
        displayText: 'noGeometry',
      },
      materiaReturnValue: false,
    },
    {
      stabiMembers: {
        trimbimUrl: undefined,
        image: undefined,
        displayText: 'noGeometry',
      },
      materiaMembers: {
        trimbimUrl: 'defined',
        image: 'defined',
        displayText: undefined,
      },
      materiaReturnValue: true,
    },
  ].forEach((testCase) => {
    it('setImageAndGeometry', () => {
      const element = { image: undefined, trimbimUrl: undefined, displayText: 'noGeometry' };
      const expectedElement = { trimbimUrl: 'defined', image: 'defined', displayText: undefined };
      spyOn(service as any, 'setStabiImageAndGeometry').and.callFake((entity: any) => {
        Object.assign(entity, testCase.stabiMembers);
      });
      spyOn(service as any, 'setMateriaImageAndGeometry').and.callFake((entity: any) => {
        Object.assign(entity, testCase.materiaMembers);
        return testCase.materiaReturnValue;
      });

      service.setImageAndGeometry(element);

      expect(element).toEqual(expectedElement);
    });
  });

  // fit('getPaginatedDataByFilters', () => {
  //   const testData = {
  //     items: [
  //       {
  //         id: 'test_1',
  //         image: 'image.url',
  //         contributors: [
  //           {
  //             provider: 'stabi',
  //             files: [
  //               {
  //                 fileId: 'imageId1',
  //               },
  //               {
  //                 fileId: 'tirmbimId1',
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //       {
  //         id: 'test_2',
  //         contributors: [
  //           {
  //             provider: 'materia',
  //             data: {
  //               thumbnail: 'thumbnailUrl',
  //               trimbnail: 'trimbnailUrl',
  //             },
  //           },
  //         ],
  //       },
  //     ],
  //   };
  //   const testFilterProperties: FilterProperties = {
  //     manufacturers: [],
  //     componentGroup: 'componentGroup',
  //     discipline: 'discipline',
  //     productType: 'productType',
  //     additionalFilters: [],
  //   };
  //   const expectedElement = { trimbimUrl: 'defined', image: 'defined', displayText: undefined };

  //   spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
  //   spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
  //   spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(undefined);
  //   spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(testData));
  //   spyOn(service as any, 'setImageAndGeometry').and.callFake(() => {
  //     expectedElement;
  //   });

  //   service.getPaginatedDataByFilters(testFilterProperties, 1, 1).subscribe((result) => {
  //     expect(result.length).toBe(2);
  //     expect(result.data[0].displayText).toBeUndefined();
  //     expect((service as any).contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
  //     expect((service as any).checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
  //   });
  // });

  it('getPaginatedDataByFilters', () => {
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
              provider: 'materia',
              data: {
                thumbnail: 'thumbnailUrl',
                trimbnail: 'trimbnailUrl',
              },
            },
          ],
        },
      ],
    };

    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(undefined);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(testData));
    spyOn(service as any, 'setImageAndGeometry').and.callFake((element: any) => {
      element.displayText = undefined;
    });

    service.getPaginatedDataByFilters(undefined, 1, 1).subscribe((result) => {
      expect(result.length).toBe(2);
      expect(result.data[0].displayText).toBeUndefined();
      expect(result.contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
      expect(result.checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
    });
  });

  it('getPaginatedDataByFilters - No geometry', () => {
    const testData = {
      items: [
        {
          id: 'test_1',
          contributors: [
            {
              provider: 'stabi',
              files: [],
            },
            {
              provider: 'materia',
              data: {
                thumbnail: undefined,
                trimbnail: undefined,
              },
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
            {
              provider: 'materia',
              data: {
                thumbnail: undefined,
                trimbnail: undefined,
              },
            },
          ],
        },
      ],
    };

    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(undefined);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(testData));
    spyOn(service as any, 'setImageAndGeometry').and.callFake((element: any) => {
      element.displayText = 'noGeometry';
      element.trimbimUrl = undefined;
      element.image = undefined;
    });

    service.getPaginatedDataByFilters(undefined, 1, 1).subscribe((result) => {
      expect(result.data.length).toEqual(2);
      expect(result.data[0].displayText).toEqual('noGeometry');
      expect(result.data[0].trimbimUrl).toBeUndefined();
      expect(result.contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
      expect(result.checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
      expect(result.setImageAndGeometry).toHaveBeenCalledTimes(2);
    });
  });

  it('getPaginatedDataByFilters - WithCache', () => {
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
    spyOn(service as any, 'setImageAndGeometry').and.callFake(() => {});

    service.getPaginatedDataByFilters(undefined, 1, 1).subscribe((result) => {
      expect(result.data.length).toEqual(2);
      expect(result.data[0].displayText).toBeUndefined();
      expect(result.contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(0);
      expect(result.setImageAndGeometry).toHaveBeenCalledTimes(0);
      expect(result.checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
    });
  });

  it('getPaginatedDataByFilters - NoResults', () => {
    spyOn(service as any, 'createViewFilters').and.returnValue(undefined);
    spyOn(service as any, 'createComponentFilters').and.returnValue(undefined);
    spyOn(service as any, 'checkPaginatedDataInCache').and.returnValue(null);
    spyOn((service as any).contentService, 'getPaginatedDataByFilters').and.returnValue(of(null));
    spyOn(service as any, 'setImageAndGeometry').and.callFake(() => {});

    service.getPaginatedDataByFilters(undefined, 1, 1).subscribe((result) => {
      expect(result.data.length).toEqual(0);
      expect(result.contentService.getPaginatedDataByFilters).toHaveBeenCalledTimes(1);
      expect(result.checkPaginatedDataInCache).toHaveBeenCalledTimes(1);
      expect(result.setImageAndGeometry).toHaveBeenCalledTimes(0);
    });
  });

  it('setImageAndTrimbimFromFileResponse', () => {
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

    service.setImageAndTrimbimFromFileResponse(testFileResponse, element);

    expect(element.image).toEqual('imageUrl');
    expect(element.trimbimUrl).toEqual('trimbimUrl');
  });

  it('setImageAndTrimbimFromFileResponse - no files', () => {
    const testFileResponse: FileResponse = {
      itemCount: 1,
      items: [],
      missingCount: 0,
      requestCount: 1,
    };

    const element: any = { id: 'someElement' };

    service.setImageAndTrimbimFromFileResponse(testFileResponse, element);

    expect(element.image).toEqual(undefined);
    expect(element.trimbimUrl).toEqual(undefined);
  });

  it('setImageAndTrimbimFromFileResponse - null response', () => {
    const element: any = { id: 'someElement' };

    const elementCoppy: any = { ...element };

    service.setImageAndTrimbimFromFileResponse(null, element);

    expect(element.image).not.toBeDefined();
    expect(element.trimbimUrl).not.toBeDefined();
    expect(element).toEqual(elementCoppy);
  });

  it('getAllPropertyValues - diameter', () => {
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

    service.getAllPropertyValues(ComponentPropertyPathConstants.diameter1DescriptionPath).subscribe((result) => {
      expect(result.length).toEqual(2);
    });
  });

  it('getAllPropertyValues - productSeries', () => {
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

    service.getAllPropertyValues(ComponentPropertyPathConstants.productSeriesPath).subscribe((result) => {
      expect(result.length).toEqual(2);
    });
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

  [
    {
      returnComponents: 'testResult',
    },
    {
      returnComponents: undefined,
    },
  ].forEach((testCase) => {
    it('getAllComponentsEqualFilters', () => {
      const searchValue = 'search';

      const bodyFilters: ViewBodyFilter[] = [];

      spyOn((service as any).contentService, 'getAllSearchComponents').and.returnValue(of(testCase.returnComponents));

      service.getAllSearchComponents(searchValue, bodyFilters).subscribe((result) => {
        expect((service as any).contentService.getAllSearchComponents).toHaveBeenCalledTimes(1);
        expect((service as any).contentService.getAllSearchComponents).toHaveBeenCalledWith(searchValue, bodyFilters);
        expect(result).toBe(testCase.returnComponents);
      });
    });
  });

  it('getProductClassificationsItems', () => {
    const items = ['classification1', 'classification2', 'classification3'];

    const testData = {
      classifications: {
        items,
      },
    };

    const classifyBy = 'testClassify';

    const expectedBodyFilters: ViewBodyFilter[] = [];

    spyOn((service as any).contentService, 'getProductClassifications').and.returnValue(of(testData));
    (service as any).getProductClassificationsItems(classifyBy).subscribe((result) => {
      expect(result).toEqual(items);
      expect((service as any).contentService.getProductClassifications).toHaveBeenCalledWith(
        classifyBy,
        expectedBodyFilters
      );
    });
  });

  it('getProductClassificationsItemsWithDefaultBodyFilters', () => {
    const items = ['classification1', 'classification2', 'classification3'];

    const testData = {
      classifications: {
        items,
      },
    };

    const classifyBy = 'testClassify';

    spyOn((service as any).contentService, 'getProductClassifications').and.returnValue(of(testData));
    (service as any).getProductClassificationsItems(classifyBy).subscribe((result) => {
      expect(result).toEqual(items);
      expect((service as any).contentService.getProductClassifications).toHaveBeenCalledWith(classifyBy, []);
    });
  });

  it('getProductClassificationsItemsNoResult', () => {
    const testData = null;

    const classifyBy = 'testClassify';

    const expectedBodyFilters: ViewBodyFilter[] = [];

    spyOn((service as any).contentService, 'getProductClassifications').and.returnValue(of(testData));

    (service as any).getProductClassificationsItems(classifyBy, expectedBodyFilters).subscribe((result) => {
      expect(result).toBeFalsy();
      expect((service as any).contentService.getProductClassifications).toHaveBeenCalledWith(
        classifyBy,
        expectedBodyFilters
      );
    });
  });

  it('getFilteredDataByManufacturerOrDiscipline', () => {
    const classificationProperty = 'getFilteredDataByManufacturerOrDiscipline';
    const disciplineOrManufacturer = 'disciplineOrManufacturer';
    const filterValue = 'filterValue';

    spyOn(service as any, 'getProductClassificationsItems');

    (service as any)
      .getFilteredDataByManufacturerOrDiscipline(classificationProperty, disciplineOrManufacturer, filterValue)
      .subscribe((result) => {
        expect(result.getProductClassificationsItems).toHaveBeenCalledTimes(0);
      });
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
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '20'
            ),
            new AdditionalFilter(
              'productSeries',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              ['R20', 'R60']
            ),
          ],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '20'
            ),
            new AdditionalFilter(
              'productSeries',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              ['R20', 'R60']
            ),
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
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '20'
            ),
          ],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '30'
            ),
          ],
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
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '30'
            ),
          ],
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
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '30'
            ),
          ],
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
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '31'
            ),
          ],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [
            new AdditionalFilter(
              'diameter2',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '31'
            ),
          ],
        },
        false,
      ],
      [
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '31'
            ),
          ],
        },
        {
          componentGroup: 'componentGroup',

          discipline: 'Piping',
          manufacturers: ['Belimo'],

          productType: 'Valve',
          additionalFilters: [
            new AdditionalFilter(
              'diameter',
              'mockserviceProperty',
              { contributorName: 'someContributor', path: 'somePath' },
              FilterValueType.Standard,
              '30'
            ),
          ],
        },
        false,
      ]
    )
    .it('areFilterPropertiesEqual', (firstFilter, secondFilter, expectedResult) => {
      const result = (service as any).areFilterPropertiesEqual(firstFilter, secondFilter);

      expect(result).toEqual(expectedResult);
    });

  it('checkPaginatedDataInCache - not found in cache', () => {
    ContentDataService.components.haveloaded = false;
    const result = (service as any).checkPaginatedDataInCache(undefined, 1, 1);

    expect(result).toBeUndefined();
  });

  it('checkPaginatedDataInCache', () => {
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

  it('checkPaginatedDataInCache - minimum filters', () => {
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
