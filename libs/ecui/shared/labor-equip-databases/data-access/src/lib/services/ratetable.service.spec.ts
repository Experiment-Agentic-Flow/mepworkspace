import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto, MemberBaseRate, MemberUserRate } from '../models/dto/labeqratetablememberdto';
import { DatabaseService } from './databases.service';

import { RateTableService } from './ratetable.service';

describe('RateTableService', () => {
  let service: RateTableService;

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

  const labeqRatetableMember = (
    id: string,
    databaseId: string,
    rateTableId: string = '34',
    tradeId: string = '12',
    hidden: boolean = false,
    baseRates: MemberBaseRate[] = [],
    userRates: MemberUserRate[] = [],
    isDeleted: boolean = false,
    lastModified: Date = new Date()
    ): LabEqRateTableMemberDto => ({
      id,
      databaseId,
      rateTableId,
      tradeId,
      hidden,
      baseRates,
      userRates,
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
        RateTableService,
        { provide: LaborEquipDatabasesConfig, useFactory: () => config }
      ]
    });
    service = TestBed.inject(RateTableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should check getDbRateTables', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    const results = [];
    const ratetable = [labeqRatetable('1', databaseId, 'test1', 'Test 1'), labeqRatetable('2', '2', 'test2', 'Test 2')];
    service.getDbRateTables(databaseId).subscribe(result => {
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

  it('should check createRateTable', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqRateTableDto;
    const ratetable = labeqRatetable('1', databaseId, 'test1', 'Test 1');
    service.createRateTable(ratetable).subscribe(result => {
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

  it('should check updateRateTable', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqRateTableDto;
    const ratetable = labeqRatetable('1', databaseId, 'test1', 'Test 1');
    service.updateRateTable(ratetable).subscribe(result => {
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

  it('should check deleteRateTable', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:boolean;
    const ratetable = labeqRatetable('1', databaseId, 'test1', 'Test 1');
    service.deleteRateTable(ratetable.id).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/1`);    
    testRequest.flush(true);

    expect(results).toBeTruthy();
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/1`);
  });

  //RateTableMembers
  it('should check createRateTableMembers', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqRateTableMemberDto;
    const ratetableMember = labeqRatetableMember('MemberId 1', databaseId, 'test1', 'Test 1');
    service.createRateTableMember(ratetableMember).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
    testRequest.flush(ratetableMember);

    expect(results).toBeDefined();
    expect(results.id).toBe('MemberId 1');
    expect(results.rateTableId).toBe('test1');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
  });

  it('should check updateRateTableMember', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqRateTableMemberDto;
    const ratetableMember = labeqRatetableMember('1', databaseId, 'test1', 'Test 1', true);
    service.updateRateTableMember(ratetableMember).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
    testRequest.flush(ratetableMember);

    expect(results).toBeDefined();
    expect(results.id).toBe('1');
    expect(results.hidden).toBe(true);
    expect(testRequest.request.method).toEqual('PUT');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
  });

  it('should check deleteRateTableMembers', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:boolean;
    const ratetableMember = labeqRatetableMember('1', databaseId, 'test1', 'Test 1');
    service.deleteRateTableMembers([ratetableMember.id]).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/batchDelete/1`);    
    testRequest.flush(true);

    expect(results).toBeTruthy();
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/batchDelete/1`);
  });

  it('should check getRateTableMemberss', () => {
    const service: RateTableService = TestBed.inject(RateTableService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const ratetableId = "rateTableId 1";
    const results = [];
    const ratetableMember = [labeqRatetableMember('1', 'dbId1', ratetableId, 'Test 1'), labeqRatetableMember('2', 'dbId2', 'test2', 'Test 2')];
    service.getRateTableMembersByTableId(ratetableMember[0].rateTableId).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/getByTableId/${ratetableId}`);
    testRequest.flush(ratetableMember);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/getByTableId/${ratetableId}`);
  });
});
