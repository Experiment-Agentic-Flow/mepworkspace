import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ShopDcsService } from './shop-dcs.service';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {
  ReplaceMaterialRequest,
  Shape,
  Dimension,
  UpdateDimensionRequest,
  ReplacePressureClassRequest,
  CreateDimensionRequest,
  CreateShopRequest,
  UiStandard,
  CreateStandardRequest,
  PressureClass,
  ReplaceStandardRequest,
  UpdateGaugeRequest,
} from '@hcworkspace/shared/hvac/standards/model';
import { ShopDcsHelper } from './shop-dcs-helper.spec';

describe('ShopDcsService', () => {
  const config: HvacStandardsConfig = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ShopDcsService, { provide: HvacStandardsConfig, useFactory: () => config }],
    });

    config.shopDcsURI = 'https://ShopDcsTest';
  });

  describe('getAllShops', () => {
    [
      ShopDcsHelper.getAllShopsOnlyOnePageScenario,
      ShopDcsHelper.getAllShopsMultiplePagesScenario,
      ShopDcsHelper.getAllShopsDuplicateIds,
      ShopDcsHelper.getAllShopsDuplicateNames,
      ShopDcsHelper.getAllShopsDuplicateProperties,
      ShopDcsHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All shops - ${scenario.testDescription}`, async () => {
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllShops().subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            config.shopDcsURI + `/shops?pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('getAllMaterials', () => {
    [
      ShopDcsHelper.getAllMaterialsOnlyOnePageScenario,
      ShopDcsHelper.getAllMaterialsMultiplePagesScenario,
      ShopDcsHelper.getAllMaterialsDuplicateIds,
      ShopDcsHelper.getAllMaterialsDuplicateNames,
      ShopDcsHelper.getAllMaterialsDuplicateProperties,
      ShopDcsHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All Materials - ${scenario.testDescription}`, async () => {
        const dummyShopId = 'DummyShopId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllMaterials(dummyShopId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('getAllShopStandards', () => {
    [
      ShopDcsHelper.getAllShopStandardsOnlyOnePageScenario,
      ShopDcsHelper.getAllShopStandardsMultiplePagesScenario,
      ShopDcsHelper.getAllShopStandardsDuplicateIds,
      ShopDcsHelper.getAllShopStandardsDuplicateNames,
      ShopDcsHelper.getAllShopStandardsDuplicateProperties,
      ShopDcsHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All Shop Standards - ${scenario.testDescription}`, async () => {
        const dummyShopId = 'DummyShopId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllShopStandards(dummyShopId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            config.shopDcsURI + `/shopstandards?shopId=${dummyShopId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('getAllProjectStandards', () => {
    [
      // The response types for a Shop and Project Standard are the same at the moment
      ShopDcsHelper.getAllShopStandardsOnlyOnePageScenario,
      ShopDcsHelper.getAllShopStandardsMultiplePagesScenario,
      ShopDcsHelper.getAllShopStandardsDuplicateIds,
      ShopDcsHelper.getAllShopStandardsDuplicateNames,
      ShopDcsHelper.getAllShopStandardsDuplicateProperties,
      ShopDcsHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All Project Standards - ${scenario.testDescription}`, async () => {
        const dummyShopId = 'DummyShopId';
        const dummyProjectId = 'DummyProjectId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllProjectStandards(dummyShopId, dummyProjectId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            config.shopDcsURI +
              `/projectstandards?shopId=${dummyShopId}&projectId=${dummyProjectId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('getAllPressureClasses', () => {
    [
      ShopDcsHelper.getAllPressureClassesOnlyOnePageScenario,
      ShopDcsHelper.getAllPressureClassesMultiplePagesScenario,
      ShopDcsHelper.getAllPressureClassesDuplicateIds,
      ShopDcsHelper.getAllPressureClassesDuplicateNames,
      ShopDcsHelper.getAllPressureClassesDuplicateProperties,
      ShopDcsHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All Pressure Classes - ${scenario.testDescription}`, async () => {
        const dummStandardId = 'DummyStandardId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllPressureClasses(dummStandardId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            config.shopDcsURI + `/pressureclasses?standardId=${dummStandardId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('getAllDimensions', () => {
    [
      ShopDcsHelper.getAllDimensionsOnlyOnePageScenario,
      ShopDcsHelper.getAllDimensionsMultiplePagesScenario,
      ShopDcsHelper.getAllDimensionsDuplicateIds,
      ShopDcsHelper.getAllDimensionsDuplicateLongSideDimension,
      ShopDcsHelper.getAllDimensionsDuplicateLongSideDimensionAndShape,
      ShopDcsHelper.getAllDimensionsDuplicateProperties,
      ShopDcsHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`${scenario.testDescription}`, async () => {
        const pressureClassId = 'DummyPressureClassId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllDimensions(pressureClassId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            config.shopDcsURI + `/dimensions?pressureClassId=${pressureClassId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('getAllGauges', () => {
    [
      ShopDcsHelper.getAllGaugesOnlyOnePageScenario,
      ShopDcsHelper.getAllGaugesMultiplePagesScenario,
      ShopDcsHelper.getAllGaugesDuplicateIds,
      ShopDcsHelper.getAllGaugesDuplicateLabels,
      ShopDcsHelper.getAllGaugesDuplicateProperties,
      ShopDcsHelper.getAllItemsNoPagesScenario,
    ].forEach((scenario) => {
      it(`get All gauges - ${scenario.testDescription}`, async () => {
        const materialId = 'DummyMaterialId';
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllGauges(materialId).subscribe((e) => (emission = e));

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(
            httpTestController,
            scenario.pageResponses[i],
            config.shopDcsURI + `/gauges?materialId=${materialId}&pageNumber=${i + 1}&pageSize=100`,
            'GET'
          );
        }
        expect(emission.length).toEqual(scenario.expectedItems.length);

        for (let i = 0; i < emission.length; i++) {
          expect(emission[i]).toEqual(scenario.expectedItems[i]);
        }
      });
    });
  });

  describe('createShop', () => {
    it('should create a new shop', () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      const shopCreateRequest: CreateShopRequest = {
        name: 'My first shop',
        currency: 'USD',
      };

      service.createShop(shopCreateRequest).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, shopCreateRequest, config.shopDcsURI + '/shops', 'POST');

      expect(emissions[0]).toEqual(shopCreateRequest);
    });
  });

  describe('createStandard', () => {
    [
      {
        createStandardRequest: {
          name: 'New Dummy Standard',
          shopId: 'Dummy Shop id',
          projectId: 'Dummy Project id',
        },
        requestRoute: '/projectstandards',
        mockedResult: { projectStandardId: 'Dummy project standard id' },
        expectedId: 'Dummy project standard id',
      },
      {
        createStandardRequest: {
          name: 'New Dummy Standard',
          shopId: 'Dummy Shop id',
        },
        requestRoute: '/shopstandards',
        mockedResult: { shopStandardId: 'Dummy shop standard id' },
        expectedId: 'Dummy shop standard id',
      },
    ].forEach((scenario) => {
      it('should create a new project standard', fakeAsync(() => {
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);

        const emissions = [];
        service.createStandard(scenario.createStandardRequest).subscribe((e) => emissions.push(e));

        ShopDcsHelper.setHttpTestRequest(
          httpTestController,
          scenario.mockedResult,
          config.shopDcsURI + scenario.requestRoute,
          'POST'
        );

        expect(emissions[0]).toEqual(scenario.expectedId);
      }));
    });
  });

  describe('importShopStandards', () => {
    const requestRoute = '/projectstandards';
    const mockedResult = { projectStandardId: 'Dummy project standard id' };
    const standardRequests: CreateStandardRequest[] = [
      {
        shopId: 'Dummy shop',
        projectId: 'Dummy project',
        name: 'Dummy standard',
      },
    ];

    it('should create a new project standard', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const emissions = [];
      service.importShopStandards(standardRequests).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'POST');

      expect(emissions[0]).toEqual([{ id: mockedResult.projectStandardId, name: 'Dummy standard' }]);
    }));

    it('should create a new project standard and one failed', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const emissions = [];
      service.importShopStandards([standardRequests[0], standardRequests[0]]).subscribe((e) => emissions.push(e));

      const request = httpTestController.match({
        url: config.shopDcsURI + requestRoute,
        method: 'POST',
      });

      request[0].flush(mockedResult);

      const error = new ProgressEvent('ERROR');
      request[1].error(error, { status: 404, statusText: 'Not found' });

      expect(emissions[0]).toEqual([{ id: mockedResult.projectStandardId, name: 'Dummy standard' }, null]);
    }));

    it('should create a new project standard - empty shopStandards', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const emissions = [];
      service.importShopStandards([]).subscribe((e) => emissions.push(e));

      expect(emissions[0]).toEqual([]);
    }));
  });

  describe('editMaterial', () => {
    it('should return an edited material', fakeAsync(() => {
      const materialId = 'z16';
      const request: ReplaceMaterialRequest = { name: 'New material name' };

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);

      const requestRoute = `/materials/${materialId}`;
      const mockedResult = { id: materialId, name: request.name };

      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const emissions = [];
      service.editMaterial(materialId, request).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'PUT');

      expect(emissions[0]).toEqual(mockedResult);
    }));
  });

  describe('editGauge', () => {
    it('should return an edited gauge', fakeAsync(() => {
      const gaugeId = 'z16';
      const request: UpdateGaugeRequest = { cost: 1, label: 1, weight: 1.001 };

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);

      const requestRoute = `/gauges/${gaugeId}`;
      const mockedResult = { id: gaugeId, cost: 1, label: 1, weight: 1.001 };

      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const emissions = [];
      service.editGauge(gaugeId, request).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'PUT');

      expect(emissions[0]).toEqual(mockedResult);
    }));
  });

  describe('editDimension', () => {
    it('should return an edited dimension', fakeAsync(() => {
      const dimensionId = 'd1';
      const request: UpdateDimensionRequest = { longSideDimension: 1, gaugeLabel: 1, shape: Shape.Rectangular };

      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);

      const requestRoute = `/dimensions/${dimensionId}`;
      const mockedResult: Dimension = {
        id: dimensionId,
        longSideDimension: 1,
        gaugeLabel: 1,
        shape: Shape.Rectangular,
      };

      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const emissions = [];
      service.editDimension(dimensionId, request).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'PUT');

      expect(emissions[0]).toEqual(mockedResult);
    }));
  });

  describe('createPressureClass', () => {
    const createPressureClassRequest = {
      name: 'New Dummy Pressure Class',
      standardId: 'Dummy Standard Id',
    };
    const mockedResult = { pressureClassId: 'DummyPressureClassId' };

    it('should create a new pressure class', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const emissions = [];
      service.createPressureClass(createPressureClassRequest).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(
        httpTestController,
        mockedResult,
        config.shopDcsURI + '/pressureclasses',
        'POST'
      );

      expect(emissions[0]).toEqual(mockedResult.pressureClassId);
    }));
  });

  describe('editStandard', () => {
    const standardId = 's1';
    const request: ReplaceStandardRequest = { name: 'New standard name' };
    const mockedResult = { id: standardId, name: request.name };

    it('should return an edited shop standard', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const requestRoute = `/shopstandards/${standardId}`;

      const emissions = [];
      service.editStandard(standardId, null, request).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'PUT');

      expect(emissions[0]).toEqual(mockedResult);
    }));

    it('should return an edited project standard', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const requestRoute = `/projectstandards/${standardId}`;

      const emissions = [];
      service.editStandard(standardId, 'Dummy project id', request).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'PUT');

      expect(emissions[0]).toEqual(mockedResult);
    }));
  });

  describe('deleteStandard', () => {
    [
      {
        standard: {
          id: 'DummyId',
          projectId: 'Dummy Project id',
        },
        requestRoute: '/projectstandards/DummyId',
        mockedResult: { status: 204 },
      },
      {
        standard: {
          id: 'DummyId',
        },
        requestRoute: '/shopstandards/DummyId',
        mockedResult: {},
      },
    ].forEach((scenario) => {
      it('should delete a standard', fakeAsync(() => {
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        // mock the results so that we can test what we get back
        const standard = scenario.standard as UiStandard;

        const emissions = [];

        service.deleteStandard(standard).subscribe((e) => emissions.push(e));

        ShopDcsHelper.setHttpTestRequest(
          httpTestController,
          scenario.mockedResult,
          config.shopDcsURI + scenario.requestRoute,
          'DELETE'
        );

        expect(emissions[0]).toEqual(scenario.mockedResult);
      }));
    });
  });

  describe('deletePressureClass', () => {
    it('should delete a pressure class', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      // mock the results so that we can test what we get back
      const pressureClassId = 'f3b13b31-f62d-4d49-aaed-798db09e259c';

      const requestRoute = `/pressureclasses/${pressureClassId}`;
      const mockedResult = { status: 204 };

      const emissions = [];

      service.deletePressureClass(pressureClassId).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'DELETE');

      expect(emissions[0]).toEqual(mockedResult);
    }));
  });

  describe('editPressureClass', () => {
    it('should return an edited pressure class', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const name = 'New pressure class name';
      const id = '5dc38b4b-964b-4f3d-9ad3-7afb8ad3cd03';
      const requestRoute = `/pressureclasses/${id}`;
      const mockedResult = { id: id, name: name };
      const request: ReplacePressureClassRequest = { name };
      const editedPressureClass = { name, id } as PressureClass;

      const emissions = [];

      service.editPressureClass(id, request).subscribe((e) => emissions.push(e));
      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'PUT');

      expect(emissions[0]).toEqual(editedPressureClass);
    }));
  });

  describe('deleteDimension', () => {
    it('should delete a dimension', fakeAsync(() => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      // mock the results so that we can test what we get back
      const dimensionId = 'f3b13b31-f62d-4d49-aaed-798db09e259c';

      const requestRoute = `/dimensions/${dimensionId}`;
      const mockedResult = { status: 204 };

      const emissions = [];

      service.deleteDimension(dimensionId).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'DELETE');

      expect(emissions[0]).toEqual(mockedResult);
    }));
  });

  describe('createDimension', () => {
    it('should create a new dimension', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const dimensionId = 'dimensionId';
      const shape = Shape.Rectangular;
      const pressureClassId = 'PressureClassId';
      const gaugeLabel = 16;
      const longSideDimension = 12;

      const request: CreateDimensionRequest = { shape, pressureClassId, gaugeLabel, longSideDimension };
      const response = { dimensionId: dimensionId };

      const emissions = [];
      service.createDimension(request).subscribe((e) => emissions.push(e));
      ShopDcsHelper.setHttpTestRequest(httpTestController, response, config.shopDcsURI + '/dimensions', 'POST');

      expect(emissions[0]).toEqual(dimensionId);
    }));
  });
});
