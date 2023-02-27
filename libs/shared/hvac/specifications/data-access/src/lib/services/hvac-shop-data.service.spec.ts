import { TestBed } from '@angular/core/testing';
import { HvacShopDataService } from './hvac-shop-data.service';
import { HvacSpecificationsConfig } from '../config/hvac-specifications.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpResponse } from '@angular/common/http';
import { Shop, ShopCreateRequest } from '@hcworkspace/shared/hvac/specifications/model';

describe('HvacShopDataService', () => {
  const config: HvacSpecificationsConfig = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HvacShopDataService, { provide: HvacSpecificationsConfig, useFactory: () => config }],
    });
  });

  it('should get the shops', () => {
    const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
    const emissions = [];
    service.getAllShops().subscribe((e) => emissions.push(e));

    // TODO - reenable when the service is in use
    // config.hvacShopDataURI = 'https://HvacShopDataTest';

    // const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    // const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
    // const emissions = [];
    // service.getAllShops().subscribe((e) => emissions.push(e));

    // const req = httpTestController.expectOne({
    //   url: config.hvacShopDataURI + '/shops',
    //   method: 'GET',
    // });

    // const shops: Shop[] = [
    //   { "shopId": "shop1Id", "name": "Shop 1" },
    //   { "shopId": "shop2Id", "name": "Shop 2" },
    // ];
    // req.flush(shops);

    // expect(emissions[0]).toEqual(shops);
  });

  it('should create a new shop', () => {
    const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
    const emissions = [];
    service.createShop({name: 'DummyCompanyName'}).subscribe((e) => emissions.push(e));

    // TODO - reenable when the service is in use
    // config.hvacShopDataURI = 'https://HvacShopDataTest';

    // const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    // const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
    // const emissions = [];

    // const shopCreateRequest: ShopCreateRequest = {
    //   "name" : "NewShopName"
    // };

    // service.createShop(shopCreateRequest).subscribe((e) => emissions.push(e));

    // const req = httpTestController.expectOne({
    //   url: config.hvacShopDataURI + '/shops',
    //   method: 'POST',
    // });

    // req.flush(shopCreateRequest);

    // expect(emissions[0]).toEqual(shopCreateRequest);
  });

  it('should get all metals', () => {
    const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
    const emissions = [];
    service.getAllMetals('shopId').subscribe((e) => emissions.push(e));
  });

  it('should get metals', () => {
    const service: HvacShopDataService = TestBed.inject(HvacShopDataService);
    const metals = service.getMetals();
    expect(metals[0].metalId).toBe("0");
    expect(metals[0].name).toBe("Aluminum (Mock)");
  });
});
