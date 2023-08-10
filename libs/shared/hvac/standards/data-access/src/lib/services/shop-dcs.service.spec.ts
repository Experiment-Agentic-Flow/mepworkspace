import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ShopDcsService } from './shop-dcs.service';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Gauge, Material, UpdateMaterialRequest, Shop, Standard, UpdateStandardRequest, CreateStandardRequest, Shape, Dimension, PressureClass, UpdateDimensionRequest, CreatePressureClassRequest, UpdatePressureClassRequest, CreateDimensionRequest, CreateShopRequest, PageResponse } from '@hcworkspace/shared/hvac/standards/model';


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

    const shopsPageOnePage: PageResponse<Shop> = {
      items: [
        { 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" }
      ],
      itemCount: 1,
      totalItems: 1,
      totalPages: 1
    };

    const shopsPageOneItem: PageResponse<Shop> = {
      items: [
        { 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" }
      ],
      itemCount: 1,
      totalItems: 3,
      totalPages: 2
    };

    const shopsPageMultipleItems: PageResponse<Shop> = {
      items: [
        { 'id': 'shop2Id', 'name': 'Shop 2', currency: "USD" },
        { 'id': 'shop3Id', 'name': 'Shop 3', currency: "USD" }
      ],
      itemCount: 1,
      totalItems: 3,
      totalPages: 2
    };

    const emptyPage: PageResponse<Shop> = {
      itemCount: 0,
      totalItems: 0,
      totalPages: 0
    };

    it('get All shops from multiple pages ', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllShops().subscribe((e) => emissions.push(e));
      const req = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=1&pageable.pageSize=100',
        method: 'GET',
      });
      req.flush(shopsPageOneItem);

      const req2 = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=2&pageable.pageSize=100',
        method: 'GET',
      });
      req2.flush(shopsPageMultipleItems);
      expect(emissions[0].length).toEqual(3);
      expect(emissions[0][0]).toBeDefined();
      expect(emissions[0][1]).toBeDefined();
      expect(emissions[0][2]).toBeDefined();
    });

    it('get All shops, second page return undefined ', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllShops().subscribe((e) => emissions.push(e));
      const requestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=1&pageable.pageSize=100',
        method: 'GET',
      });
      requestFirstPage.flush(shopsPageOneItem);

      const requestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=2&pageable.pageSize=100',
        method: 'GET',
      });
      requestSecondPage.flush([]);


      expect(emissions[0].length).toEqual(1);
      expect(emissions[0][0]).toBeDefined();

    });

    it('get all shops, exclude the duplicates ', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllShops().subscribe((e) => emissions.push(e));
      const requestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=1&pageable.pageSize=100',
        method: 'GET',
      });
      requestFirstPage.flush(shopsPageOneItem);

      const requestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=2&pageable.pageSize=100',
        method: 'GET',
      });
      requestSecondPage.flush(shopsPageOneItem);
      expect(emissions[0].length).toEqual(1);
      expect(emissions[0][0]).toBeDefined();
    });

    it('get all shops, only one page', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllShops().subscribe((e) => emissions.push(e));
      const requestOnePage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=1&pageable.pageSize=100',
        method: 'GET',
      });
      requestOnePage.flush(shopsPageOnePage);

      expect(emissions[0].length).toEqual(1);
      expect(emissions[0][0]).toBeDefined();
    });

    it('get all shops, no pages', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllShops().subscribe((e) => emissions.push(e));
      const requestEmptyPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=1&pageable.pageSize=100',
        method: 'GET',
      });
      requestEmptyPage.flush(emptyPage);

      expect(emissions[0].length).toEqual(0);
    });

    it('get all shops,multiple requests', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      //multiple requests
      //first request
      service.getAllShops().subscribe((e) => emissions.push(e));
      const firstRequestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=1&pageable.pageSize=100',
        method: 'GET'
      });
      firstRequestFirstPage.flush(shopsPageOneItem);

      const firstRequestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=2&pageable.pageSize=100',
        method: 'GET'
      });
      firstRequestSecondPage.flush(shopsPageMultipleItems);

      //second request
      service.getAllShops().subscribe((e) => emissions.push(e));
      const secondRequestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=1&pageable.pageSize=100',
        method: 'GET'
      });
      secondRequestFirstPage.flush(shopsPageOneItem);

      const secondRequestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops?pageable.pageNumber=2&pageable.pageSize=100',
        method: 'GET'
      });
      secondRequestSecondPage.flush(shopsPageMultipleItems);

      //Assert first request 
      expect(emissions[0].length).toEqual(3);
      expect(emissions[0][0]).toBeDefined();
      expect(emissions[0][1]).toBeDefined();
      expect(emissions[0][2]).toBeDefined();

      //Assert second request 
      expect(emissions[1].length).toEqual(3);
      expect(emissions[1][0]).toBeDefined();
      expect(emissions[1][1]).toBeDefined();
      expect(emissions[1][2]).toBeDefined();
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
      const req = httpTestController.expectOne({
        url: config.shopDcsURI + '/shops',
        method: 'POST',
      });
      req.flush(shopCreateRequest);

      expect(emissions[0]).toEqual(shopCreateRequest);
    });
  });

  describe('createStandard', () => {
    it('should create a new standard', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);

      const createStandardRequest: CreateStandardRequest = {
        name: "New Dummy Standard"
      };

      const emissions = [];
      service.createStandard(createStandardRequest).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0].startsWith('New Standard ')).toBeTrue();
    }));

    it('should create a new project standard', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const projectId = 'projectId';
      const createStandardRequest: CreateStandardRequest = {
        name: 'New Dummy Standard',
        projectId
      };

      const emissions = [];
      service.createStandard(createStandardRequest).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0].startsWith('New Standard ')).toBeTrue();
      expect(service.standards.find(s => s.projectId == projectId)).toBeDefined();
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
      expect(service.materials.find(m => m.id == materialId)).toEqual(expectedMaterial);
    }));
  });

  describe('editDimension', () => {
    it('should return an edited dimension', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      let idCount = 0;
      spyOn(service, 'getUuid').and.callFake(() => {
        return `${idCount++}`;
      });
      service.dimensions = service.createMockDimensions();
      const dimensionId = '0';
      const dimension = 0;
      const gauge = 10;
      const shape = Shape.Rectangular;
      const pressureClassId = '9d1b2222-79f3-42a9-ae2f-7b5ce0654705';
      const request: UpdateDimensionRequest = { dimension, gauge };
      const expectedDimension: Dimension = { dimensionId, dimension, gauge, shape, pressureClassId }

      const emissions = [];
      service.editDimension(dimensionId, request).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0]).toEqual(expectedDimension);
      expect(service.dimensions.find(m => m.dimensionId === dimensionId)).toEqual(expectedDimension);
    }));
  });

  describe('createPressureClass', () => {
    it('should create a new pressure class', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const pressureClassId = '0';
      const standardId = 'zs16';
      spyOn(service, 'getUuid').and.callFake(() => {
        return pressureClassId;
      });
      const name = 'pressureClass';
      const request: CreatePressureClassRequest = { standardId, name };
      const expectedPressureClass: PressureClass = { standardId, pressureClassId, name };

      const emissions = [];
      service.createPressureClass(request).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0]).toEqual(expectedPressureClass);
      expect(service.pressureClasses.find(m => m.pressureClassId === pressureClassId)).toEqual(expectedPressureClass);
    }));
  });

  describe('editStandard', () => {
    it('should return an edited standard', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const name = 'New standard name';
      const standardId = 'zs46';
      const pressureClasses = [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId' }];
      const request: UpdateStandardRequest = { name: name, pressureClasses: pressureClasses };
      const editedStandard = { name: name, standardId: standardId, pressureClasses: pressureClasses };
      const emissions = [];

      service.editStandard(standardId, request).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0]).toEqual(editedStandard);
    }));
  });

  // this really can't be tested without a backend
  describe('deleteStandard', () => {
    it('should delete a standard', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      // mock the results so that we can test what we get back
      const standardId = 'Aluminum SMACNA';
      const emissions = [];
      service.deleteStandard(standardId).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0]).toEqual(standardId);
    }));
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
      const standardId = 'zs29';
      const pressureClassId = '5dc38b4b-964b-4f3d-9ad3-7afb8ad3cd03';
      const request: UpdatePressureClassRequest = { name };
      const editedPressureClass = { name, pressureClassId, standardId };
      const emissions = [];

      service.editPressureClass(pressureClassId, request).subscribe((e) => emissions.push(e));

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
      const dimensionId = '0';
      const shape = Shape.Rectangular;
      const pressureClassId = '9d1b2222-79f3-42a9-ae2f-7b5ce0654705';
      const gauge = 16;
      const dimension = 12;
      spyOn(service, 'getUuid').and.callFake(() => {
        return dimensionId;
      });
      const request: CreateDimensionRequest = { shape, pressureClassId, gauge, dimension };

      const expectedDimension: Dimension = { shape, pressureClassId, gauge, dimension, dimensionId };

      const emissions = [];
      service.createDimension(request).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0]).toEqual(expectedDimension);
      expect(service.dimensions.find(m => m.dimensionId === dimensionId)).toEqual(expectedDimension);
    }));
  });

  describe('getAllMaterials', () => {

    const dummyShopId = "DummyShopId";
    const materialsPageOnePage: PageResponse<Material> = {
      items: [
        { id: 'material1Id', 'name': 'Material 1' }
      ],
      itemCount: 1,
      totalItems: 1,
      totalPages: 1
    };

    const materialsPageOneItem: PageResponse<Material> = {
      items: [
        { 'id': 'material2Id', 'name': 'Material 2',}
      ],
      itemCount: 1,
      totalItems: 3,
      totalPages: 2
    };

    const materialsPageMultipleItems: PageResponse<Material> = {
      items: [
        { 'id': 'material3Id', 'name': 'Material 3' },
        { 'id': 'material4Id', 'name': 'Material 4' }
      ],
      itemCount: 1,
      totalItems: 3,
      totalPages: 2
    };

    const emptyPage: PageResponse<Material> = {
      itemCount: 0,
      totalItems: 0,
      totalPages: 0
    };

    it('get All materials from multiple pages ', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];


      service.getAllMaterials(dummyShopId).subscribe((e) => emissions.push(e));
      const requestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=1&pageable.pageSize=100`,
        method: 'GET',
      });
      requestFirstPage.flush(materialsPageOneItem);

      const requestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=2&pageable.pageSize=100`,
        method: 'GET',
      });
      requestSecondPage.flush(materialsPageMultipleItems);

      expect(emissions[0].length).toEqual(3);
      expect(emissions[0][0]).toBeDefined();
      expect(emissions[0][1]).toBeDefined();
      expect(emissions[0][2]).toBeDefined();
    });

    it('get All materials, second page return undefined ', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllMaterials(dummyShopId).subscribe((e) => emissions.push(e));
      const requestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=1&pageable.pageSize=100`,
        method: 'GET',
      });
      requestFirstPage.flush(materialsPageOneItem);

      const requestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=2&pageable.pageSize=100`,
        method: 'GET',
      });
      requestSecondPage.flush([]);


      expect(emissions[0].length).toEqual(1);
      expect(emissions[0][0]).toBeDefined();

    });

    it('get all materials, exclude the duplicates ', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllMaterials(dummyShopId).subscribe((e) => emissions.push(e));
      const requestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=1&pageable.pageSize=100`,
        method: 'GET',
      });
      requestFirstPage.flush(materialsPageOneItem);

      const requestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=2&pageable.pageSize=100`,
        method: 'GET',
      });
      requestSecondPage.flush(materialsPageOneItem);
      expect(emissions[0].length).toEqual(1);
      expect(emissions[0][0]).toBeDefined();
    });

    it('get all materials, only one page', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllMaterials(dummyShopId).subscribe((e) => emissions.push(e));
      const requestOnePage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=1&pageable.pageSize=100`,
        method: 'GET',
      });
      requestOnePage.flush(materialsPageOnePage);

      expect(emissions[0].length).toEqual(1);
      expect(emissions[0][0]).toBeDefined();
    });

    it('get all materials, no pages', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      service.getAllMaterials(dummyShopId).subscribe((e) => emissions.push(e));
      const requestEmptyPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=1&pageable.pageSize=100`,
        method: 'GET',
      });
      requestEmptyPage.flush(emptyPage);

      expect(emissions[0].length).toEqual(0);
    });

    it('get all materials, multiple requests', async () => {
      const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const emissions = [];

      //multiple requests
      //first request
      service.getAllMaterials(dummyShopId).subscribe((e) => emissions.push(e));
      const firstRequestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI +`/materials?shopId=${dummyShopId}&pageable.pageNumber=1&pageable.pageSize=100`,
        method: 'GET'
      });
      firstRequestFirstPage.flush(materialsPageOneItem);

      const firstRequestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=2&pageable.pageSize=100`,
        method: 'GET'
      });
      firstRequestSecondPage.flush(materialsPageMultipleItems);

      //second request
      service.getAllMaterials(dummyShopId).subscribe((e) => emissions.push(e));
      const secondRequestFirstPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=1&pageable.pageSize=100`,
        method: 'GET'
      });
      secondRequestFirstPage.flush(materialsPageOneItem);

      const secondRequestSecondPage = httpTestController.expectOne({
        url: config.shopDcsURI + `/materials?shopId=${dummyShopId}&pageable.pageNumber=2&pageable.pageSize=100`,
        method: 'GET'
      });
      secondRequestSecondPage.flush(materialsPageMultipleItems);

      //Assert first request 
      expect(emissions[0].length).toEqual(3);
      expect(emissions[0][0]).toBeDefined();
      expect(emissions[0][1]).toBeDefined();
      expect(emissions[0][2]).toBeDefined();

      //Assert second request 
      expect(emissions[1].length).toEqual(3);
      expect(emissions[1][0]).toBeDefined();
      expect(emissions[1][1]).toBeDefined();
      expect(emissions[1][2]).toBeDefined();
    });
  });

  describe('getMockMaterials', () => {
    it('should get materials', () => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const materials = service.getMockMaterials();
      expect(materials[0].id).toBe("Aluminum");
      expect(materials[0].name).toBe("Aluminum (Mock)");
      expect(materials.length).toBe(36);
    });
  });

  describe('getGauges', () => {
    it('should get the gauges by the material id', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      // mock the results so that we can test what we get back
      const testGauges: Gauge[] = [
        { 'gaugeId': 'gauge1Id', 'materialId': 'material1Id', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
        { 'gaugeId': 'gauge2Id', 'materialId': 'material2Id', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
      ];
      const getGaugesSpy = spyOn(service, 'getMockGauges').and.returnValue(testGauges);
      const emissions = [];
      service.getGauges('material1Id').subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getGaugesSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testGauges);
    }));
  });

  describe('getDimensions', () => {
    it('should get the dimensions by the material id', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      // mock the results so that we can test what we get back
      const testDimensions: Dimension[] = [
        { dimensionId: 'dimensionId1', dimension: 1, gauge: 16, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' },
        { dimensionId: 'dimensionId2', dimension: 2, gauge: 16, shape: Shape.Rectangular, pressureClassId: 'pressureClassId1' },
      ];
      const getDimensionsSpy = spyOn(service, 'getMockDimensions').and.returnValue(testDimensions);
      const emissions = [];
      service.getDimensions('pressureClassId1').subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getDimensionsSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testDimensions);
    }));
  });

  describe('getPressureClass', () => {
    it('should get the pressureClasss by the material id', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      // mock the results so that we can test what we get back
      const testPressureClass: PressureClass = { pressureClassId: 'pressureClassId1', name: 'pressureClass 1', standardId: 'standardId1' };

      const getPressureClassSpy = spyOn(service, 'getMockPressureClass').and.returnValue(testPressureClass);
      const emissions = [];
      service.getPressureClass('pressureClassId1').subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getPressureClassSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testPressureClass);
    }));
  });

  describe('getMockGauges', () => {
    it('should get gauges', () => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const gauges = service.getMockGauges('Aluminum');
      expect(gauges.length).toBe(4);
    });
  });

  describe('getStandards', () => {
    it('should get all standards without a non-"mockProject" projectId if there is no projectId', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      // mock the results so that we can test what we get back
      const testStandards: Standard[] = [
        { "standardId": "Aluminum SMACNA", "name": "Aluminum SMACNA (Mock)", projectId: "mockProject", pressureClasses: [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId 1' }] },
        { "standardId": "GalvanizedSteel SMACNA", "name": "Galvanized Steel SMACNA (Mock)", projectId: "projectId", pressureClasses: [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId 2' }] },
        { "standardId": "Galvanized SMACNA Low Pressure", "name": "Galvanized SMACNA Low Pressure (Mock)", pressureClasses: [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId 3' }] },
      ];
      const getStandardsSpy = spyOn(service, 'getMockStandards').and.returnValue(testStandards);
      const emissions = [];
      service.getStandards(null).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getStandardsSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0].length).toBe(2);
      expect(emissions[0]).toEqual([testStandards[0], testStandards[2]]);
    }));

    it('should get standards with projectId or "mockProject" if there is a projectId', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const projectId = 'projectId';
      // mock the results so that we can test what we get back
      const testStandards: Standard[] = [
        { "standardId": "Aluminum SMACNA", "name": "Aluminum SMACNA (Mock)", projectId: "mockProject", pressureClasses: [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId 1' }] },
        { "standardId": "GalvanizedSteel SMACNA", "name": "Galvanized Steel SMACNA (Mock)", projectId: projectId, pressureClasses: [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId 2' }] },
        { "standardId": "Galvanized SMACNA Low Pressure", "name": "Galvanized SMACNA Low Pressure (Mock)", pressureClasses: [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId 3' }] },
      ];
      const getStandardsSpy = spyOn(service, 'getMockStandards').and.returnValue(testStandards);
      const emissions = [];
      service.getStandards(null, 'projectId').subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getStandardsSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0].length).toBe(2);
      expect(emissions[0]).toEqual([testStandards[0], testStandards[1]]);
    }));
  });

  describe('getStandard', () => {
    it('should get a single standard', fakeAsync(() => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      // mock the results so that we can test what we get back
      const testStandard: Standard = { "standardId": "Aluminum SMACNA", "name": "Aluminum SMACNA (Mock)", pressureClasses: [{ name: '2" W.G. (Mock)', pressureClassId: 'pressureClassId' }] };
      const getStandardSpy = spyOn(service, 'getMockStandard').and.returnValue(testStandard);
      const emissions = [];
      service.getStandard(null).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getStandardSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testStandard);
    }));
  });

  describe('getMockStandards', () => {
    it('should get standards', () => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const standards = service.getMockStandards();
      expect(standards[0].standardId).toBe("Aluminum SMACNA Low Pressure");
      expect(standards[0].name).toBe("Aluminum SMACNA Low Pressure (Mock)");
      expect(standards.length).toEqual(service.standards.length);
    });
  });

  describe('getMockStandard', () => {
    it('should get a single standard', () => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const standard = service.getMockStandard('Aluminum SMACNA Low Pressure');
      expect(standard.standardId).toBe('Aluminum SMACNA Low Pressure');
      expect(standard.name).toBe('Aluminum SMACNA Low Pressure (Mock)');
    });
  });

  describe('getMockDimensions', () => {
    it('should get dimensions', () => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      spyOn(service, 'getUuid').and.returnValue('dimensionId');
      service.dimensions = service.createMockDimensions();
      const dimensions = service.getMockDimensions('9d1b2222-79f3-42a9-ae2f-7b5ce0654705');
      expect(dimensions[0].dimensionId).toBe('dimensionId');
      expect(dimensions[0].dimension.toString()).toBe('8');
      expect(dimensions[0].gauge.toString()).toBe('16');
      expect(dimensions.length).toBe(54);
    });
  });

  describe('getMockPressureClass', () => {
    it('should get a single pressure class', () => {
      const service: ShopDcsService = TestBed.inject(ShopDcsService);
      const pressureClass = service.getMockPressureClass('9d1b2222-79f3-42a9-ae2f-7b5ce0654705');
      expect(pressureClass.standardId).toBe('Aluminum SMACNA Low Pressure');
      expect(pressureClass.name).toBe('.5" W.G. (Mock)');
    });
  });
});
