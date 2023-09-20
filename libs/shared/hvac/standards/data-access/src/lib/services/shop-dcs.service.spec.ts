import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ShopDcsService } from './shop-dcs.service';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {
  Material, UpdateMaterialRequest, UpdateStandardRequest, Shape,
  Dimension, PressureClass, UpdateDimensionRequest, CreatePressureClassRequest,
  UpdatePressureClassRequest, CreateDimensionRequest,
  CreateShopRequest, UiStandard, ShopStandard
} from '@hcworkspace/shared/hvac/standards/model';
import { ShopDcsHelper } from './shop-dcs-helper.spec'
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('ShopDcsService', () => {
  const config: HvacStandardsConfig = <any>{};
  const toastService: MepToastService = <any>{
    error() { },
    warning() { },
    success() { }
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ShopDcsService, { provide: HvacStandardsConfig, useFactory: () => config },
        { provide: MepToastService, useFactory: () => toastService },
      ],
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
      ShopDcsHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All shops - ${scenario.testDescription}`, async () => {
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllShops().subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.shopDcsURI + `/shops?pageNumber=${i + 1}&pageSize=100`, 'GET')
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
      ShopDcsHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All Materials - ${scenario.testDescription}`, async () => {
        const dummyShopId = "DummyShopId";
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllMaterials(dummyShopId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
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
      ShopDcsHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All Shop Standards - ${scenario.testDescription}`, async () => {
        const dummyShopId = "DummyShopId";
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllShopStandards(dummyShopId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.shopDcsURI + `/shopstandards?shopId=${dummyShopId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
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
      ShopDcsHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All Project Standards - ${scenario.testDescription}`, async () => {
        const dummyShopId = "DummyShopId";
        const dummyProjectId = "DummyProjectId";
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllProjectStandards(dummyShopId, dummyProjectId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.shopDcsURI + `/projectstandards?shopId=${dummyShopId}&projectId=${dummyProjectId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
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
      ShopDcsHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All Pressure Classes - ${scenario.testDescription}`, async () => {
        const dummStandardId = "DummyStandardId";
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllPressureClasses(dummStandardId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.shopDcsURI + `/pressureclasses?standardId=${dummStandardId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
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
      ShopDcsHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`${scenario.testDescription}`, async () => {
        const pressureClassId = "DummyPressureClassId";
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllDimensions(pressureClassId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.shopDcsURI + `/dimensions?pressureClassId=${pressureClassId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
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
      ShopDcsHelper.getAllItemsNoPagesScenario
    ].forEach((scenario) => {
      it(`get All gauges - ${scenario.testDescription}`, async () => {
        const materialId = "DummyMaterialId";
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        let emission = undefined;

        service.getAllGauges(materialId).subscribe((e) => emission = e);

        for (let i = 0; i < scenario.pageResponses.length; i++) {
          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.pageResponses[i], config.shopDcsURI + `/gauges?materialId=${materialId}&pageNumber=${i + 1}&pageSize=100`, 'GET')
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
        currency: "USD",
      };

      service.createShop(shopCreateRequest).subscribe((e) => emissions.push(e));

      ShopDcsHelper.setHttpTestRequest(httpTestController, shopCreateRequest, config.shopDcsURI + '/shops', 'POST')

      expect(emissions[0]).toEqual(shopCreateRequest);
    });
  });

  describe('createStandard', () => {
    [
      {
        createStandardRequest: {
          name: "New Dummy Standard",
          shopId: "Dummy Shop id",
          projectId: "Dummy Project id"
        },
        requestRoute: "/projectstandards",
        mockedResult: { "projectStandardId": "Dummy project standard id" },
        expectedId: "Dummy project standard id"
      },
      {
        createStandardRequest: {
          name: "New Dummy Standard",
          shopId: "Dummy Shop id"
        },
        requestRoute: "/shopstandards",
        mockedResult: { "shopStandardId": "Dummy shop standard id" },
        expectedId: "Dummy shop standard id"
      }
    ].forEach((scenario) => {
      it('should create a new project standard', fakeAsync(() => {
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);

        const emissions = [];
        service.createStandard(scenario.createStandardRequest).subscribe((e) => emissions.push(e));

        ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.mockedResult, config.shopDcsURI + scenario.requestRoute, 'POST')

        expect(emissions[0]).toEqual(scenario.expectedId);
      }));
    });
  });

  describe('importShopStandards', () => {

    const shopId = "Dummy Shop id";
    const projectId = "Dummy Project id";
    const requestRoute = "/projectstandards";
    const mockedResult = { "projectStandardId": "Dummy project standard id" };
    const expectedId = "Dummy project standard id";

    const shopStandards: ShopStandard[] = [
      {
        id: 'standardId1',
        name: 'Standard 1',
      }
    ];

    const projectStandards: UiStandard[] = [
      {
        id: 'standardId1',
        name: 'Standard 1',
        pressureClasses: []
      },
      {
        id: 'standardId2',
        name: 'Standard 2',
        pressureClasses: []
      },
    ];

    const projectStandardsDuplicates: UiStandard[] = [
      {
        id: 'standardId1',
        name: 'Standard 1',
        pressureClasses: []
      },
      {
        id: 'standardId2',
        name: 'Standard 1 1',
        pressureClasses: []
      },
    ];
    [
      projectStandards, []
    ].forEach((projectStandardsInput) => {
      it('should create a new project standard', fakeAsync(() => {
        const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
        const service: ShopDcsService = TestBed.inject(ShopDcsService);

        const emissions = [];
        service.importShopStandards(shopId, projectId, shopStandards, shopStandards, projectStandardsInput).subscribe((e) => emissions.push(e));

        ShopDcsHelper.setHttpTestRequest(httpTestController, mockedResult, config.shopDcsURI + requestRoute, 'POST')

        expect(emissions[0]).toEqual([mockedResult.projectStandardId]);
      }))
    });

    it('should create a new project standard - same name', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const emissions = [];
      service.importShopStandards(shopId, projectId, [projectStandards[0], projectStandards[0]], [projectStandards[0]], projectStandardsDuplicates).subscribe(
        (e) => emissions.push(e));

      const request = httpTestController.match({
        url: config.shopDcsURI + requestRoute,
        method: "POST",
      });
      request.forEach(req => req.flush(mockedResult));
      expect(emissions[0].length).toEqual(2);
    }));

    [
      {
        shopStandardsToImport: [],
        shopStandards: shopStandards
      },
      {
        shopStandardsToImport: shopStandards,
        shopStandards: []
      }
    ].forEach((scenario) => {
      it('should create a new project standard - empty shopStandards', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);

        const emissions = [];
        service.importShopStandards(shopId, projectId, scenario.shopStandardsToImport, scenario.shopStandards, projectStandards,).subscribe((e) => emissions.push(e));

        expect(emissions[0]).toEqual([]);
      }));

    });

    describe('editMaterial', () => {
      it('should return an edited material', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        const materialId = 'z16'
        const request: UpdateMaterialRequest = { name: 'New material name', };
        const expectedMaterial: Material = { id: materialId, name: request.name }

        const emissions = [];
        service.editMaterial(materialId, request).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);


        expect(emissions[0]).toEqual(expectedMaterial);
      }));
    });

    describe('editDimension', () => {
      it('should return an edited dimension', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        const id = '0';
        const longSideDimension = 0;
        const gaugeLabel = 10;
        const shape = Shape.Rectangular;
        const request: UpdateDimensionRequest = { longSideDimension, gaugeLabel };
        const expectedDimension: Dimension = { id, longSideDimension, gaugeLabel, shape }

        const emissions = [];
        service.editDimension(id, request).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);

        expect(emissions[0]).toEqual(expectedDimension);
      }));
    });

    describe('createPressureClass', () => {
      it('should create a new pressure class', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        const pressureClassId = '0';
        const standardId = 'zs16';
        const name = 'pressureClass';
        const request: CreatePressureClassRequest = { standardId, name };
        const expectedPressureClass: PressureClass = { standardId, id: pressureClassId, name };

        const emissions = [];
        service.createPressureClass(request).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);

        expect(emissions[0].name).toEqual(expectedPressureClass.name);
      }));
    });

    describe('editStandard', () => {
      it('should return an edited standard', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        const name = 'New standard name';
        const standardId = 'zs46';
        const pressureClasses = [{ name: '2" W.G. (Mock)', id: 'pressureClassId' }];
        const request: UpdateStandardRequest = { name: name, pressureClasses: pressureClasses };
        const editedStandard = { name: name, id: standardId };
        const emissions = [];

        service.editStandard(standardId, request).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);

        expect(emissions[0]).toEqual(editedStandard);
      }));
    });

    describe('deleteStandard', () => {
      [
        {
          standard: {
            id: "DummyId",
            projectId: "Dummy Project id"
          },
          requestRoute: "/projectstandards/DummyId",
          mockedResult: { status: 204 },
        },
        {
          standard: {
            id: "DummyId",
          },
          requestRoute: "/shopstandards/DummyId",
          mockedResult: {},
        }
      ].forEach((scenario) => {
        it('should delete a standard', fakeAsync(() => {
          const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
          const service: ShopDcsService = TestBed.inject(ShopDcsService);
          // mock the results so that we can test what we get back
          const standard = scenario.standard as UiStandard

          const emissions = [];

          service.deleteStandard(standard).subscribe((e) => emissions.push(e));

          ShopDcsHelper.setHttpTestRequest(httpTestController, scenario.mockedResult, config.shopDcsURI + scenario.requestRoute, 'DELETE')

          expect(emissions[0]).toEqual(scenario.mockedResult);
        }));
      });
    });


    describe('deletePressureClass', () => {
      it('should delete a pressure class', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        // mock the results so that we can test what we get back
        const pressureClassId = 'f3b13b31-f62d-4d49-aaed-798db09e259c';

        const emissions = [];
        service.deletePressureClass(pressureClassId).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);

        expect(emissions[0]).toEqual(pressureClassId);
      }));
    });

    describe('editPressureClass', () => {
      it('should return an edited pressure class', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        const name = 'New pressure class name';
        const id = '5dc38b4b-964b-4f3d-9ad3-7afb8ad3cd03';
        const request: UpdatePressureClassRequest = { name };
        const editedPressureClass = { name, id };
        const emissions = [];

        service.editPressureClass(id, request).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);

        expect(emissions[0]).toEqual(editedPressureClass);
      }));
    });

    describe('deleteDimension', () => {
      it('should delete a dimension', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        const dimensionId = '0';
        const emissions = [];
        service.deleteDimension(dimensionId).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);

        expect(emissions[0]).toEqual(dimensionId);
      }));
    });

    describe('createDimension', () => {
      it('should create a new dimension', fakeAsync(() => {
        const service: ShopDcsService = TestBed.inject(ShopDcsService);
        const id = '0';
        const shape = Shape.Rectangular;
        const pressureClassId = '9d1b2222-79f3-42a9-ae2f-7b5ce0654705';
        const gaugeLabel = 16;
        const longSideDimension = 12;

        const request: CreateDimensionRequest = { shape, pressureClassId, gaugeLabel, longSideDimension };

        const expectedDimension: Dimension = { shape, gaugeLabel, longSideDimension, id };

        const emissions = [];
        service.createDimension(request).subscribe((e) => emissions.push(e));

        // account for the delay
        tick(1501);

        expect(emissions[0].longSideDimension).toEqual(expectedDimension.longSideDimension);
      }));
    });
  });
});
