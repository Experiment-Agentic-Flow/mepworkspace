import { TestBed } from '@angular/core/testing';

import { CostLibraryService } from './costlibrary.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { CostLibrary } from '../+state/costlibraries/cost-library.interface';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe('CostLibraryService', () => {
  const createCostlibraries = (id: string, name = '', isOnline: boolean = false): CostLibrary => ({
    id,
    name: name || `name-${id}`,
    isOnline: isOnline,
  });

  let service: CostLibraryService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }],
    });
    service = TestBed.inject(CostLibraryService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('createCostLibrary', () => {
    it('should POST to create endpoint and return created cost library when called with valid data', () => {
      const createCostLibrary = createCostlibraries('1', 'Code', true);
      const results = [];

      service.createCostLibrary(createCostLibrary).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/create`);
      testRequest.flush(createCostLibrary);

      expect(results.length).toBe(1);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('Code');
      expect(results[0].isOnline).toBe(true);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/create`);
      expect(testRequest.request.body).toEqual(createCostLibrary);
    });
  });

  describe('getCostLibraries', () => {
    it('should GET all cost libraries and return the list when called', () => {
      const costLibrary = [createCostlibraries('1'), createCostlibraries('2', 'code', true)];
      const results = [];

      service.getCostLibraries().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/`);
      testRequest.flush(costLibrary);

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
  });

  describe('checkWbsTypeIsInUse', () => {
    it('should return inUse false when the wbs type is not in use', () => {
      const wbsTypeId = '1';
      const results = [];

      service.checkWbsTypeIsInUse(wbsTypeId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUse`);
      testRequest.flush({ inUse: false });

      expect(results.length).toBe(1);
      expect(results[0].inUse).toBe(false);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUse`);
    });
  });

  describe('checkWbsTypeIsInUseAndOnline', () => {
    it('should return truthy inUse when the wbs type is in use and online', () => {
      const wbsTypeId = '1';
      const results = [];

      service.checkWbsTypeIsInUseAndOnline(wbsTypeId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        `${config.costLibraryURI}/libraries/${wbsTypeId}/inUsedAndOnline`
      );
      testRequest.flush({ inUse: true });

      expect(results.length).toBe(1);
      expect(results[0].inUse).toBeTruthy();
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${wbsTypeId}/inUsedAndOnline`);
    });
  });

  describe('getCostLibrariesWithCostCenters', () => {
    it('should GET and return cost libraries with cost centers when called', () => {
      const costLibrary = [createCostlibraries('1'), createCostlibraries('2', 'code', true)];
      const results = [];

      service.getCostLibrariesWithCostCenters().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/LibrariesWithCostCenter`);
      testRequest.flush(costLibrary);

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

  describe('importItems', () => {
    it('should POST form data and return imported library data when called with id and form data', () => {
      const id = '1';
      const formData = new FormData();
      const flushedData = createCostlibraries(id);
      const results = [];

      service.importItems(id, formData).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/${id}/import`);
      testRequest.flush(flushedData);

      expect(results.length).toBe(1);
      expect(results[0].id).toBe(id);
      expect(results[0].name).toBe(`name-${id}`);
      expect(results[0].isOnline).toBe(false);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${id}/import`);
      expect(testRequest.request.body).toEqual(formData);
    });
  });

  describe('getCostLibraryAssemblies', () => {
    it('should GET and return assemblies when called with a cost library id', () => {
      const costLibrary = createCostlibraries('1');
      const results = [];

      service.getCostLibraryAssemblies(costLibrary.id).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        `${config.costLibraryURI}/libraries/${costLibrary.id}/assemblies`
      );
      testRequest.flush(costLibrary);

      expect(results.length).toBe(1);
      expect(results[0].id).toBe('1');
      expect(results[0].name).toBe('name-1');
      expect(results[0].isOnline).toBe(false);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/${costLibrary.id}/assemblies`);
    });
  });

  describe('checkWbsIsInUse', () => {
    it('should POST wbs ids and return inUse false when none of the wbs ids are in use', () => {
      const wbsIds = ['1'];
      const results = [];

      service.checkWbsIsInUse(wbsIds).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/CheckWbsIsInUse`);
      testRequest.flush({ inUse: false });

      expect(results.length).toBe(1);
      expect(results[0].inUse).toBeFalsy();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/CheckWbsIsInUse`);
      expect(testRequest.request.body).toEqual(wbsIds);
    });
  });

  describe('removeWbs', () => {
    it('should PATCH with wbs ids and return response when called with cost library id and wbs ids', () => {
      const wbsTypeId = ['1'];
      const costLibrary = createCostlibraries('1');
      const expectedResponse = { updated: true };
      const results = [];

      service.removeWbs(costLibrary.id, wbsTypeId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/libraries/wbs/${costLibrary.id}`);
      testRequest.flush(expectedResponse);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(expectedResponse);
      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.url).toEqual(`${config.costLibraryURI}/libraries/wbs/${costLibrary.id}`);
      expect(testRequest.request.body).toEqual(wbsTypeId);
    });
  });
});
