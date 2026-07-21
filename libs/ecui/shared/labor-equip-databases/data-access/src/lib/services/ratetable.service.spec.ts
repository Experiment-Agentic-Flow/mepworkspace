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
  let httpTestingController: HttpTestingController;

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
    lastModified,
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
    lastModified,
  });

  const config: LaborEquipDatabasesConfig = <any>{ laborEquipDatabasesURI: 'https://dev-labeqRatestableTest' };

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [RateTableService, { provide: LaborEquipDatabasesConfig, useFactory: () => config }],
    });
    service = TestBed.inject(RateTableService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getDbRateTables', () => {
    it('should return rate tables for a database when called with a databaseId', () => {
      const databaseId = '1';
      const results: LabEqRateTableDto[][] = [];
      const rateTable = [labeqRateTable('1', databaseId, 'Test 1'), labeqRateTable('2', '2', 'Test 2')];

      service.getDbRateTables(databaseId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/getByDbId/${databaseId}`
      );
      testRequest.flush(rateTable);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].name).toBe('Test 1');
      expect(results[0][0].databaseId).toBe(databaseId);
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].name).toBe('Test 2');
      expect(testRequest.request.method).toEqual('GET');
    });
  });

  describe('createRateTable', () => {
    it('should send a POST request with the rate table body and return the created rate table', () => {
      const databaseId = '1';
      let results: LabEqRateTableDto;
      const rateTable = labeqRateTable('1', databaseId, 'Test 1', 'USD', 1.5);

      service.createRateTable(rateTable).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable`);
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1');
      expect(results.databaseId).toBe(databaseId);
      expect(results.currency).toBe('USD');
      expect(results.multiplier).toBe(1.5);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(rateTable);
    });
  });

  describe('updateRateTable', () => {
    it('should send a PUT request with the rate table body and return the updated rate table', () => {
      const databaseId = '1';
      let results: LabEqRateTableDto;
      const rateTable = labeqRateTable('1', databaseId, 'Test 1 Updated', 'EUR', 2);

      service.updateRateTable(rateTable).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable`);
      testRequest.flush(rateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1 Updated');
      expect(results.currency).toBe('EUR');
      expect(results.multiplier).toBe(2);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.body).toEqual(rateTable);
    });
  });

  describe('deleteRateTable', () => {
    it('should send a DELETE request and return true when rate table is deleted', () => {
      const rateTable = labeqRateTable('1', 'db1', 'Test 1');
      let results: boolean;

      service.deleteRateTable(rateTable.id).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/1`);
      testRequest.flush(true);

      expect(results).toBe(true);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/1`);
    });
  });

  describe('createRateTableMember', () => {
    it('should send a POST request with the member body and return the created rate table member', () => {
      const databaseId = '1';
      let results: LabEqRateTableMemberDto;
      const rateTableMember = labeqRateTableMember('MemberId 1', databaseId, 'rt1', 't1');

      service.createRateTableMember(rateTableMember).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`
      );
      testRequest.flush(rateTableMember);

      expect(results).toBeDefined();
      expect(results.id).toBe('MemberId 1');
      expect(results.rateTableId).toBe('rt1');
      expect(results.tradeId).toBe('t1');
      expect(results.databaseId).toBe(databaseId);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(rateTableMember);
    });
  });

  describe('updateRateTableMember', () => {
    it('should send a PUT request with member array body and return the updated rate table member', () => {
      const databaseId = '1';
      let results: LabEqRateTableMemberDto[];
      const rateTableMember = labeqRateTableMember('1', databaseId, 'rt1', 't1', true);

      service.updateRateTableMember([rateTableMember]).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/rateTableMember/`
      );
      testRequest.flush([rateTableMember]);

      expect(results).toBeDefined();
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('1');
      expect(results[0].rateTableId).toBe('rt1');
      expect(results[0].hidden).toBe(true);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.body).toEqual([rateTableMember]);
    });
  });

  describe('deleteRateTableMembers', () => {
    it('should send a DELETE request and return true when rate table members are deleted', () => {
      const rateTableMember = labeqRateTableMember('1', 'db1', 'rt1', 't1');
      let results: boolean;

      service.deleteRateTableMembers([rateTableMember.id]).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/ratetable/batchDelete/1`);
      testRequest.flush(true);

      expect(results).toBe(true);
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/ratetable/batchDelete/1`);
    });
  });

  describe('getRateTableMembersByTableId', () => {
    it('should return all members for a rate table when called with a rateTableId', () => {
      const rateTableId = 'rateTableId 1';
      const results: LabEqRateTableMemberDto[][] = [];
      const rateTableMembers = [
        labeqRateTableMember('1', 'dbId1', rateTableId, 'trade1'),
        labeqRateTableMember('2', 'dbId2', rateTableId, 'trade2'),
      ];

      service.getRateTableMembersByTableId(rateTableId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/ratetable/rateTableMember/getByTableId/${rateTableId}`
      );
      testRequest.flush(rateTableMembers);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].rateTableId).toBe(rateTableId);
      expect(results[0][0].tradeId).toBe('trade1');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].tradeId).toBe('trade2');
      expect(testRequest.request.method).toEqual('GET');
    });
  });

  describe('general', () => {
    it('should RateTableServiceStub', () => {
      // COVERAGE_ONLY
      const stub = new RateTableServiceStub();
      const provide = RateTableServiceStub.provide();
      provide.useFactory();

      expect(stub.getAllRateTables()).toBeTruthy();
      expect(stub.getAllRateTableMembers()).toBeTruthy();
    });
  });

  describe('addBaseRate', () => {
    it('should send a POST request with the base rate column body and return the updated rate table', () => {
      const databaseId = '1';
      const rateTableId = '1';
      let results: LabEqRateTableDto;

      const baseRateColumn = new BaseRateColumn();
      baseRateColumn.id = 'br-id-1';
      baseRateColumn.name = 'br-name';

      const rateTable = labeqRateTable(rateTableId, databaseId, 'Test 1', 'USD', 1, '', [baseRateColumn]);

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
      expect(results.baseRateColumns).toContainEqual(baseRateColumn);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(baseRateColumn);
    });
  });

  describe('removeBaseRate', () => {
    it('should send a POST request with the base rate column body and return the rate table without that column', () => {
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
      expect(results.baseRateColumns).toEqual([]);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(baseRateColumn);
    });
  });

  describe('addUserRate', () => {
    it('should send a POST request with the user rate column body and return the updated rate table', () => {
      const databaseId = '1';
      const rateTableId = '1';
      let results: LabEqRateTableDto;

      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'ur-id-1';
      userRateColumn.name = 'ur-name';

      const rateTable = labeqRateTable(rateTableId, databaseId, 'Test 1', 'USD', 1, '', [], [userRateColumn]);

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
      expect(results.userRateColumns).toContainEqual(userRateColumn);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(userRateColumn);
    });
  });

  describe('removeUserRate', () => {
    it('should send a POST request with the user rate column body and return the rate table without that column', () => {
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
      expect(results.userRateColumns).toEqual([]);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(userRateColumn);
    });
  });
});
