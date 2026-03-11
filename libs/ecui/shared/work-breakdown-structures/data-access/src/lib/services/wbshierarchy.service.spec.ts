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

describe(WbsHierarchyService.name, () => {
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

  it('should be created', () => {
    const service: WbsHierarchyService = TestBed.inject(WbsHierarchyService);
    expect(service).toBeTruthy();
  });

  it('should batchaddhierarchies', () => {
    const service: WbsHierarchyService = TestBed.inject(WbsHierarchyService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const toSend1 = new WbsHierarchyDto();
    const toSend2 = new WbsHierarchyDto();

    let results = [];
    service.batchAddHierarchies([toSend1, toSend2]).subscribe(result => {
      results = results.concat(result);
    });

    const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbshierarchies/batchaddhierarchies`);
    testRequest.flush([toSend1, toSend2]);

    expect(results.length).toBe(2);
    expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbshierarchies/batchaddhierarchies`);
  });
});

// Helper class to provide consistent service stub/mock across unit tests
export class WbsHierarchyServiceStub extends CrudServiceStub {
  static provide() { return { provide: WbsHierarchyService, useFactory: () => new WbsHierarchyServiceStub() } }

  batchAdd(items: object[]) { return of([]) }
}