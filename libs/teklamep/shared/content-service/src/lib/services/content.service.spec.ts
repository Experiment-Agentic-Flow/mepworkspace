/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ContentService } from './content.service';
import { EMPTY, of } from 'rxjs';
import { ViewBodyFilter } from '../models/body-filter-property';
import { PropertyConstants } from '../util/property-constants';
import { using } from 'jasmine-test-cases';
import { ComponentBodyFilter } from '../models/component-filter-property';
import { EType } from '../enums/eType';
import { FileResponse } from '../models/file-response';
import { ServiceHelper } from '../util/service-helpers';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

describe('ContentService', () => {
  let service: ContentService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ServiceHelper,
        ContentService,
        {
          provide: 'topazV3ApiUrl',
          useValue: 'https://test.test',
        },{
          provide: 'predefinedServiceUrl',
          useValue: 'https://test.test',
        },
      ],
    });
    service = TestBed.inject(ContentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getProductLineById', async () => {
    const id = 'testId';

    const result = await service.getProductLineById(id).toPromise();

    expect(result).toBe(id);
  });

  it('getManufacturerById', async () => {
    const id = 'testId';

    const result = await service.getManufacturerById(id).toPromise();

    expect(result).toBe(id);
  });

  [
    {
      discipline:"Piping",
      fittingFilter: {
        property: PropertyConstants.ProductClass,
        values: ['elbow'],
      },
      fitting: ['elbow']
    },
    {
      discipline:"Piping",
      fittingFilter: {
        property: PropertyConstants.ProductType,
        values: ['saddle'],
      },
      fitting:[ 'saddle']
    },
    {
      discipline:"Sheet Metal",
      fittingFilter: {
        property: PropertyConstants.ProductClass,
        values: ['tee'],
      },
      fitting: ['saddle']
    },
    {
      discipline:"Sheet Metal",
      fittingFilter: {
        property: PropertyConstants.ProductClass,
        values: ['duct', 'duct round'],
      },
      fitting: ['duct', 'duct round']
    }
  ].forEach((args) => {
    it('getManufacturersAndProductLines', async () => {
      const disciplineFilter: ViewBodyFilter = {
        property: PropertyConstants.TradeDisciplines,
        values: [args.discipline],
      };
      //TO_DO_TOPAZ: till the shape property will be set correct in Topaz
      // const shapeFilter: ViewBodyFilter = {
      //   property: PropertyConstants.Shape,
      //   values: [''],
      // };
      const manufacturers = ['manufacturer1', 'manufacturer2'];
      const manufacturersClassifications = {
        classifications: {
          items: manufacturers,
        },
      };

      spyOn(service, 'getComponentClassifications').and.returnValue(of(manufacturersClassifications));

      const result = await service.getManufacturersAndProductLines(args.discipline, args.fitting,'').toPromise();

      expect(result.length).toEqual(2);
      expect(result[0].productLineList).toBeDefined();
      expect(result[1].productLineList).toBeDefined();
      expect(service.getComponentClassifications).toHaveBeenCalledTimes(3);
      expect(service.getComponentClassifications).toHaveBeenCalledWith(PropertyConstants.ManufacturerName, [
        disciplineFilter,
        args.fittingFilter,
       //shapeFilter
      ]);
    });
  });

  it('getManufacturersAndProductLines - emptyResult', async () => {
    spyOn(service, 'getComponentClassifications').and.returnValue(of(null));

    try {
      await service.getManufacturersAndProductLines('', ['elbow'],'').toPromise();
    } catch (ex) {
      expect(ex.message).toEqual('No manufacturers found with the provided filters');
    }
  });

  using
    .cases(
      [
        'Piping',
        "Round",
        {
          property: PropertyConstants.ProductClass,
          values: ['elbow'],
        },
        'elbow'
      ],
      [
        'Piping',
        "Round",
        {
          property: PropertyConstants.ProductClass,
          values: ['pipe'],
        },
        'pipe'
      ],
      [
        'Sheet Metal',
        "Rectangular",
        {
          property: PropertyConstants.ProductClass,
          values: ['elbow'],
        },
        'elbow'
      ],
      [
        'Sheet Metal',
        "Rectangular",
        {
          property: PropertyConstants.ProductClass,
          values: ['tee'],
        },
        'saddle'
      ], 
      [
        'Piping',
        "Rectangular",
        {
          property: PropertyConstants.ProductType,
          values: ['saddle'],
        },
        'saddle'
      ],
      [
        'Sheet Metal',
        "Rectangular",
        {
          property: PropertyConstants.ProductClass,
          values: ['duct'],
        },
        'duct'
      ]
    )
    .it('getCollectionList', (discipline, shape, fittingFilter, fitting) => {
      const productLine = 'productLine';

      const disciplineFilter: ViewBodyFilter = {
        property: PropertyConstants.TradeDisciplines,
        values: [discipline],
      };
      const shapeFilter: ViewBodyFilter = {
        property: PropertyConstants.Shape,
        values: [shape],
      };
      const productLineFilter: ViewBodyFilter = {
        property: PropertyConstants.ProductLine,
        values: [productLine],
      };
      const expectedBodyFilters = [ disciplineFilter, fittingFilter, productLineFilter];

      spyOn(service, 'getAllComponents').and.returnValue(EMPTY);

      service.getCollectionList(fitting, discipline, shape, productLine);

      expect(service.getAllComponents).toHaveBeenCalledTimes(1);
      expect(service.getAllComponents).toHaveBeenCalledWith(expectedBodyFilters);
    });

  it('getCollectionList - Not Flexible Bend', async () => {
    const productLine = 'productLine';

    const flexiblePipe = {
      id: 'someId',
      product: {
        name: 'Cap',
        tradeDisciplines:'Piping'
      },
      contributors: [{ provider: 'stabi', data: { templateAttributes: { subcategory: 'endpiece', category:"ENDPIECE" } } }],
    };

    spyOn(service, 'getAllComponents').and.returnValue(of([flexiblePipe]));

    const result = await service.getCollectionList('cap', 'Piping', 'endpiece', productLine).toPromise();

    expect(service.getAllComponents).toHaveBeenCalledTimes(1);
    expect(result).toEqual([flexiblePipe]);
  });

  it('getCollectionList - remomve Saddles from tees', async () => {
    const productLine = 'productLine';

    const tee = {
      id: 'someId',
      product: {
        name: 'TeeName',
        type: 'Tee',
        tradeDisciplines: 'Piping',
      },
      contributors: [
        {
          provider: 'stabi',
          data: {
            templateAttributes: {
              category: 'TEE',
            },
          },
        },
      ]
    };
    const saddle = {
      id: 'someId2',
      product: {
        name: 'SaddleName',
        type: 'Saddle',
        tradeDisciplines:"Piping",
      },
      contributors: [
        {
          provider: 'stabi',
          data: {
            templateAttributes: {
              category: 'TEE',
            },
          },
        },
      ]
    };

    spyOn(service, 'getAllComponents').and.returnValue(of([tee, saddle]));
    spyOn(service, 'getComponentContributors').and.callThrough();

    const result = await service.getCollectionList('tee', 'Piping', 'TEE', productLine ).toPromise();

    expect(service.getAllComponents).toHaveBeenCalledTimes(1);
    expect(result).toEqual([tee]);
  });

  it('getAllSearchComponents - null result', async () => {
    const searchValue = 'searchValue';

    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn((service as any).helpers, 'httpPost').and.returnValue(of(undefined));
    spyOn((service as any).helpers, 'getComponentsSearchUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'getBatchData');
    spyOn((service as any).helpers, 'batchGetJoinedRequests');

    const result = await service.getAllSearchComponents(searchValue, viewBodyFilters).toPromise();

    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getComponentsSearchUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getBatchData).toHaveBeenCalledTimes(0);
    expect((service as any).helpers.batchGetJoinedRequests).toHaveBeenCalledTimes(0);
    expect(result).toEqual([]);
  });

  it('getAllSearchComponents - single page result', async () => {
    const searchValue = 'searchValue';

    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn((service as any).helpers, 'httpPost').and.returnValue(of({ items: ['item'], totalPages: 1 }));
    spyOn((service as any).helpers, 'getComponentsSearchUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'getBatchData');
    spyOn((service as any).helpers, 'batchGetJoinedRequests');

    const result = await service.getAllSearchComponents(searchValue, viewBodyFilters).toPromise();

    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getComponentsSearchUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getBatchData).toHaveBeenCalledTimes(0);
    expect((service as any).helpers.batchGetJoinedRequests).toHaveBeenCalledTimes(0);
    expect(result).toEqual(['item']);
  });

  it('getAllSearchComponents - too many pages result', async () => {
    const searchValue = 'searchValue';

    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn((service as any).helpers, 'httpPost').and.returnValue(of({ items: ['item'], totalPages: 31 }));
    spyOn((service as any).helpers, 'getComponentsSearchUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'getBatchData');
    spyOn((service as any).helpers, 'batchGetJoinedRequests');

    const result = await service.getAllSearchComponents(searchValue, viewBodyFilters).toPromise();

    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getComponentsSearchUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getBatchData).toHaveBeenCalledTimes(0);
    expect((service as any).helpers.batchGetJoinedRequests).toHaveBeenCalledTimes(0);
    expect(result).toEqual(['item']);
  });

  it('getAllSearchComponents - multiple pages result', async () => {
    const searchValue = 'searchValue';
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn((service as any).helpers, 'httpPost').and.returnValue(of({ items: ['item'], totalPages: 2 }));
    spyOn((service as any).helpers, 'getComponentsSearchUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'getBatchData').and.returnValue(of({ items: ['item1, item2'] }));
    spyOn((service as any).helpers, 'batchGetJoinedRequests').and.callFake(() => {});

    const result = await service.getAllSearchComponents(searchValue, viewBodyFilters).toPromise();

    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(2);
    expect((service as any).helpers.getComponentsSearchUrl).toHaveBeenCalledTimes(2);
    expect((service as any).helpers.getBatchData).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.batchGetJoinedRequests).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ items: ['item1, item2'] });
  });

  it('getAllComponents', async () => {
    const viewData = {
      viewId: 'viewId',
      itemCount: 1,
    };
    const resultData = {
      data: 'data',
    };

    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn(service as any, 'getView').and.returnValue(of(viewData));
    spyOn((service as any).helpers, 'getComponentsUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'getBatchData').and.returnValue(of(resultData));
    spyOn((service as any).helpers, 'batchGetJoinedRequests').and.callFake(() => {});

    const result = await service.getAllComponents(viewBodyFilters).toPromise();

    expect((service as any).getView).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getComponentsUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getBatchData).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.batchGetJoinedRequests).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getProductClassifications', async () => {
    const classifyBy = 'testClassification';
    const resultData = 'someData';
    const providerBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn((service as any).helpers, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpPost').and.returnValue(of(resultData));
    spyOn((service as any).helpers, 'getProductClassificationUrl').and.callFake(() => {});

    const result = await service.getProductClassifications(classifyBy, viewBodyFilters).toPromise();

    expect((service as any).helpers.createViewBodyParameters).toHaveBeenCalledWith([
      ...viewBodyFilters,
      providerBodyFilter,
    ]);
    expect((service as any).helpers.getProductClassificationUrl).toHaveBeenCalledWith(classifyBy);
    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getProductClassificationsWithDefaultBodyFilters', async () => {
    const classifyBy = 'testClassification';
    const resultData = 'someData';
    const providerBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };

    spyOn((service as any).helpers, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpPost').and.returnValue(of(resultData));
    spyOn((service as any).helpers, 'getProductClassificationUrl').and.callFake(() => {});

    const result = await service.getProductClassifications(classifyBy).toPromise();

    expect((service as any).helpers.createViewBodyParameters).toHaveBeenCalledWith([providerBodyFilter]);
    expect((service as any).helpers.getProductClassificationUrl).toHaveBeenCalledWith(classifyBy);
    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });
  
  it('getComponentClassifications', async () => {
    const classifyBy = 'testClassification';
    const resultData = 'someData';
    const viewId="viewIdTest"
    const providerBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    spyOn(service as any, 'getView').and.returnValue(of({ viewId:viewId }));
    spyOn((service as any).helpers, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpPost').and.returnValue(of(resultData));
    spyOn((service as any).helpers, 'getComponentClassificationUrl').and.callFake(() => {});

    const result = await service.getComponentClassifications(classifyBy, viewBodyFilters).toPromise();

    expect((service as any).helpers.createViewBodyParameters).toHaveBeenCalledWith([
      ...viewBodyFilters,
      providerBodyFilter,
    ]);
    expect((service as any).helpers.getComponentClassificationUrl).toHaveBeenCalledWith(viewId, classifyBy);
    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getComponentClassificationsWithDefaultBodyFilters', async () => {
    const classifyBy = 'testClassification';
    const resultData = 'someData';
    const viewId="viewIdTest"
    const providerBodyFilter = {
      property: 'provider',
      values: ['stabi'],
    };

    spyOn(service as any, 'getView').and.returnValue(of({ viewId:viewId }));
    spyOn((service as any).helpers, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpPost').and.returnValue(of(resultData));
    spyOn((service as any).helpers, 'getComponentClassificationUrl').and.callFake(() => {});

    const result = await service.getComponentClassifications(classifyBy).toPromise();

    expect((service as any).helpers.createViewBodyParameters).toHaveBeenCalledWith([providerBodyFilter]);
    expect((service as any).helpers.getComponentClassificationUrl).toHaveBeenCalledWith(viewId, classifyBy);
    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getPaginatedDataByFilters', async () => {
    const viewData = {
      viewId: 'viewId',
    };
    const pageIndex = 1;
    const numberOfItemsOnPage = 10;
    const viewBodyFilters: ViewBodyFilter[] = [
      {
        property: 'Property',
        values: ['value'],
      },
    ];

    const componentsBodyFilters: ComponentBodyFilter[] = [];

    spyOn((service as any).helpers, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).helpers, 'getViewCreationUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpPost').and.returnValue(of(viewData));
    spyOn((service as any).helpers, 'getComponentsUrl').and.callFake(() => {});

    await service
      .getPaginatedDataByFilters(viewBodyFilters, componentsBodyFilters, pageIndex, numberOfItemsOnPage)
      .toPromise();

    expect((service as any).helpers.createViewBodyParameters).toHaveBeenCalledWith(viewBodyFilters);
    expect((service as any).helpers.getViewCreationUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getComponentsUrl).toHaveBeenCalledWith(
      viewData.viewId,
      pageIndex,
      numberOfItemsOnPage
    );
    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(2);
  });

  it('getFiles', async () => {
    const resultData: FileResponse = {
      itemCount: 1,
      items: [],
      missingCount: 0,
      requestCount: 1,
    };
    const fileIds = ['testClassification'];

    spyOn((service as any).helpers, 'getFilesUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpGet').and.returnValue(of(resultData));

    const result = await service.getFiles(fileIds).toPromise();

    expect((service as any).helpers.getFilesUrl).toHaveBeenCalledWith(fileIds);
    expect((service as any).helpers.httpGet).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('getView', async () => {
    spyOn((service as any).helpers, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).helpers, 'composeViewName').and.callFake(() => {});
    spyOn((service as any).helpers, 'getViewCreationUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpPost').and.callFake(() => {});

    service.getView([{ property: 'testProperty', values: ['value'] }]);

    expect((service as any).helpers.createViewBodyParameters).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.composeViewName).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.getViewCreationUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(1);
  });

  using.cases([[]], [null]).it('getView - invalid parameters', (parameter) => {
    spyOn((service as any).helpers, 'createViewBodyParameters').and.callFake(() => {});
    spyOn((service as any).helpers, 'composeViewName').and.callFake(() => {});
    spyOn((service as any).helpers, 'getViewCreationUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpPost').and.callFake(() => {});

    service.getView(parameter);

    expect((service as any).helpers.createViewBodyParameters).toHaveBeenCalledTimes(0);
    expect((service as any).helpers.composeViewName).toHaveBeenCalledTimes(0);
    expect((service as any).helpers.getViewCreationUrl).toHaveBeenCalledTimes(0);
    expect((service as any).helpers.httpPost).toHaveBeenCalledTimes(0);
  });

  it('getViewFilters', async () => {
    spyOn(service as any, 'getView').and.returnValue(of({ viewId: 'someId' }));
    spyOn((service as any).helpers, 'getViewFiltersUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpGet').and.returnValue(of('something'));

    await service.getViewFilters([], ['requestedField']).toPromise();

    expect((service as any).getView).toHaveBeenCalledTimes(1);
    expect((service as any).getView).toHaveBeenCalledWith([]);
    expect((service as any).helpers.getViewFiltersUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.httpGet).toHaveBeenCalledTimes(1);
  });

  [
    { source: undefined, expectedResult: undefined },
    { source: {}, expectedResult: undefined },
    { source: { contributors: [{ provider: 'stabi' }] }, expectedResult: { provider: 'stabi' } },
  ].forEach((args) => {
    it('getComponentContributors', () => {
      const result = service.getComponentContributors(args.source, 'stabi');

      expect(result).toEqual(args.expectedResult);
    });
  });

  it('getDimensionsForUnspecifiedPLs', () => {
    spyOn((service as any).helpers, 'httpGet').and.returnValue(of('something'));
    const result = service.getDimensionsForUnspecifiedPLs('category');
    expect((service as any).helpers.httpGet).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      ['attributeSets.item.category', 'BEND', EType.String],
      ['attributeSets.item.diameter', 10, EType.Number],
      ['attributeSets.item.catalog', '-', EType.String],
      ['attributeSets.nullProperty', '-', EType.String],
      ['attributeSets.undefinedProperty', '-', EType.String],
      ['attributeSets.emptyProperty', '-', EType.String],
      ['', '-', EType.String],
      [undefined, '-', EType.String]
    )
    .it('getJsonProperty', (toRead, read, eType) => {
      const data = {
        attributeSets: {
          item: {
            category: 'BEND',
            diameter: 10,
          },
          nullProperty: null,
          undefinedProperty: undefined,
          emptyProperty: '',
        },
      };
      const result = service.getJsonProperty(data, toRead, eType);

      expect(result).toBeDefined();
      expect(result).toBe(read);
    });

  it('getJsonProperty - defaultEType', () => {
    const data = {
      attributeSets: {
        item: {
          category: 'BEND',
          diameter: 10,
        },
        nullProperty: null,
        undefinedProperty: undefined,
        emptyProperty: '',
      },
    };
    const result = service.getJsonProperty(data, 'attributeSets.emptyProperty');

    expect(result).toBeDefined();
    expect(result).toBe('-');
  });

  using.cases([EType.String, '-'], [EType.Number, NaN]).it('getNoPropertyValue', (type, expectedResult) => {
    expect((service as any).getNoPropertyValue(type)).toEqual(expectedResult);
  });

  it('getProductById', async () => {
    const componentId = 'id';
    const resultData = 'someData';

    spyOn((service as any).helpers, 'getComponentUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpGet').and.callFake(() => of(resultData));

    const result = await service.getProductById(componentId).toPromise();

    expect((service as any).helpers.getComponentUrl).toHaveBeenCalledWith(componentId);
    expect((service as any).helpers.httpGet).toHaveBeenCalledTimes(1);
    expect(result).toBe(resultData);
  });

  it('deleteView', async () => {
    spyOn((service as any).helpers, 'getViewDeletionUrl').and.callFake(() => {});
    spyOn((service as any).helpers, 'httpDelete').and.callFake(() => {});

    service.deleteView();

    expect((service as any).helpers.getViewDeletionUrl).toHaveBeenCalledTimes(1);
    expect((service as any).helpers.httpDelete).toHaveBeenCalledTimes(1);
  });

  [
    { discipline:"piping", fitting:"elbow", expectedProperty:PropertyConstants.ProductClass , expectedPropertyValues: ["elbow"] },
    { discipline:"piping", fitting:"saddle", expectedProperty:PropertyConstants.ProductType , expectedPropertyValues: ["saddle"] },
 
    { discipline:"sheet metal", fitting:"elbow", expectedProperty:PropertyConstants.ProductClass , expectedPropertyValues:["elbow"] },
 
    { discipline:"sheet metal", fitting:"saddle", expectedProperty:PropertyConstants.ProductClass , expectedPropertyValues:["tee"] },
 
  ].forEach((args) => {
  it('getFittingFilter', async () => {


    let fittingFilter = (service as any).getFittingFilter(args.fitting, args.discipline);
    expect(fittingFilter.property).toEqual(args.expectedProperty)
    expect(fittingFilter.values).toEqual(args.expectedPropertyValues)
  });});
});
