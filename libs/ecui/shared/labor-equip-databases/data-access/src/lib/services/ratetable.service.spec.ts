import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { DatabaseService } from './databases.service';

import { RatetableService } from './ratetable.service';

describe('RatetableService', () => {
  let service: RatetableService;

  const labeqRatetable = (
    id: string,
    databaseId: string,
    code: string = '',
    name: string = '',
    baseRateColumns: BaseRateColumn[] = [],
    userRateColumns: UserRateColumn[] = [],
    isDeleted: boolean = false,
    lastModified: Date = new Date()
    ): LabEqRateTableDto => ({
      id,
      databaseId,
      code,
      name,
      baseRateColumns,
      userRateColumns,
      isDeleted,
      lastModified
  });
  const configStub = {
    get laborEquipDatabasesURI() {
      return '';
    }
  } as LaborEquipDatabasesConfig;

  const config: LaborEquipDatabasesConfig = <any>{ laborEquipDatabasesURI: 'https://dev-labeqRatestableTest' };


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RatetableService,
        { provide: LaborEquipDatabasesConfig, useFactory: () => config }
      ]
    });
    service = TestBed.inject(RatetableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should check getDbRatetables', () => {
    const service: RatetableService = TestBed.inject(RatetableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    const results = [];
    const ratetable = [labeqRatetable('1', databaseId, 'test1', 'Test 1'), labeqRatetable('2', '2', 'test2', 'Test 2')];
    service.getDbRatetables(databaseId).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/getByDbId/${databaseId}`);
    testRequest.flush(ratetable);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('Test 1');
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('Test 2');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/getByDbId/${databaseId}`);
  });

  it('should check createRatetable', () => {
    const service: RatetableService = TestBed.inject(RatetableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqRateTableDto;
    const ratetable = labeqRatetable('1', databaseId, 'test1', 'Test 1');
    service.createRatetable(ratetable).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable`);
    testRequest.flush(ratetable);

    expect(results).toBeDefined();
    expect(results.id).toBe('1');
    expect(results.name).toBe('Test 1');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable`);
  });

  it('should check updateRatetable', () => {
    const service: RatetableService = TestBed.inject(RatetableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqRateTableDto;
    const ratetable = labeqRatetable('1', databaseId, 'test1', 'Test 1');
    service.updateRatetable(ratetable).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable`);
    testRequest.flush(ratetable);

    expect(results).toBeDefined();
    expect(results.id).toBe('1');
    expect(results.name).toBe('Test 1');
    expect(testRequest.request.method).toEqual('PUT');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable`);
  });

  it('should check deleteRatetable', () => {
    const service: RatetableService = TestBed.inject(RatetableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:boolean;
    const ratetable = labeqRatetable('1', databaseId, 'test1', 'Test 1');
    service.deleteRatetable(ratetable.id).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/1`);    
    testRequest.flush(true);

    expect(results).toBeTruthy();
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/1`);
  });
});
