import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HvacShopDataService } from './hvac-shop-data.service';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Gauge, Metal, Shop } from '@hcworkspace/shared/hvac/specifications/model';

describe('HvacShopDataService', () => {
  const config: HvacSpecificationsConfig = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HvacShopDataService, { provide: HvacSpecificationsConfig, useFactory: () => config }],
    });
  });

  describe('getShops', () => {
    it('should return 2 records', () => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);

      const shops = service.getMockShops();

      expect(shops.length).toBe(2);
    });
  });

  describe('getShopId', () => {
    it('should return dummyShopId', () => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);

      const shopId = service.getMockShopId();

      expect(shopId).toEqual('dummyShopId');
    });
  });

  describe('getShops', () => {
    it('should get the shops', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // mock the results so that we can test what we get back
      const testShops : Shop[] = [
        { 'shopId': 'testShop1', 'name': 'Test Shop 1' },
        { 'shopId': 'testShop2', 'name': 'Test Shop 2' }
      ];
      const getShopSpy = spyOn(service, 'getMockShops').and.returnValue(testShops);
      const emissions = [];
      service.getShops().subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      // check that the method was called
      expect(getShopSpy).toHaveBeenCalledTimes(1);
      // check that the subscription returns what is expected
      expect(emissions[0]).toEqual(testShops);

      // TODO - reenable when the service is in use
      // config.hvacShopDataURI = 'https://HvacShopDataTest';

      // const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      // const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // const emissions = [];
      // service.getShops().subscribe((e) => emissions.push(e));

      // const req = httpTestController.expectOne({
      //   url: config.hvacShopDataURI + '/shops',
      //   method: 'GET',
      // });

      // const shops: Shop[] = [
      //   { 'shopId': 'shop1Id', 'name': 'Shop 1' },
      //   { 'shopId': 'shop2Id', 'name': 'Shop 2' },
      // ];
      // req.flush(shops);

      // expect(emissions[0]).toEqual(shops);
    }));
  });

  describe('createShop', () => {
    it('should create a new shop', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // mock the results so that we can test what we get back
      const testShop = 'testShop';
      const getShopIdSpy = spyOn(service, 'getMockShopId').and.returnValue(testShop);
      const emissions = [];
      service.createShop({name: 'DummyCompanyName'}).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getShopIdSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testShop);

      // TODO - reenable when the service is in use
      // config.hvacShopDataURI = 'https://HvacShopDataTest';

      // const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
      // const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // const emissions = [];

      // const shopCreateRequest: ShopCreateRequest = {
      //   'name' : 'NewShopName'
      // };

      // service.createShop(shopCreateRequest).subscribe((e) => emissions.push(e));

      // const req = httpTestController.expectOne({
      //   url: config.hvacShopDataURI + '/shops',
      //   method: 'POST',
      // });

      // req.flush(shopCreateRequest);

      // expect(emissions[0]).toEqual(shopCreateRequest);
    }));
  });

  describe('editMetal', () => {
    it('should return an edited metal', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const name = 'New metal name';
      const metalId = 'metalId';
      const request = {name: 'Old metal name'};
      const editedMetal = {name: name, metalId: metalId};
      const editMetalSpy = spyOn(service, 'editMockMetal').and.returnValue(editedMetal);
      const emissions = [];
      service.editMetal(metalId, request).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(editMetalSpy).toHaveBeenCalledTimes(1);
      expect(editMetalSpy).toHaveBeenCalledWith(metalId, request);
      expect(emissions[0]).toEqual(editedMetal);
    }));
  });

  describe('getAllMetals', () => {
    it('should get all metals', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // mock the results so that we can test what we get back
      const testMetals: Metal[] = [
        { "metalId": "Aluminum", "name": "Aluminum (Mock)"},
        { "metalId": "GalvanizedSteel", "name": "Galvanized Steel (Mock)"},
        { "metalId": "StainlessSteel", "name": "Stainless Steel (Mock)"},
        { "metalId": "Titanium", "name": "Titanium (Mock)"},
      ];
      const getMetalsSpy = spyOn(service, 'getMockMetals').and.returnValue(testMetals);
      const emissions = [];
      service.getAllMetals(null).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getMetalsSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testMetals);
    }));
  });

  describe('getMockMetals', () => {
    it('should get metals', () => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const metals = service.getMockMetals();
      expect(metals[0].metalId).toBe("Aluminum");
      expect(metals[0].name).toBe("Aluminum (Mock)");
      expect(metals.length).toBe(4);
    });
  });

  describe('editMockMetal', () => {
    it('should return an edited metal', () => {
      const metalId = 'metalId';
      const name = 'New metal name';
      const request = {name: name, shopId: 'shopId'};
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const editedMetal = service.editMockMetal(metalId, request);

      expect(editedMetal.name).toBe(name);
      expect(editedMetal.metalId).toBe(metalId);
    });
  });

  describe('getGauges', () => {
    it('should get the gauges by the metal id', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // mock the results so that we can test what we get back
      const testGauges: Gauge[] = [
        { 'gaugeId': 'gauge1Id', 'metalId': 'metal1Id', 'imperialThickness': 1, 'metricThickness': 1, 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
        { 'gaugeId': 'gauge2Id', 'metalId': 'metal2Id', 'imperialThickness': 2, 'metricThickness': 2, 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
      ];
      const getGaugesSpy = spyOn(service, 'getMockGauges').and.returnValue(testGauges);
      const emissions = [];
      service.getGauges('metal1Id').subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getGaugesSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testGauges);
    }));
  });

  describe('getMockGauges', () => {
    it('should get gauges', () => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const gauges = service.getMockGauges('Aluminum');
      expect(gauges.length).toBe(4);
    });
  });
});
