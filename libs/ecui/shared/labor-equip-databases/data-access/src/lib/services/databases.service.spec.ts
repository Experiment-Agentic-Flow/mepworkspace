import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';

import { DatabaseService } from './databases.service';
import { DatabaseServiceStub } from './databases.service.stub';

describe('DatabaseService', () => {
  const configStub = {
    get laborEquipDatabasesURI() {
      return '';
    }
  } as LaborEquipDatabasesConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DatabaseService,
        { provide: LaborEquipDatabasesConfig, useFactory: () => configStub },
      ]
    });
  });

  describe('service creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service = TestBed.inject(DatabaseService);
      expect(service).toBeTruthy();
    });
  });

  describe('getRateTableDbs', () => {
    it('should make a request to get all databases', () => {
      const configStub: LaborEquipDatabasesConfig = TestBed.inject(LaborEquipDatabasesConfig);
      jest.spyOn(configStub, 'laborEquipDatabasesURI', 'get').mockReturnValue('http://service/labor-rate-table');

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DatabaseService = TestBed.inject(DatabaseService);

      subject.getRateTableDbs().subscribe((dbs) => { });

      const req = httpTestingController.expectOne('http://service/labor-rate-table/db');
      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });
  });

  describe('createRateTableDb', () => {
    it('should make a request to the database endpoint with the given db information', () => {
      const configStub: LaborEquipDatabasesConfig = TestBed.inject(LaborEquipDatabasesConfig);
      jest.spyOn(configStub, 'laborEquipDatabasesURI', 'get').mockReturnValue('http://service/labor-rate-table');

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DatabaseService = TestBed.inject(DatabaseService);

      const db = new LabEqDbDto();
      db.id = "test-id";
      db.name = "test-db-name";

      subject.createRateTableDb(db).subscribe((db) => {
        expect(db).toEqual(<any>[{ id: "test-id", name: "test-db-name" }]);
      });

      const req = httpTestingController.expectOne('http://service/labor-rate-table/db');
      expect(req.request.method).toEqual('POST');

      req.flush([{ id: "test-id", name: "test-db-name" }]);

    });
  });

  describe('updateRateTableDb', () => {
    it('should make a update request to the database endpoint with the given db information', () => {
      const configStub: LaborEquipDatabasesConfig = TestBed.inject(LaborEquipDatabasesConfig);
      jest.spyOn(configStub, 'laborEquipDatabasesURI', 'get').mockReturnValue('http://service/labor-rate-table');

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DatabaseService = TestBed.inject(DatabaseService);

      const db = new LabEqDbDto();
      db.id = "test-id";
      db.name = "test-db-name";

      subject.updateRateTableDb(db).subscribe((db) => { });

      const req = httpTestingController.expectOne('http://service/labor-rate-table/db');
      expect(req.request.method).toEqual('PUT');
      req.flush([{ id: "test-id", name: "test-db-name" }]);
    });
  });

  describe('deleteRateTableDb', () => {
    it('should make a delete request to the database endpoint with the given db information', () => {
      const configStub: LaborEquipDatabasesConfig = TestBed.inject(LaborEquipDatabasesConfig);
      jest.spyOn(configStub, 'laborEquipDatabasesURI', 'get').mockReturnValue('http://service/labor-rate-table');

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DatabaseService = TestBed.inject(DatabaseService);

      const db = new LabEqDbDto();
      db.id = "test-id";
      db.name = "test-db-name";

      subject.deleteRateTableDb(db.id).subscribe((response) => {
        expect(response).toBeTruthy();
      });

      const req = httpTestingController.expectOne('http://service/labor-rate-table/db/test-id');
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual("http://service/labor-rate-table/db/test-id")

      req.flush([]);
    });
  });

  describe('general', () => {
    it('should return stubbed data when the stub is used', () => { // COVERAGE_ONLY
      const stub = new DatabaseServiceStub();
      const provide = DatabaseServiceStub.provide();
      provide.useFactory();

      expect(stub.getRateTableDbs()).toBeTruthy();
    });
  });
});
