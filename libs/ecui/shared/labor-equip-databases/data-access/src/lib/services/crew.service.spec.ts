import { TestBed } from '@angular/core/testing';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { CrewService } from './crew.service';

import { CrewServiceStub } from './crew.service.stub';
import { CrewMember, LabEqCrewDto } from '../models/dto/labeqcrewdto';

describe('CrewServiceService', () => {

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
      lastModified
  });
  const config: LaborEquipDatabasesConfig = <any>{ laborEquipDatabasesURI: 'https://dev-labeqCrewsTest' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: LaborEquipDatabasesConfig, useFactory: () => config }]     
    });
  });  

  it('should be created', () => {
    const service = TestBed.inject(CrewService);
    expect(service).toBeTruthy();
  });

  it('should CrewServiceStub', () => {
    const stub = new CrewServiceStub();
    const provide = CrewServiceStub.provide();
    provide.useFactory();    

    expect(stub.getAllCrews()).toBeTruthy();
  });     

  it('should check getDbCrews', () => {
    const service: CrewService = TestBed.inject(CrewService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    const results = [];
    const crew = [labeqCrew('1', databaseId, 'test1', 'Test 1'), labeqCrew('2', '2', 'test2', 'Test 2')];
    service.getDbCrews(databaseId).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew/getByDbId/${databaseId}`);
    testRequest.flush(crew);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('Test 1');
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('Test 2');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew/getByDbId/${databaseId}`);
  });

  it('should check createCrew', () => {
    const service: CrewService = TestBed.inject(CrewService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqCrewDto;
    const crew = labeqCrew('1', databaseId, 'test1', 'Test 1');
    service.createCrew(crew).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew`);
    testRequest.flush(crew);

    expect(results).toBeDefined();
    expect(results.id).toBe('1');
    expect(results.name).toBe('Test 1');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew`);
  });

  it('should check updateCrew', () => {
    const service: CrewService = TestBed.inject(CrewService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:LabEqCrewDto;
    const crew = labeqCrew('1', databaseId, 'test1', 'Test 1');
    service.updateCrew(crew).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew`);
    testRequest.flush(crew);

    expect(results).toBeDefined();
    expect(results.id).toBe('1');
    expect(results.name).toBe('Test 1');
    expect(testRequest.request.method).toEqual('PUT');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew`);
  });

  it('should check deleteCrew', () => {
    const service: CrewService = TestBed.inject(CrewService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const databaseId = "1";
    let results:boolean;
    const crew = labeqCrew('1', databaseId, 'test1', 'Test 1');
    service.deleteCrewByID(crew.id).subscribe(result => {
      results = result;
    });

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/crew/1`);    
    testRequest.flush(true);

    expect(results).toBeTruthy();
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/crew/1`);
  });

});
