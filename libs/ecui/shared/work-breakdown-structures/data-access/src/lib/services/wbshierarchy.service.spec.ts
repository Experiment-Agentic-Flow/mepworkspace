import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { WbsHierarchyService } from './wbshierarchy.service';
import { WbsHierarchyDto } from '../models/dto/wbshierarchy';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { WbsTypeClients } from '../models/dto/wbstype';

const config: WorkBreakdownStructuresConfig = <any>{ wbsURI: 'https://dev-wbsTest' };

describe('WbsHierarchyService', () => {
  const wbshier = (
    id: string,
    code: string = '',
    name: string = '',
    order: number = 0,
    isJobCostCategory: boolean = false,
    isOnline: boolean = false,
    isDefault: boolean = false,
    wbsTypeClient: WbsTypeClients = WbsTypeClients.estimate,
    clientId: string = '',

    created: Date = undefined,
    createdBy: string = '',
    createdById: string = '',
    lastModified: Date = undefined,
    lastModifiedBy: string = '',
    lastModifiedById: string = '',

    wbsTypes: any[] = []
  ): WbsHierarchyDto => ({
    id,
    code: code || `code-${id}`,
    name: name || `name-${id}`,
    order,
    isJobCostCategory,
    isOnline,
    isDefault,

    wbsTypeClient,
    clientId,

    created,
    createdBy,
    createdById,
    lastModified,
    lastModifiedBy,
    lastModifiedById,

    wbsTypes,
  });

  let service: WbsHierarchyService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: WorkBreakdownStructuresConfig, useFactory: () => config }],
    });
    service = TestBed.inject(WbsHierarchyService);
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

  describe('batchAddHierarchies', () => {
    it('should send a POST request with the provided hierarchies when batchAddHierarchies is called', () => {
      const wbsHierarchy1 = wbshier('1', 'code-1', 'name-1', 1, false, true, true, WbsTypeClients.estimate, 'client-1');
      const wbsHierarchy2 = wbshier(
        '2',
        'code-2',
        'name-2',
        2,
        true,
        false,
        false,
        WbsTypeClients.estimate,
        'client-2'
      );
      const expectedPayload = [wbsHierarchy1, wbsHierarchy2];

      let results: WbsHierarchyDto[] = [];
      service.batchAddHierarchies(expectedPayload).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbshierarchies/batchadd`);
      expect(testRequest.request.method).toBe('POST');
      expect(testRequest.request.body).toEqual(expectedPayload);

      testRequest.flush(expectedPayload);

      expect(results.length).toBe(2);
      expect(results[0]).toEqual(wbsHierarchy1);
      expect(results[1]).toEqual(wbsHierarchy2);
    });

    it('should return an empty array when batchAddHierarchies is called with an empty list', () => {
      let results: WbsHierarchyDto[] = null;
      service.batchAddHierarchies([]).subscribe((result) => {
        results = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbshierarchies/batchadd`);
      expect(testRequest.request.method).toBe('POST');
      expect(testRequest.request.body).toEqual([]);

      testRequest.flush([]);

      expect(results).toEqual([]);
    });
  });
});

// Helper class to provide consistent service stub/mock across unit tests
export class WbsHierarchyServiceStub {
  static provide() {
    return { provide: WbsHierarchyService, useFactory: () => new WbsHierarchyServiceStub() };
  }

  batchAddHierarchies(wbsHierarchyDtos: WbsHierarchyDto[]) {
    return of(wbsHierarchyDtos);
  }
}
