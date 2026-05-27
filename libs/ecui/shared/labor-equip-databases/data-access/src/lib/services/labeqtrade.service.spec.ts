import { TestBed } from '@angular/core/testing';

import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { LabEqTradeService } from './labeqtrade.service';
import { LabEqTradeServiceStub } from './labeqtrade.service.stub';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { MockLabEqTradeDto } from '../models/dto/mock-lab-eq-trade-dto';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';

describe('LabEqTradeService', () => {
  const labeqtrade = (
    id: string,
    databaseId: string,
    code: string = '',
    name: string = '',
    isDeleted: boolean = false,
    lastModified: Date = new Date()
  ): LabEqTradeDto => ({
    id,
    databaseId: databaseId,
    code,
    name,
    isDeleted,
    lastModified
  });
  const config: LaborEquipDatabasesConfig = <any>{ laborEquipDatabasesURI: 'https://dev-labeqTradesTest' };

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: LaborEquipDatabasesConfig, useFactory: () => config }]
  }));

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      expect(service).toBeTruthy();
    });
  });

  describe('getDbTrades', () => {
    it('should check getDbTrades', () => {
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      const results = [];
      const trade = [labeqtrade('1', databaseId, 'test1', 'Test 1'), labeqtrade('2', '2', 'test2', 'Test 2')];
      service.getDbTrades(databaseId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade/getByDbId/${databaseId}`);
      testRequest.flush(trade);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].name).toBe('Test 1');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].name).toBe('Test 2');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade/getByDbId/${databaseId}`);
    });
  });

  describe('createTrade', () => {
    it('should check createTrade', () => {
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:LabEqTradeDto;
      const trade = labeqtrade('1', databaseId, 'test1', 'Test 1');
      service.createTrade(trade).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade`);
      testRequest.flush(trade);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade`);
    });
  });

  describe('updateTrade', () => {
    it('should check updateTrade', () => {
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:LabEqTradeDto;
      const trade = labeqtrade('1', databaseId, 'test1', 'Test 1');
      service.updateTrade(trade).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade`);
      testRequest.flush(trade);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade`);
    });
  });

  describe('deleteTrade', () => {
    it('should check deleteTrade', () => {
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:boolean;
      const trade = labeqtrade('1', databaseId, 'test1', 'Test 1');
      service.deleteTrade(trade.id).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade/${trade.id}`);
      testRequest.flush(trade);

      expect(results).toBeDefined();
      expect(results).toBeTrue;
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade/${trade.id}`);
    });
  });

  describe('duplicateLabEqTrade', () => {
    it('should check duplicateLabEqTrade', () => {
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const labEqTrade = labeqtrade('1', '1', 'dup', 'duplicate');
      service.duplicateLabEqTrade(labEqTrade.id).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade/${labEqTrade.id}/duplicate`);
      testRequest.flush(labEqTrade);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('duplicate');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade/${labEqTrade.id}/duplicate`);
    });
  });

  describe('getExisitingLabEqTradeData', () => {
    it('should check getExisitingLabEqTradeData', () => {
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const labEqTrade1 = labeqtrade('1', '1', 'new', 'newLabEqTradeText');
      const labEqTrade2 = labeqtrade('2', '1', 'old', 'oldLabEqTradeText');
      service.getExisitingLabEqTradeData(labEqTrade1.code).subscribe(result => {
        results.push(result);
      });

      const testRequest1 = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade/ValidateLabEqTradeChange/${labEqTrade1.code}`);
      testRequest1.flush(labEqTrade1);

      service.getExisitingLabEqTradeData(labEqTrade2.code, labEqTrade2.id).subscribe(result => {
        results.push(result);
      });

      const testRequest2 = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade/ValidateLabEqTradeChange/${labEqTrade2.code}/${labEqTrade2.id}`);
      testRequest2.flush(labEqTrade2);

      expect(results).toBeDefined();
      expect(results.length).toBe(2);

      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('newLabEqTradeText');

      expect(results[1].id).toBe('2');
      expect(results[1].name).toBe('oldLabEqTradeText');

      expect(testRequest1.request.method).toEqual('GET');
      expect(testRequest1.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade/ValidateLabEqTradeChange/${labEqTrade1.code}`);

      expect(testRequest2.request.method).toEqual('GET');
      expect(testRequest2.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade/ValidateLabEqTradeChange/${labEqTrade2.code}/${labEqTrade2.id}`);
    });
  });

  describe('hardDeleteLabEqTrade', () => {
    it('should check hardDeleteLabEqTrade', () => {
      const service: LabEqTradeService = TestBed.inject(LabEqTradeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const labEqTrade = labeqtrade('1', '1', 'hard', 'harddelete');
      service.hardDeleteLabEqTrade(labEqTrade.id).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/trade/${labEqTrade.id}/hard`);
      testRequest.flush(labEqTrade);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('harddelete');
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/trade/${labEqTrade.id}/hard`);
    });
  });

  describe('general', () => {
    it('should MockLabEqTradeDto', () => {
      const mocks = MockLabEqTradeDto.getMockTrades();
      expect(mocks.length).toBeGreaterThan(0);
    });

    it('should LabEqTradeServiceStub', () => { // COVERAGE_ONLY
      const stub = new LabEqTradeServiceStub();
      const provide = LabEqTradeServiceStub.provide();
      provide.useFactory();

      expect(stub.getAllTrades()).toBeTruthy();
    });
  });
});
