import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { WbsHierarchyService } from './wbshierarchy.service';
import { WbsHierarchyDto} from '../models/dto/wbshierarchy';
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

    wbsTypes
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: WorkBreakdownStructuresConfig, useFactory: () => config }]
    })
  );

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: WbsHierarchyService = TestBed.inject(WbsHierarchyService);
      expect(service).toBeTruthy();
    });
  });

  describe('batchAddHierarchies', () => {
    it('should post batch hierarchies when batchAddHierarchies is called', () => {
      const service: WbsHierarchyService = TestBed.inject(WbsHierarchyService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const wbsHierarchy1 = new WbsHierarchyDto();
      const wbsHierarchy2 = new WbsHierarchyDto();

      let results = [];
      service.batchAddHierarchies([wbsHierarchy1, wbsHierarchy2]).subscribe(result => {
        results = results.concat(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbshierarchies/batchadd`);
      testRequest.flush([wbsHierarchy1, wbsHierarchy2]);

      expect(results.length).toBe(2);
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbshierarchies/batchadd`);
    });
  });
});

// Helper class to provide consistent service stub/mock across unit tests
export class WbsHierarchyServiceStub {
  static provide() {
    return { provide: WbsHierarchyService, useFactory: () => new WbsHierarchyServiceStub() }
  }

  batchAddHierarchies(wbsHierarchyDtos: WbsHierarchyDto[]) {
    return of(wbsHierarchyDtos)
  }
}