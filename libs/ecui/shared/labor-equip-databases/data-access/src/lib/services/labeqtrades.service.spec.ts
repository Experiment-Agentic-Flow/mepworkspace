import { TestBed } from '@angular/core/testing';

import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { LabEqTradesService } from './labeqtrades.service';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LaborEquipTradesConfig } from '../config/labor-equip-trades.config';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService.spec';
import { of } from 'rxjs';

const config: LaborEquipTradesConfig = <any>{ labeqTradesURI: 'https://dev-labeqTradesTest' };
describe(LabEqTradesService.name, () => {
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

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: LaborEquipTradesConfig, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: LabEqTradesService = TestBed.inject(LabEqTradesService);
    expect(service).toBeTruthy();
  });

  it('should check getAllLabEqTrades', () => {
    const service: LabEqTradesService = TestBed.inject(LabEqTradesService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const trade = [labeqtrade('1', '1', 'test1', 'Test 1'), labeqtrade('2', '2', 'test2', 'Test 2')];
    service.getAllLabEqTrades().subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipTradesURI}/labeqtrade/`);
    testRequest.flush(trade);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('Test 1');
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('Test 2');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.laborEquipTradesURI}/labeqtrade/`);
  });

  it('should check duplicateLabEqTrade', () => {
    const service: LabEqTradesService = TestBed.inject(LabEqTradesService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const LabEqTrade = labeqtrade('1', '1', 'dup', 'duplicate');
    service.duplicateLabEqTrade(LabEqTrade.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.laborEquipTradesURI}/labeqtrade/${LabEqTrade.id}/duplicate`);
    testRequest.flush(LabEqTrade);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('duplicate');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.laborEquipTradesURI}/labeqtrade/${LabEqTrade.id}/duplicate`);
  });

  it('should check getExisitingLabEqTradeData', () => {
    const service: LabEqTradesService = TestBed.inject(LabEqTradesService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const LabEqTrade1 = labeqtrade('1', '1', 'new', 'newLabEqTradeText');
    const LabEqTrade2 = labeqtrade('2', '1', 'old', 'oldLabEqTradeText')
    service.getExisitingLabEqTradeData(LabEqTrade1.code).subscribe(result => {
      results.push(result);
    })

    const testRequest1 = httpTestingController.expectOne(`${config.laborEquipTradesURI}/labeqtrade/ValidateLabEqTradeChange/${LabEqTrade1.code}`);
    testRequest1.flush(LabEqTrade1);

    service.getExisitingLabEqTradeData(LabEqTrade2.code, LabEqTrade2.id).subscribe(result => {
      results.push(result);
    })

    const testRequest2 = httpTestingController.expectOne(`${config.laborEquipTradesURI}/labeqtrade/ValidateLabEqTradeChange/${LabEqTrade2.code}/${LabEqTrade2.id}`);
    testRequest2.flush(LabEqTrade2);

    expect(results).toBeDefined();
    expect(results.length).toBe(2);

    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('newLabEqTradeText');

    expect(results[1].id).toBe('2');
    expect(results[1].name).toBe('oldLabEqTradeText');

    expect(testRequest1.request.method).toEqual('GET');
    expect(testRequest1.request.url).toEqual(`${config.laborEquipTradesURI}/labeqtrade/ValidateLabEqTradeChange/${LabEqTrade1.code}`);

    expect(testRequest2.request.method).toEqual('GET');
    expect(testRequest2.request.url).toEqual(`${config.laborEquipTradesURI}/labeqtrade/ValidateLabEqTradeChange/${LabEqTrade2.code}/${LabEqTrade2.id}`);
  });

  it('should check hardDeleteLabEqTrade', () => {
    const service: LabEqTradesService = TestBed.inject(LabEqTradesService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const LabEqTrade = labeqtrade('1', '1', 'hard', 'harddelete');
    service.hardDeleteLabEqTrade(LabEqTrade.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.laborEquipTradesURI}/labeqtrade/${LabEqTrade.id}/hard`);
    testRequest.flush(LabEqTrade);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('harddelete');
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.laborEquipTradesURI}/labeqtrade/${LabEqTrade.id}/hard`);
  });
});

export class LabEqTradesServiceStub extends CrudServiceStub {
  static provide() { return { provide: LabEqTradesService, useFactory: () => new LabEqTradesServiceStub() } }

  getAllLabEqTrades() { return of([]); }
  duplicateLabEqTrade(id: string) { return of(undefined); }
  getExisitingLabEqTradeData(labEqTradeText: string, id?: string) { return of(undefined); } 
  hardDeleteLabEqTrade(id: string) { return of(undefined) } 
}