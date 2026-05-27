import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { BaseRateColumn } from '../models/dto/base-rate-column';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { UserRateColumn } from '../models/dto/user-rate-column';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';
import { MemberBaseRate } from '../models/dto/member-base-rate';
import { MemberUserRate } from '../models/dto/member-user-rate';

import { RateTableService } from './ratetable.service';
import { RateTableServiceStub } from './ratetable.service.stub';

describe('RateTableService', () => {
  let service: RateTableService;

  const labeqRateTable = (
    id: string,
    databaseId: string,
    name: string = '',
    currency = '',
    multiplier = 1,
    notes = '',
    baseRateColumns: BaseRateColumn[] = [],
    userRateColumns: UserRateColumn[] = [],
    isDeleted: boolean = false,
    lastModified: Date = new Date()
  ): LabEqRateTableDto => ({
    id,
    databaseId,
    name,
    currency,
    multiplier,
    notes,
    baseRateColumns,
    userRateColumns,
    isDeleted,
    lastModified
  });

  const labeqRateTableMember = (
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
    memberBaseRates: baseRates,
    memberUserRates: userRates,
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

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getDbRateTables', () => {
    it('should check getDbRateTables', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      const results = [];
      const rateTable = [labeqRateTable('1', databaseId, 'Test 1'), labeqRateTable('2', '2', 'Test 2')];
      service.getDbRateTables(databaseId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/getByDbId/${databaseId}`);
      testRequest.flush(rateTable);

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
  });

  describe('createRateTable', () => {
    it('should check createRateTable', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:LabEqRateTableDto;
      const rateTable = labeqRateTable('1', databaseId, 'Test 1');
      service.createRateTable(rateTable).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable`);
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable`);
    });
  });

  describe('updateRateTable', () => {
    it('should check updateRateTable', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:LabEqRateTableDto;
      const rateTable = labeqRateTable('1', databaseId, 'Test 1');
      service.updateRateTable(rateTable).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable`);
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable`);
    });
  });

  describe('deleteRateTable', () => {
    it('should check deleteRateTable', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:boolean;
      const rateTable = labeqRateTable('1', databaseId, 'Test 1');
      service.deleteRateTable(rateTable.id).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/1`);
      testRequest.flush(true);

      expect(results).toBeTruthy();
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/1`);
    });
  });

  describe('createRateTableMember', () => {
    it('should check createRateTableMembers', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:LabEqRateTableMemberDto;
      const rateTableMember = labeqRateTableMember('MemberId 1', databaseId, 'rt1', 't1');
      service.createRateTableMember(rateTableMember).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
      testRequest.flush(rateTableMember);

      expect(results).toBeDefined();
      expect(results.id).toBe('MemberId 1');
      expect(results.rateTableId).toBe('rt1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
    });
  });

  describe('updateRateTableMember', () => {
    it('should check updateRateTableMember', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:LabEqRateTableMemberDto[];
      const rateTableMember = labeqRateTableMember('1', databaseId, 'rt1', 't1', true);
      service.updateRateTableMember([rateTableMember]).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
      testRequest.flush(rateTableMember);

      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`);
    });
  });

  describe('deleteRateTableMembers', () => {
    it('should check deleteRateTableMembers', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = "1";
      let results:boolean;
      const rateTableMember = labeqRateTableMember('1', databaseId, 'rt1', 't1');
      service.deleteRateTableMembers([rateTableMember.id]).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/batchDelete/1`);
      testRequest.flush(true);

      expect(results).toBeTruthy();
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/batchDelete/1`);
    });
  });

  describe('getRateTableMembersByTableId', () => {
    it('should check getRateTableMembers', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const rateTableId = "rateTableId 1";
      const results = [];
      const rateTableMember = [labeqRateTableMember('1', 'dbId1', rateTableId, 'Test 1'), labeqRateTableMember('2', 'dbId2', rateTableId, 't1')];
      service.getRateTableMembersByTableId(rateTableMember[0].rateTableId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/getByTableId/${rateTableId}`);
      testRequest.flush(rateTableMember);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/rateTableMember/getByTableId/${rateTableId}`);
    });
  });

  describe('general', () => {
    it('should RateTableServiceStub', () => { // COVERAGE_ONLY
      const stub = new RateTableServiceStub();
      const provide = RateTableServiceStub.provide();
      provide.useFactory();

      expect(stub.getAllRateTables()).toBeTruthy();
      expect(stub.getAllRateTableMembers()).toBeTruthy();
    });
  });

  describe('addBaseRate', () => {
    it('should call an http post when calling addBaseRate', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      const rateTableId = '1';

      let results: LabEqRateTableDto;
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-id-1';
      baseRateColumn.name = 'br-name';

      const rateTable = labeqRateTable(rateTableId, databaseId, 'Test 1');

      service.addBaseRate(rateTableId, baseRateColumn).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/AddBaseRate/${rateTableId}`
      );
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe(rateTableId);
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/AddBaseRate/${rateTableId}`);
    });
  });

  describe('removeBaseRate', () => {
    it('should call an http post when calling removeBaseRate', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      const rateTableId = '1';

      let results: LabEqRateTableDto;
      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-id-1';
      baseRateColumn.name = 'br-name';

      const rateTable = labeqRateTable(rateTableId, databaseId, 'Test 1');

      service.removeBaseRate(rateTableId, baseRateColumn).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/RemoveBaseRate/${rateTableId}`
      );
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe(rateTableId);
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/RemoveBaseRate/${rateTableId}`);
    });
  });

  describe('addUserRate', () => {
    it('should call an http post when calling addUserRate', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      const rateTableId = '1';

      let results: LabEqRateTableDto;
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'ur-id-1';
      userRateColumn.name = 'ur-name';

      const rateTable = labeqRateTable(rateTableId, databaseId, 'Test 1');

      service.addUserRate(rateTableId, userRateColumn).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/AddUserRate/${rateTableId}`
      );
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe(rateTableId);
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/AddUserRate/${rateTableId}`);
    });
  });

  describe('removeUserRate', () => {
    it('should call an http post when calling removeUserRate', () => {
      const service: RateTableService = TestBed.inject(RateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      const rateTableId = '1';

      let results: LabEqRateTableDto;
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'ur-id-1';
      userRateColumn.name = 'ur-name';

      const rateTable = labeqRateTable(rateTableId, databaseId, 'Test 1');

      service.removeUserRate(rateTableId, userRateColumn).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/RemoveUserRate/${rateTableId}`
      );
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe(rateTableId);
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/RemoveUserRate/${rateTableId}`);
    });
  });
});
