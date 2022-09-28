import { TestBed } from '@angular/core/testing';

import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { LabEqDbService } from './labeqdbs.service';
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService.spec';
import { of } from 'rxjs';

const config: LaborEquipDatabasesConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };
describe(LabEqDbService.name, () => {
  const labeqdb = (
    id: string, 
    name: string = '',
    type: LabEqType = LabEqType.Labor,
    isDeleted: boolean = false,
    lastModified: Date = new Date()
    ): LabEqDbDto => ({
    id,
    name,
    type,
    isDeleted,
    lastModified
  });

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: LaborEquipDatabasesConfig, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: LabEqDbService = TestBed.inject(LabEqDbService);
    expect(service).toBeTruthy();
  });

  it('should check getAllLabEqDbs', () => {
    const service: LabEqDbService = TestBed.inject(LabEqDbService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costLibrary = [labeqdb('1', 'Test 1'), labeqdb('2', 'Test 2')];
    service.getAllLabEqDbs().subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/labeqdb/`);
    testRequest.flush(costLibrary);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('Test 1');
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('Test 2');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/labeqdb/`);
  });

  it('should check duplicateLabEqDb', () => {
    const service: LabEqDbService = TestBed.inject(LabEqDbService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const LabEqDb = labeqdb('1', 'duplicate');
    service.duplicateLabEqDb(LabEqDb.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/labeqdb/${LabEqDb.id}/duplicate`);
    testRequest.flush(LabEqDb);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('duplicate');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/labeqdb/${LabEqDb.id}/duplicate`);
  });

  it('should check getExisitingLabEqDbData', () => {
    const service: LabEqDbService = TestBed.inject(LabEqDbService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const LabEqDb1 = labeqdb('1', 'newLabEqDbText');
    const LabEqDb2 = labeqdb('2', 'oldLabEqDbText')
    service.getExisitingLabEqDbData(LabEqDb1.name).subscribe(result => {
      results.push(result);
    })

    const testRequest1 = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/labeqdb/ValidateLabEqDbChange/${LabEqDb1.name}`);
    testRequest1.flush(LabEqDb1);

    service.getExisitingLabEqDbData(LabEqDb2.name, LabEqDb2.id).subscribe(result => {
      results.push(result);
    })

    const testRequest2 = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/labeqdb/ValidateLabEqDbChange/${LabEqDb2.name}/${LabEqDb2.id}`);
    testRequest2.flush(LabEqDb2);

    expect(results).toBeDefined();
    expect(results.length).toBe(2);

    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('newLabEqDbText');

    expect(results[1].id).toBe('2');
    expect(results[1].name).toBe('oldLabEqDbText');

    expect(testRequest1.request.method).toEqual('GET');
    expect(testRequest1.request.url).toEqual(`${config.laborEquipDatabasesURI}/labeqdb/ValidateLabEqDbChange/${LabEqDb1.name}`);

    expect(testRequest2.request.method).toEqual('GET');
    expect(testRequest2.request.url).toEqual(`${config.laborEquipDatabasesURI}/labeqdb/ValidateLabEqDbChange/${LabEqDb2.name}/${LabEqDb2.id}`);
  });

  it('should check hardDeleteLabEqDb', () => {
    const service: LabEqDbService = TestBed.inject(LabEqDbService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const LabEqDb = labeqdb('1', 'harddelete');
    service.hardDeleteLabEqDb(LabEqDb.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.laborEquipDatabasesURI}/labeqdb/${LabEqDb.id}/hard`);
    testRequest.flush(LabEqDb);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('harddelete');
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.laborEquipDatabasesURI}/labeqdb/${LabEqDb.id}/hard`);
  });
});

export class LabEqDbServiceStub extends CrudServiceStub {
  static provide() { return { provide: LabEqDbService, useFactory: () => new LabEqDbServiceStub() } }

  getAllLabEqDbs() { return of([]); }
  duplicateLabEqDb(id: string) { return of(undefined); }
  getExisitingLabEqDbData(newLabEqDbText: string, id?: string) { return of(undefined); } 
  hardDeleteLabEqDb(id: string) { return of(undefined) } 
}