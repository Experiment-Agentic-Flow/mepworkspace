import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { RateTableBlend } from '../models/dto/rate-table-blend';

import { BlendedRateTableService } from './blendedRateTable.service';
import { BlendedRateTableServiceStub } from './blendedRateTable.service.stub';

describe('BlendedRateTableService', () => {
  const createBlendedRateTable = (
    id: string,
    databaseId: string,
    name: string = '',
    rateTableBlends: RateTableBlend[] = [],
    isDeleted: boolean = false,
    lastModified: Date = new Date()
  ): LabEqBlendedRateTableDto => ({
    id,
    databaseId,
    name,
    rateTableBlends,
    isDeleted,
    lastModified,
  });

  const config: LaborEquipDatabasesConfig = <any>{ laborEquipDatabasesURI: 'https://dev-labeqCrewsTest' };

  let subject: BlendedRateTableService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: LaborEquipDatabasesConfig, useFactory: () => config }],
    });
    subject = TestBed.inject(BlendedRateTableService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('getAllBlendedRateTables', () => {
    it('should return all blended rate tables when called', () => {
      const expectedTables = [
        createBlendedRateTable('1', 'db1', 'Table 1'),
        createBlendedRateTable('2', 'db2', 'Table 2'),
      ];
      let results: LabEqBlendedRateTableDto[];

      subject.getAllBlendedRateTables().subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable`);
      testRequest.flush(expectedTables);

      expect(testRequest.request.method).toEqual('GET');
      expect(results).toHaveLength(2);
      expect(results[0]).toEqual(expect.objectContaining({ id: '1', databaseId: 'db1', name: 'Table 1' }));
      expect(results[1]).toEqual(expect.objectContaining({ id: '2', databaseId: 'db2', name: 'Table 2' }));
    });
  });

  describe('getDbBlendedRateTables', () => {
    it('should return blended rate tables for a specific database when called with a databaseId', () => {
      const databaseId = '1';
      const blendedRateTables = [
        createBlendedRateTable('1', databaseId, 'Test 1'),
        createBlendedRateTable('2', databaseId, 'Test 2'),
      ];
      let results: LabEqBlendedRateTableDto[];

      subject.getDbBlendedRateTables(databaseId).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/blendedratetable/GetByDbId/${databaseId}`
      );
      testRequest.flush(blendedRateTables);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        `${config.laborEquipDatabasesURI}/blendedratetable/GetByDbId/${databaseId}`
      );
      expect(results).toHaveLength(2);
      expect(results[0]).toEqual(expect.objectContaining({ id: '1', databaseId, name: 'Test 1' }));
      expect(results[1]).toEqual(expect.objectContaining({ id: '2', databaseId, name: 'Test 2' }));
    });
  });

  describe('createBlendRateTable', () => {
    it('should send a POST request and return the created blended rate table when called', () => {
      const databaseId = '1';
      const blendedRateTable = createBlendedRateTable('1', databaseId, 'Test 1');
      let results: LabEqBlendedRateTableDto;

      subject.createBlendRateTable(blendedRateTable).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable`);
      testRequest.flush(blendedRateTable);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/blendedratetable`);
      expect(testRequest.request.body).toEqual(blendedRateTable);
      expect(results).toEqual(expect.objectContaining({ id: '1', databaseId, name: 'Test 1' }));
    });
  });

  describe('updateBlendedRateTable', () => {
    it('should send a PUT request and return the updated blended rate table when called', () => {
      const databaseId = '1';
      const blendedRateTable = createBlendedRateTable('1', databaseId, 'Test 1');
      let results: LabEqBlendedRateTableDto;

      subject.updateBlendedRateTable(blendedRateTable).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable`);
      testRequest.flush(blendedRateTable);

      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/blendedratetable`);
      expect(testRequest.request.body).toEqual(blendedRateTable);
      expect(results).toEqual(expect.objectContaining({ id: '1', databaseId, name: 'Test 1' }));
    });
  });

  describe('deleteBlendedRateTable', () => {
    it('should send a DELETE request and return true when called with a valid id', () => {
      const blendedRateTable = createBlendedRateTable('1', 'db1', 'Test 1');
      let results: boolean;

      subject.deleteBlendedRateTable(blendedRateTable.id).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable/1`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/blendedratetable/1`);
      expect(results).toBe(true);
    });
  });

  describe('general', () => {
    it('should BlendedRateTableServiceStub', () => {
      // COVERAGE_ONLY
      const stub = new BlendedRateTableServiceStub();
      const provide = BlendedRateTableServiceStub.provide();
      provide.useFactory();

      expect(stub.getAllBlendedRateTables()).toBeTruthy();
    });
  });
});
