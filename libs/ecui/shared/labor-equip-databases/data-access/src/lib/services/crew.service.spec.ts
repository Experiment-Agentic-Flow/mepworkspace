import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { CrewService } from './crew.service';

import { CrewServiceStub } from './crew.service.stub';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';

describe('CrewService', () => {
  const labeqCrew = (
    id: string,
    databaseId: string,
    code: string = '',
    name: string = '',
    crewMembers: CrewMember[] = [],
    isDeleted: boolean = false,
    lastModified: Date = new Date()
  ): LabEqCrewDto => ({
    id,
    databaseId,
    code,
    name,
    crewMembers,
    isDeleted,
    lastModified,
  });
  const config: LaborEquipDatabasesConfig = <any>{ laborEquipDatabasesURI: 'https://dev-labeqCrewsTest' };

  let service: CrewService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: LaborEquipDatabasesConfig, useFactory: () => config }],
    });
    service = TestBed.inject(CrewService);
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

  describe('getAllCrews', () => {
    it('should return all crews when a GET request is made', () => {
      const member: CrewMember = { tradeId: 't1', quantity: 2 };
      const crews = [
        labeqCrew('1', 'db1', 'CARP', 'Carpentry', [member]),
        labeqCrew('2', 'db1', 'ELEC', 'Electricians'),
      ];
      let results: LabEqCrewDto[];

      service.getAllCrews().subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew`);
      testRequest.flush(crews);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew`);
      expect(results).toBeDefined();
      expect(results.length).toBe(2);
      expect(results[0].id).toBe('1');
      expect(results[0].code).toBe('CARP');
      expect(results[0].name).toBe('Carpentry');
      expect(results[0].crewMembers).toEqual([member]);
      expect(results[1].id).toBe('2');
      expect(results[1].code).toBe('ELEC');
    });
  });

  describe('getDbCrews', () => {
    it('should return crews when the database ID matches', () => {
      const databaseId = '1';
      const member: CrewMember = { tradeId: 't1', quantity: 1 };
      const crews = [labeqCrew('1', databaseId, 'test1', 'Test 1', [member]), labeqCrew('2', '2', 'test2', 'Test 2')];
      const results: LabEqCrewDto[][] = [];

      service.getDbCrews(databaseId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        `${config.laborEquipDatabasesURI}/crew/getByDbId/${databaseId}`
      );
      testRequest.flush(crews);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew/getByDbId/${databaseId}`);
      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].code).toBe('test1');
      expect(results[0][0].name).toBe('Test 1');
      expect(results[0][0].crewMembers).toEqual([member]);
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].name).toBe('Test 2');
    });
  });

  describe('createCrew', () => {
    it('should create a crew when the payload is posted', () => {
      const databaseId = '1';
      const member: CrewMember = { tradeId: 't2', quantity: 3 };
      const crew = labeqCrew('1', databaseId, 'test1', 'Test 1', [member]);
      let results: LabEqCrewDto;

      service.createCrew(crew).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew`);
      testRequest.flush(crew);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew`);
      expect(testRequest.request.body).toEqual(crew);
      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.databaseId).toBe(databaseId);
      expect(results.code).toBe('test1');
      expect(results.name).toBe('Test 1');
      expect(results.crewMembers).toEqual([member]);
    });
  });

  describe('updateCrew', () => {
    it('should update a crew when the payload is put', () => {
      const databaseId = '1';
      const member: CrewMember = { tradeId: 't3', quantity: 1 };
      const crew = labeqCrew('1', databaseId, 'test1', 'Test 1 Updated', [member]);
      let results: LabEqCrewDto;

      service.updateCrew(crew).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew`);
      testRequest.flush(crew);

      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew`);
      expect(testRequest.request.body).toEqual(crew);
      expect(results).toBeDefined();
      expect(results.id).toBe('1');
      expect(results.databaseId).toBe(databaseId);
      expect(results.code).toBe('test1');
      expect(results.name).toBe('Test 1 Updated');
      expect(results.crewMembers).toEqual([member]);
    });
  });

  describe('deleteCrewByID', () => {
    it('should delete a crew when the crew ID is provided', () => {
      const databaseId = '1';
      const crew = labeqCrew('1', databaseId, 'test1', 'Test 1');
      let results: boolean;

      service.deleteCrewByID(crew.id).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew/${crew.id}`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew/1`);
      expect(results).toBe(true);
    });
  });

  describe('general', () => {
    it('should CrewServiceStub', () => {
      // COVERAGE_ONLY
      const stub = new CrewServiceStub();
      const provide = CrewServiceStub.provide();
      provide.useFactory();

      expect(stub.getAllCrews()).toBeTruthy();
    });
  });
});
