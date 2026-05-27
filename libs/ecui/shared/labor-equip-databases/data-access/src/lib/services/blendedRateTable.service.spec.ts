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
    lastModified
  });

  const config: LaborEquipDatabasesConfig = <any>{ laborEquipDatabasesURI: 'https://dev-labeqCrewsTest' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: LaborEquipDatabasesConfig, useFactory: () => config }]
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service = TestBed.inject(BlendedRateTableService);
      expect(service).toBeTruthy();
      expect(service).toBeTruthy();
    });
  });

  describe('getDbBlendedRateTables', () => {
    it('should check getDbBlendedRateTable', () => {
      const service: BlendedRateTableService = TestBed.inject(BlendedRateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      const results = [];
      const blendedRateTable = [createBlendedRateTable('1', databaseId, 'Test 1'), createBlendedRateTable('2', '2', 'Test 2')];
      service.getDbBlendedRateTables(databaseId).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable/GetByDbId/${databaseId}`);
      testRequest.flush(blendedRateTable);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].name).toBe('Test 1');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].name).toBe('Test 2');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/blendedratetable/GetByDbId/${databaseId}`);
    });
  });

  describe('createBlendRateTable', () => {
    it('should check createBlendedRateTable', () => {
      const service: BlendedRateTableService = TestBed.inject(BlendedRateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      let results: LabEqBlendedRateTableDto;
      const blendedRateTable = createBlendedRateTable('1', databaseId, 'Test 1');
      service.createBlendRateTable(blendedRateTable).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable`);
      testRequest.flush(blendedRateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/blendedratetable`);
    });
  });

  describe('updateBlendedRateTable', () => {
    it('should check updateBlendedratetable', () => {
      const service: BlendedRateTableService = TestBed.inject(BlendedRateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      let results: LabEqBlendedRateTableDto;
      const blendedRateTable = createBlendedRateTable('1', databaseId, 'Test 1');
      service.updateBlendedRateTable(blendedRateTable).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable`);
      testRequest.flush(blendedRateTable);

      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.name).toBe('Test 1');
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/blendedratetable`);
    });
  });

  describe('deleteBlendedRateTable', () => {
    it('should check deleteBlendedratetable', () => {
      const service: BlendedRateTableService = TestBed.inject(BlendedRateTableService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const databaseId = '1';
      let results: boolean;
      const blendedRateTable = createBlendedRateTable('1', databaseId, 'Test 1');
      service.deleteBlendedRateTable(blendedRateTable.id).subscribe(result => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/blendedratetable/1`);
      testRequest.flush(true);

      expect(results).toBeTruthy();
      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/blendedratetable/1`);
    });
  });

  describe('general', () => {
    it('should BlendedRateTableServiceStub', () => { // COVERAGE_ONLY
      const stub = new BlendedRateTableServiceStub();
      const provide = BlendedRateTableServiceStub.provide();
      provide.useFactory();

      expect(stub.getAllBlendedRateTables()).toBeTruthy();
    });
  });
});
