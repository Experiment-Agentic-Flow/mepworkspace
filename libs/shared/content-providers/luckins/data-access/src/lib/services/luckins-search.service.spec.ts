import { TestBed } from '@angular/core/testing';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LuckinsSearchService } from './luckins-search.service';
import { LogsFacade, LoggerConfig } from '@hcworkspace/logger';
import { take } from 'rxjs/operators';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { of } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { GridColumn } from '@hcworkspace/content-data';
import { LuckinsDataFilter } from '../models/luckins-data-filter.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsConfig } from '../config/luckins.config';

const config: LuckinsConfig = <any>{};
const loggerConfig: LoggerConfig = <any>{};

let logsFacade: LogsFacade = <any>{
  saveLog() {}
};

const ipAddressFacade: IpAddressFacade = <any>{
  get userIpAddress$() {
    return of('10.0.75.1');
  }
};

const applicationSettingsFacade: ApplicationSettingsFacade = <any>{
  get companySettings$() {
    return of(<any>{});
  }
};

describe('LuckinsSearchService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        LuckinsSearchService,
        { provide: LuckinsConfig, useFactory: () => config },
        { provide: LoggerConfig, useFactory: () => loggerConfig },
        { provide: LogsFacade, useFactory: () => logsFacade },
        {
          provide: IpAddressFacade,
          useFactory: () => ipAddressFacade
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => applicationSettingsFacade
        }
      ]
    })
  );

  it('should be created', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
    expect(service).toBeTruthy();
  });

  it('should getColumns() that are specific for UK content ', () => {
    const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);

    const result = service.getColumns();
    expect(result).toBeTruthy();

    let columns: GridColumn[] = [];
    result.pipe(take(1)).subscribe(c => (columns = c));

    expect(columns).toBeDefined;
    expect(columns.length).toEqual(6);

    expect(columns[0].dataField).toEqual('catalogueNumber');
    expect(columns[0].caption).toEqual('Catalogue Number');

    expect(columns[1].dataField).toEqual('description');
    expect(columns[1].caption).toEqual('Description');

    expect(columns[2].dataField).toEqual('size');
    expect(columns[2].caption).toEqual('Size');

    expect(columns[3].dataField).toEqual('finish');
    expect(columns[3].caption).toEqual('Finish');

    expect(columns[4].dataField).toEqual('price');
    expect(columns[4].caption).toEqual('Price');

    expect(columns[5].dataField).toEqual('per');
    expect(columns[5].caption).toEqual('Per');
  });

  describe('getItemDetails()', () => {
    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const id = '1234';

      const items = [];
      service.getItemDetails(id).subscribe(result => {
        items.push(result);
      });

      const toReturnFittingVM = <any>{
        basicDetails: <any>{
          brandName: ' brandName'
        },
        tSIItemCode: 'tsiCode'
      };

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/itemdetail/' + id);
      testRequest.flush(toReturnFittingVM);

      expect(items.length).toEqual(1);
      expect(items[0]).toEqual(toReturnFittingVM);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins/itemdetail/' + id);
    });

    it('should call httpClient get with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const id = '1234';

      service.getItemDetails(id).subscribe();

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/itemdetail/' + id);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins/itemdetail/' + id);
    });

    it('should catchError when the httpClient GET throws an error or getItemDetails', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const id = '100';
      const itemDetailsUri = config.luckinsURI + '/luckins/itemdetail/' + id;

      let errors = [];
      service.getItemDetails(id).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(itemDetailsUri);

      const message = 'Server Error';
      const code: number = 401;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(itemDetailsUri);
      expect(errors.length).toEqual(1);

      const expectedError = `Http failure response for ${itemDetailsUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get Luckins ItemDetails failed: ${expectedError}`, 'error');
    });
  });

  describe('getContentData()', () => {
    it('should call getContentData() and httpClient post with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const result = service.getContentData((<any>{}) as LuckinsDataFilter);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins');
    });

    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      let data: LuckinsSearchResultsViewModel[];
      service.getContentData(<any>{ searchWords: 'keywordSearch' }).subscribe(result => (data = result));

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins');

      testRequest.flush(<any>[
        {
          tsiItemCode: '1234',
          catalogueNumber: '12catalogueNumber',
          description: 'itemDescription'
        }
      ]);

      expect(data[0]).toEqual(<any>{
        tsiItemCode: '1234',
        catalogueNumber: '12catalogueNumber',
        description: 'itemDescription'
      });
    });

    it('should catchError when the httpClient POST throws an error for getContentData', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const contentDataUri = config.luckinsURI + '/luckins';

      let errors = [];
      service.getContentData(<any>{ searchWords: 'keywordSearch' }).subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne(contentDataUri);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(contentDataUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${contentDataUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get Luckins ContentData failed: ${expectedError}`, 'error');
    });
  });

  describe('getMore()', () => {
    it('should call getMore() and httpClient post with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const items = <any>[];

      const result = service.getMore(items);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/moreResults', items);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins/moreResults', items);
    });

    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      let dataResult: any;
      const items = <any>[];

      service.getMore(items).subscribe(result => (dataResult = result));

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/moreResults', items);

      const expectedResult = [
        <any>{
          tsiItemCode: '1234',
          catalogueNumber: '12catalogueNumber',
          description: 'itemDescription'
        }
      ];

      testRequest.flush(expectedResult);
      expect(dataResult).toEqual(expectedResult);
    });

    it('should catchError when the httpClient POST throws an error for getMore', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const items = <any>[];
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const contentDataUri = config.luckinsURI + '/luckins/moreResults';

      let errors = [];
      service.getMore(items).subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne(contentDataUri, items);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(contentDataUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${contentDataUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get more Luckins ContentData failed: ${expectedError}`, 'error');
    });
  });

  describe('fetchDataPrice()', () => {
    it('should call fetchDataPrice() and httpClient get with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const id = '1234';

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const contentDataUri = config.luckinsURI + '/luckins/fetchDataPrice/' + id;

      const result = service.fetchDataPrice(id);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(contentDataUri);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(contentDataUri);
    });

    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const id = '1234';

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const contentDataUri = config.luckinsURI + '/luckins/fetchDataPrice/' + id;

      let priceResult: any;
      service.fetchDataPrice(id).subscribe(result => (priceResult = result));

      const testRequest = httpTestingController.expectOne(contentDataUri);

      const expectedResult = <any>{
        tsiItemCode: '1234',
        price: '10.5',
        labor: '1.2',
        itemSize: '29mm'
      };

      testRequest.flush(expectedResult);
      expect(priceResult).toEqual(expectedResult);
    });

    it('should catchError when the httpClient GET throws an error for fetchDataPrice', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const id = '1234';
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const contentDataUri = config.luckinsURI + '/luckins/fetchDataPrice/' + id;

      let errors = [];
      service.fetchDataPrice(id).subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne(contentDataUri);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(contentDataUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${contentDataUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get Luckins fetchDataPrice failed: ${expectedError}`, 'error');
    });
  });

  describe('checkForPriceUpdate()', () => {
    it('should call checkForPriceUpdate() and httpClient post with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const pricedItems = <any>{};

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const checkForPriceUpdateUri = config.luckinsURI + '/luckins/checkForPriceUpdate';

      const result = service.checkForPriceUpdate(pricedItems);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(checkForPriceUpdateUri, pricedItems);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(checkForPriceUpdateUri);
    });

    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const concheckForPriceUpdateUri = config.luckinsURI + '/luckins/checkForPriceUpdate';

      const pricedItems = <any>{};
      let priceUpdatesResult: any[];
      service.checkForPriceUpdate(pricedItems).subscribe(result => (priceUpdatesResult = result));

      const testRequest = httpTestingController.expectOne(concheckForPriceUpdateUri, pricedItems);

      const expectedResult = [
        <any>{
          tsiItemCode: '1234',
          price: 10.5
        }
      ];

      testRequest.flush(expectedResult);
      expect(priceUpdatesResult).toEqual(expectedResult);
    });

    it('should catchError when the httpClient POST throws an error for checkForPriceUpdate', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const checkForPriceUpdateUri = config.luckinsURI + '/luckins/checkForPriceUpdate';

      const pricedItems = <any>{};
      let errors = [];
      service.checkForPriceUpdate(pricedItems).subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne(checkForPriceUpdateUri, pricedItems);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(checkForPriceUpdateUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${checkForPriceUpdateUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get Luckins checkForPriceUpdate failed: ${expectedError}`, 'error');
    });
  });

  describe('applyPriceUpdate()', () => {
    it('should call applyPriceUpdate() and httpClient post with correct URL.', () => {
      config.pricingUpdateURI = 'http://priceupdate.service';

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: LuckinsSearchService = TestBed.get(LuckinsSearchService);

      const estimateId = 'esti1234';
      const priceItemsToUpdate = <any>{};

      subject.applyPriceUpdate(estimateId, priceItemsToUpdate).subscribe();

      const testRequest = httpTestingController.expectOne(
        config.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId,
        priceItemsToUpdate
      );

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId);
    });

    it('should catchError when the httpClient POST throws an error for applyPriceUpdate', () => {
      config.pricingUpdateURI = 'http://priceupdate.service';

      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const subject: LuckinsSearchService = TestBed.get(LuckinsSearchService);

      const estimateId = 'esti1234';
      const priceItemsToUpdate = <any>{};
      let errors = [];
      subject.applyPriceUpdate(estimateId, priceItemsToUpdate).subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne(
        'http://priceupdate.service/PriceUpdate/luckins/' + estimateId,
        priceItemsToUpdate
      );

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${config.pricingUpdateURI +
        '/PriceUpdate/luckins/' +
        estimateId}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `apply price updates for Luckins items failed: ${expectedError}`,
        'error'
      );
    });
  });

  describe('createCustomer()', () => {
    it('should call createCustomer() and httpClient get with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const name: string = 'customerName';

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      const result = service.createCustomer(name);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/customer', name);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.luckinsURI + '/luckins/customer', name);
    });

    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.luckinsURI = 'https://dev-luckinsserviceTest';

      let result: string;
      const name: string = 'customerName';

      service.createCustomer(name).subscribe(identifier => (result = identifier));

      const testRequest = httpTestingController.expectOne(config.luckinsURI + '/luckins/customer', name);

      const expectedIdentifier = '12333';

      testRequest.flush(expectedIdentifier);
      expect(result).not.toBeNull();
      expect(result).toEqual(expectedIdentifier);
    });

    it('should catchError when the httpClient POST throws an error for createCustomer', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const name: any = '';
      config.luckinsURI = 'https://dev-luckinsserviceTest';
      const customerUri = config.luckinsURI + '/luckins/customer';

      let errors = [];
      service.createCustomer(name).subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne(customerUri, name);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(customerUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${customerUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`Luckins createCustomer failed: ${expectedError}`, 'error');
    });
  });

  describe('createContractManagementDb()', () => {
    it('should call createContractManagementDb() and httpClient post with correct URL.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.contractManagementURI = 'https://dev-contractManagementTest';

      const isContractEnabled = service.createContractManagementDb();
      expect(isContractEnabled).toBeTruthy();

      isContractEnabled.subscribe();

      const testRequest = httpTestingController.expectOne(config.contractManagementURI + '/createdatabase', null);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.contractManagementURI + '/createdatabase', null);
    });

    it('should return an observable that emits the result.', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.contractManagementURI = 'https://dev-contractManagementTest';

      let isContractEnabled: boolean;

      service.createContractManagementDb().subscribe(isEnabled => (isContractEnabled = isEnabled));

      const testRequest = httpTestingController.expectOne(config.contractManagementURI + '/createdatabase', null);

      testRequest.flush(new HttpResponse<boolean>({ body: true }));
      expect(isContractEnabled).toBeTruthy();
    });

    it('should catchError when the httpClient POST throws an error for createContractManagementDb', () => {
      const service: LuckinsSearchService = TestBed.get(LuckinsSearchService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      config.contractManagementURI = 'https://dev-luckinsserviceTest';
      const createDBUri = config.contractManagementURI + '/createdatabase';

      let errors = [];
      service.createContractManagementDb().subscribe({ error: result => errors.push(result) });

      const testRequest = httpTestingController.expectOne(createDBUri, null);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(createDBUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${createDBUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `create Contract Management database failed: ${expectedError}`,
        'error'
      );
    });
  });

  describe('setError()', () => {
    it('Should set appropriate error', () => {
      const service = TestBed.get(LuckinsSearchService) as LuckinsSearchService;

      const emits = [];

      service.error$.subscribe(error => {
        emits.push(error);
      });

      service.setError('error1');
      service.setError('error2');

      expect(emits.length).toEqual(3);
      expect(emits[1]).toEqual('error1');
      expect(emits[2]).toEqual('error2');
    });
  });
});
