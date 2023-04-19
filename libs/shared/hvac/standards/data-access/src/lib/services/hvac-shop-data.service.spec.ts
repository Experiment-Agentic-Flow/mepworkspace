import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HvacShopDataService } from './hvac-shop-data.service';
import { HvacStandardsConfig } from '../config/hvac-standards.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Gauge, Metal, UpdateMetalRequest, Shop, Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';

describe('HvacShopDataService', () => {
  const config: HvacStandardsConfig = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HvacShopDataService, { provide: HvacStandardsConfig, useFactory: () => config }],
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

  describe('editStandard', () => {
    it('should return an edited standard', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const name = 'New standard name';
      const standardId = 'standardId';
      const metalId = 'metalId';
      const metalName = 'metalName';
      const pressureClasses = [{name: '2" W.G. (Mock)'}];
      const request = {name: 'Old standard name',  metalId: metalId, metalName: metalName, pressureClasses: pressureClasses};
      const editedStandard = {name: name, standardId: standardId, metalId: metalId, metalName: metalName, pressureClasses: pressureClasses};
      const editStandardSpy = spyOn(service, 'editMockStandard').and.returnValue(editedStandard);
      const emissions = [];
      service.editStandard(standardId, request).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(editStandardSpy).toHaveBeenCalledTimes(1);
      expect(editStandardSpy).toHaveBeenCalledWith(standardId, request);
      expect(emissions[0]).toEqual(editedStandard);
    }));
  });

  // this really can't be tested without a backend
  describe('deleteStandard', () => {
    it('should delete a standard', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // mock the results so that we can test what we get back
      const standardId = 'Aluminum SMACNA';
      const emissions = [];
      service.deleteStandard(standardId).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(emissions[0]).toEqual(standardId);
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
      expect(metals.length).toBe(36);
    });
  });

  describe('editMockMetal', () => {
    it('should return an edited metal', () => {
      const metalId = 'metalId';
      const name = 'New metal name';
      const request : UpdateMetalRequest = {name: name};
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
        { 'gaugeId': 'gauge1Id', 'metalId': 'metal1Id', 'gaugeNumber': 'gaugeNumber1', 'cost': 1.00, 'weight': 1.00, },
        { 'gaugeId': 'gauge2Id', 'metalId': 'metal2Id', 'gaugeNumber': 'gaugeNumber2', 'cost': 2.00, 'weight': 2.00, },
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

  describe('getStandards', () => {
    it('should get all standards', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // mock the results so that we can test what we get back
      const testStandards: Standard[] = [
        { "standardId": "Aluminum SMACNA", "name": "Aluminum SMACNA (Mock)", "metalId": "Aluminum", "metalName": "Aluminum (Mock)", pressureClasses: [{name: '2" W.G. (Mock)'}]},
        { "standardId": "GalvanizedSteel SMACNA", "name": "Galvanized Steel SMACNA (Mock)", "metalId": "GalvanizedSteel", "metalName": "Galvanized Steel (Mock)", pressureClasses: [{name: '2" W.G. (Mock)'}]},
      ];
      const getStandardsSpy = spyOn(service, 'getMockStandards').and.returnValue(testStandards);
      const emissions = [];
      service.getStandards(null).subscribe((e) => emissions.push(e));

      // account for the delay
      tick(1501);

      expect(getStandardsSpy).toHaveBeenCalledTimes(1);
      expect(emissions[0]).toEqual(testStandards);
    }));
  });

  describe('getStandard', () => {
    it('should get a single standard', fakeAsync(() => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      // mock the results so that we can test what we get back
      const testStandard: Standard = { "standardId": "Aluminum SMACNA", "name": "Aluminum SMACNA (Mock)", "metalId": "Aluminum", "metalName": "Aluminum (Mock)", pressureClasses: [{name: '2" W.G. (Mock)'}]};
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
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const standards = service.getMockStandards();
      expect(standards[0].standardId).toBe("Aluminum SMACNA Low Pressure");
      expect(standards[0].name).toBe("Aluminum SMACNA Low Pressure (Mock)");
      expect(standards.length).toBe(37);
    });
  });

  describe('getMockStandard', () => {
    it('should get a single standard', () => {
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const standard = service.getMockStandard('Aluminum SMACNA Low Pressure');
      expect(standard.standardId).toBe('Aluminum SMACNA Low Pressure');
      expect(standard.name).toBe('Aluminum SMACNA Low Pressure (Mock)');
    });
  });

  describe('editMockStandard', () => {
    it('should return an edited standard', () => {
      const standardId = 'standardId';
      const name = 'New standard name';
      const metalId = 'metalId';
      const metalName = 'metalName';
      const pressureClasses = [{name: '2" W.G. (Mock)'}];
      const request : UpdateStandardRequest = {name: name, metalId: metalId, metalName: metalName, pressureClasses: pressureClasses};
      const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
      const editedStandard = service.editMockStandard(standardId, request);

      expect(editedStandard.name).toBe(name);
      expect(editedStandard.standardId).toBe(standardId);
    });
  });
});
