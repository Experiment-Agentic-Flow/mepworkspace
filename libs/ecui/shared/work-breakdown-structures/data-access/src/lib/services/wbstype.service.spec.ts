import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';

import { WbsTypeService } from './wbstype.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { WbsTypeDto, WbsTypeClients } from '../models/dto/wbstype';
import { WbsItemDto } from '../models/dto/wbsitem';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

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
    clientId,
  });

  let service: WbsTypeService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: WorkBreakdownStructuresConfig, useFactory: () => config }],
    });
    service = TestBed.inject(WbsTypeService);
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

  describe('getWbsTypes', () => {
    it('should return all wbs types when called', () => {
      const results = [];
      const wbses = [wbsType('1'), wbsType('2', 'code', 'name')];
      service.getWbsTypes().subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/`);
      testRequest.flush(wbses);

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
    it('should POST wbs types to the addhierarchy endpoint and return the saved types when called', () => {
      const results = [];
      const wbses = [wbsType('1'), wbsType('2', 'code', 'name')];
      service.addHierarchy(wbses).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/addhierarchy`);
      testRequest.flush(wbses);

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
      expect(testRequest.request.body).toEqual(wbses);
    });
  });

  describe('getWbsTypesByRootWorkBreakDownTypeId', () => {
    it('should return wbs types hierarchy when called with a root wbs type id', () => {
      const results = [];
      const wbses = [wbsType('1'), wbsType('2', 'code', 'name')];
      service.getWbsTypesByRootWorkBreakDownTypeId(wbses[0].id).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/${wbses[0].id}/hierarchy`);
      testRequest.flush(wbses);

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
    it('should POST form data to the import endpoint and return result when called with a root wbs type id', () => {
      const results = [];
      const wbsId = wbsType('1').id;
      const formData = new FormData();
      service.importItems(wbsId, formData).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/${wbsId}/import`);
      testRequest.flush({});

      expect(results.length).toBe(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/wbstypes/${wbsId}/import`);
      expect(testRequest.request.body).toBeInstanceOf(FormData);
    });
  });

  describe('update', () => {
    it('should PATCH a wbs type when updating', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'Updated WBS type');

      service.update('type-1', patch).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/type-1`);
      testRequest.flush(wbsType('type-1', '', 'Updated WBS type'));

      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.body).toEqual(patch.items);
    });
  });

  describe('delete', () => {
    it('should DELETE a wbs type when deleting', () => {
      let deleteResult: boolean;
      service.delete('type-1').subscribe((result) => (deleteResult = result));

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/type-1`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('DELETE');
      expect(deleteResult).toBe(true);
    });
  });

  describe('headers', () => {
    it('should use the stored languageId as the Accept-Language header when present', () => {
      localStorage.setItem('languageId', 'fr-CA');

      service.getWbsTypes().subscribe();

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/wbstypes/`);
      testRequest.flush([]);

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('fr-CA');
      localStorage.removeItem('languageId');
    });
  });
});
