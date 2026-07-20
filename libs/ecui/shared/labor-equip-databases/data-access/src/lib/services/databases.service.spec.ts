import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';

import { DatabaseService } from './databases.service';
import { DatabaseServiceStub } from './databases.service.stub';

describe('DatabaseService', () => {
  const BASE_URL = 'http://service/labor-rate-table';
  let httpTestingController: HttpTestingController;
  let subject: DatabaseService;
  let config: LaborEquipDatabasesConfig;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DatabaseService,
        {
          provide: LaborEquipDatabasesConfig,
          useFactory: () =>
            ({
              get laborEquipDatabasesURI() {
                return '';
              },
            }) as LaborEquipDatabasesConfig,
        },
      ],
    });

    config = TestBed.inject(LaborEquipDatabasesConfig);
    jest.spyOn(config, 'laborEquipDatabasesURI', 'get').mockReturnValue(BASE_URL);
    httpTestingController = TestBed.inject(HttpTestingController);
    subject = TestBed.inject(DatabaseService);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('service creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('getRateTableDbs', () => {
    it('should return all databases when the GET request succeeds', () => {
      const mockDbs: LabEqDbDto[] = [
        { id: 'db1', name: 'Labor Db 1' } as LabEqDbDto,
        { id: 'db2', name: 'Labor Db 2' } as LabEqDbDto,
      ];
      let result: LabEqDbDto[] | undefined;

      subject.getRateTableDbs().subscribe((dbs) => {
        result = dbs;
      });

      const req = httpTestingController.expectOne(`${BASE_URL}/db`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockDbs);

      expect(result).toEqual(mockDbs);
    });
  });

  describe('createRateTableDb', () => {
    it('should post the db data and return the created database when called with valid db information', () => {
      const db = new LabEqDbDto();
      db.id = 'test-id';
      db.name = 'test-db-name';

      const mockResponse = [{ id: 'test-id', name: 'test-db-name' }];
      let result: unknown;

      subject.createRateTableDb(db).subscribe((res) => {
        result = res;
      });

      const req = httpTestingController.expectOne(`${BASE_URL}/db`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(db);
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });
  });

  describe('updateRateTableDb', () => {
    it('should put the db data and return the updated database when called with valid db information', () => {
      const db = new LabEqDbDto();
      db.id = 'test-id';
      db.name = 'test-db-name';

      const mockResponse = [{ id: 'test-id', name: 'test-db-name' }];
      let result: unknown;

      subject.updateRateTableDb(db).subscribe((res) => {
        result = res;
      });

      const req = httpTestingController.expectOne(`${BASE_URL}/db`);
      expect(req.request.method).toEqual('PUT');
      expect(req.request.body).toEqual(db);
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });
  });

  describe('deleteRateTableDb', () => {
    it('should send a DELETE request to the db endpoint and return the response when called with a db id', () => {
      const dbId = 'test-id';
      let result: boolean | undefined;

      subject.deleteRateTableDb(dbId).subscribe((response) => {
        result = response;
      });

      const req = httpTestingController.expectOne(`${BASE_URL}/db/${dbId}`);
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual(`${BASE_URL}/db/${dbId}`);
      req.flush(true);

      expect(result).toBe(true);
    });
  });

  describe('general', () => {
    it('should return stubbed data when the stub is used', () => {
      // COVERAGE_ONLY
      const stub = new DatabaseServiceStub();
      const provide = DatabaseServiceStub.provide();
      provide.useFactory();

      expect(stub.getRateTableDbs()).toBeTruthy();
    });
  });
});
