import { TestBed } from '@angular/core/testing';

import { CostLibraryService } from './costlibrary.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibrary } from '../../../../../../twineui/cost-library/data-access/src/lib/+state/costlibraries/costlibraries.reducer';
import { CostLibraryConfig } from '../../../../../../twineui/cost-library/data-access/src/lib/config/cost-library.config';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe(CostLibraryService.name, () => {
  const createCostlibraries = (id: string, name = '', isOnline: boolean = false): CostLibrary => ({
    id,
    name: name || `name-${id}`,
    isOnline: isOnline
  });
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
    })
  );

  it('should create', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    expect(service).toBeTruthy();
  });

  it('should check createCostLibrary', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const createCostLibrary = createCostlibraries('1', 'Code', true);
    service.createCostLibrary(createCostLibrary).subscribe(result => {
      results.push(result);
    });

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
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costLibrary = createCostlibraries('1');
    service.getLibraryForSpreadsheet(costLibrary.id).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(
      `${config.costLibraryURI}/libraries/${costLibrary.id}/spreadsheet`
    );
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
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costLibrary = [createCostlibraries('1'), createCostlibraries('2', 'code', true)];
    service.getCostLibraries().subscribe(result => {
      results.push(result);
    });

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
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const wbsTypeId = '1';
    service.checkWbsTypeIsInUse(wbsTypeId).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUse`);
    testRequest.flush({ inUse: false });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].inUse).toBe(false);

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUse`);
  });

  it('should check checkWbsTypeIsInUseAndOnline', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const wbsTypeId = '1';
    service.checkWbsTypeIsInUseAndOnline(wbsTypeId).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(
      `${config.costLibraryURI}/libraries/${wbsTypeId}/inUsedAndOnline`
    );
    testRequest.flush({ inUse: true });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].inUse).toBeTruthy();

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUsedAndOnline`);
  });

  it('should check getCostLibrariesWithCostCenters', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const costLibrary = [createCostlibraries('1'), createCostlibraries('2', 'code', true)];
    service.getCostLibrariesWithCostCenters().subscribe(result => {
      results.push(result);
    });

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

  it('importItems', () => {
    const service = TestBed.inject(CostLibraryService);
    const httpTestingController = TestBed.inject(HttpTestingController);

    const id = '1';
    const results = [];
    service.importItems(id, new FormData()).subscribe(result => results.push(result));

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/${id}/import`);
    testRequest.flush(createCostlibraries(id));

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${id}/import`);
  });

  it('should check getCostLibraryAssemblies', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
     const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
 
     const results = [];
     const costLibrary = createCostlibraries('1');
     service.getCostLibraryAssemblies(costLibrary.id).subscribe(result => {
       results.push(result);
     });
 
     const testRequest = httpTestingController.expectOne(
       `${config.costLibraryURI}/libraries/${costLibrary.id}/assemblies`
     );
     testRequest.flush(costLibrary);
 
     expect(results).toBeDefined();
     expect(results.length).toBe(1);
     expect(results[0].id).toBe('1');
     expect(results[0].name).toBe('name-1');
     expect(results[0].isOnline).toBe(false);
 
     expect(testRequest.request.method).toEqual('GET');
     expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${costLibrary.id}/assemblies`);
   });

  it('should check checkWbsIsInUse', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const wbsIds = ['1'];
    
    service.checkWbsIsInUse(wbsIds).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/CheckWbsIsInUse`);
    testRequest.flush({ inUse: false });
    
    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].isUse).toBeFalsy();

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/CheckWbsIsInUse`);
  });

  it('should check getCostLibraryItems', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
     const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
 
     const results = [];
     const costLibrary = createCostlibraries('1');
     service.getCostLibraryItems(costLibrary.id).subscribe(result => {
       results.push(result);
     });
 
     const testRequest = httpTestingController.expectOne(
       `${config.costLibraryURI}/libraries/${costLibrary.id}/items`
     );
     testRequest.flush(costLibrary);
 
     expect(results).toBeDefined();
     expect(results.length).toBe(1);
     expect(results[0].id).toBe('1');
     expect(results[0].name).toBe('name-1');
     expect(results[0].isOnline).toBe(false);
 
     expect(testRequest.request.method).toEqual('GET');
     expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${costLibrary.id}/items`);
  });

  it('should removeWbs', () => {
    const service: CostLibraryService = TestBed.inject(CostLibraryService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const wbsTypeId  = ['1'];
    const costLibrary = createCostlibraries('1');
    service.removeWbs(costLibrary.id, wbsTypeId).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/wbs/${costLibrary.id}`);

    expect(results).toBeDefined();

    expect(testRequest.request.method).toEqual('PATCH');
    expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/wbs/${costLibrary.id}`);
  });

});
