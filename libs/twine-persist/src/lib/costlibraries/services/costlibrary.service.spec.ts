import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostLibraryService } from './costlibrary.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { CostLibrary, TwinePersistConfig } from '@hcworkspace/twine-persist';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

const config: TwinePersistConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe(CostLibraryService.name, () => {
  let createCostlibraries = (id: string, name = '', isOnline: boolean = false): CostLibrary => ({
    id,
    name: name || `name-${id}`,
    isOnline: isOnline
  });
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule, HttpClientTestingModule],
    providers: [{ provide: TwinePersistConfigService, useFactory: () => config }]
  }));

  it('should create', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    expect(service).toBeTruthy();
  });

  it('should check createCostLibrary', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let createCostLibrary = createCostlibraries('1', 'Code', true);
    service.createCostLibrary(createCostLibrary).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/create`);
    testRequest.flush(createCostLibrary);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('Code');
    expect(results[0].isOnline).toBe(true);

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/create`);
  });

  it('should check getLibraryForSpreadsheet', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let costLibrary = createCostlibraries('1');
    service.getLibraryForSpreadsheet(costLibrary.id).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/${costLibrary.id}/spreadsheet`);
    testRequest.flush(costLibrary);

    expect(results).toBeDefined();
    expect(results.length).toBe(1); 
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('name-1');
    expect(results[0].isOnline).toBe(false);

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${costLibrary.id}/spreadsheet`);
  });

  it('should check getCostLibraries', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let costLibrary = [createCostlibraries('1'), createCostlibraries('2', 'code', true)];
    service.getCostLibraries().subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/`);
    testRequest.flush(costLibrary);

    expect(results).toBeDefined();
    expect(results.length).toBe(1); 
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('name-1');
    expect(results[0][0].isOnline).toBe(false);
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('code');
    expect(results[0][1].isOnline).toBe(true);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/`);
  });

  it('should check checkWbsTypeIsInUse', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let wbsTypeId = '1';
    service.checkWbsTypeIsInUse(wbsTypeId).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUse`);
    testRequest.flush({ inUse: false });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].inUse).toBe(false);

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUse`);
  });

  it('should check checkWbsTypeIsInUseAndOnline', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let wbsTypeId = '1';
    service.checkWbsTypeIsInUseAndOnline(wbsTypeId).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUsedAndOnline`);
    testRequest.flush({ inUse: true });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    console.log(results[0].i);
    expect(results[0].inUse).toBe(true);

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUsedAndOnline`);
  });

  it('should check getCostLibrariesWithCostCenters', () => {
    const service: CostLibraryService = TestBed.get(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let costLibrary = [createCostlibraries('1'), createCostlibraries('2', 'code', true)];
    service.getCostLibrariesWithCostCenters().subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/LibrariesWithCostCenter`);
    testRequest.flush(costLibrary);

    expect(results).toBeDefined();
    expect(results.length).toBe(1); 
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('name-1');
    expect(results[0][0].isOnline).toBe(false);
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('code');
    expect(results[0][1].isOnline).toBe(true);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/LibrariesWithCostCenter`);
  });
});
