import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { WbsTypeService } from './wbstype.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { WbsTypeDto, WbsTypeClients } from '../models/dto/wbstype';
import { WbsItemDto} from '../models/dto/wbsitem';
import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';

const config: WorkBreakdownStructuresConfig = <any>{ wbsURI: 'https://dev-wbsTest' };

describe('WbsTypeService', () => {
  const wbsType = (
    id: string,
    code: string = '',
    name: string = '',
    order: number = undefined,
    parentWorkBreakDownTypeId: string = '',
    rootWorkBreakDownTypeId: string = '',
    wbsHierarchyId: string = '',
    isJobCostCategory: boolean = false,
    lastModifiedBy: string = '',
    lastModified: Date = undefined,
    isOnline: boolean = true,
    wbses: WbsItemDto[] = [],
    created: Date = undefined,
    createdBy: string = '',
    createdById: string = '',
    lastModifiedById: string = '',
    isDefault: boolean = true,
    wbsTypeClient: WbsTypeClients = undefined,
    clientId: string = ''
  ): WbsTypeDto => ({
    id,
    code: code || `code-${id}`,
    name: name || `name-${id}`,
    order,
    parentWorkBreakDownTypeId,
    rootWorkBreakDownTypeId,
    wbsHierarchyId,
    isJobCostCategory,
    lastModified,
    lastModifiedBy,
    isOnline,
    wbses,
    created,
    createdBy,
    createdById,
    lastModifiedById,
    isDefault,
    wbsTypeClient,
    clientId
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: WorkBreakdownStructuresConfig, useFactory: () => config }]
    })
  );

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: WbsTypeService = TestBed.inject(WbsTypeService);
      expect(service).toBeTruthy();
    });
  });

  describe('getWbsTypes', () => {
    it('should check getWbsTypes', () => {
      const service: WbsTypeService = TestBed.inject(WbsTypeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const wbses = [wbsType('1'), wbsType('2', 'code', 'name')];
      service.getWbsTypes().subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/`);
      testRequest.flush(wbses);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].code).toBe('code-1');
      expect(results[0][0].name).toBe('name-1');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].code).toBe('code');
      expect(results[0][1].name).toBe('name');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/`);
    });
  });

  describe('addHierarchy', () => {
    it('should check addHierarchy', () => {
      const service: WbsTypeService = TestBed.inject(WbsTypeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const wbses = [wbsType('1'), wbsType('2', 'code', 'name')];
      service.addHierarchy(wbses).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/addhierarchy`);
      testRequest.flush(wbses);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].code).toBe('code-1');
      expect(results[0][0].name).toBe('name-1');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].code).toBe('code');
      expect(results[0][1].name).toBe('name');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/addhierarchy`);
    });
  });

  describe('getWbsTypesByRootWorkBreakDownTypeId', () => {
    it('should check getWbsTypesByRootWorkBreakDownTypeId', () => {
      const service: WbsTypeService = TestBed.inject(WbsTypeService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const wbses = [wbsType('1'), wbsType('2', 'code', 'name')];
      service.getWbsTypesByRootWorkBreakDownTypeId(wbses[0].id).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/${wbses[0].id}/hierarchy`);
      testRequest.flush(wbses);

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].length).toBe(2);
      expect(results[0][0].id).toBe('1');
      expect(results[0][0].code).toBe('code-1');
      expect(results[0][0].name).toBe('name-1');
      expect(results[0][1].id).toBe('2');
      expect(results[0][1].code).toBe('code');
      expect(results[0][1].name).toBe('name');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/${wbses[0].id}/hierarchy`);
    });
  });

  describe('importItems', () => {
    it('importItems', () => {
      const service = TestBed.inject(WbsTypeService);
      const httpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const wbses = [wbsType('1'), wbsType('2', 'code', 'name')];
      service.importItems(wbses[0].id,new FormData()).subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/${wbses[0].id}/import`);
      testRequest.flush({});

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/${wbses[0].id}/import`);
    });
  });
});

export class WbsTypeServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: WbsTypeService, useFactory: () => new WbsTypeServiceStub() }
  }

  getWbsTypes() {
    return of([])
  }
  addHierarchy(wbsType: WbsTypeDto[]) {
    return of(wbsType)
  }
  getWbsTypesByRootWorkBreakDownTypeId(rootWorkBreakDownTypeId: string) {
    return of([])
  }
  importItems(rootWorkBreakDownTypeId: string, formData: FormData) {
    return of(true)
  }
}
