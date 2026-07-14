import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { firstValueFrom } from 'rxjs';
import { AssembliesDataAccessConfig } from '../config/assemblies.config';
import { AssembliesService } from './assemblies.service';

const BASE_URL = 'http://api.test';

function createConfig(): AssembliesDataAccessConfig {
  const cfg = new AssembliesDataAccessConfig();
  cfg.corsaApiUrl = BASE_URL;
  return cfg;
}

describe('AssembliesService', () => {
  let service: AssembliesService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssembliesService,
        { provide: AssembliesDataAccessConfig, useValue: createConfig() },
      ],
    });

    service = TestBed.inject(AssembliesService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('searchAssemblies', () => {
    it('should POST to /assembly/search with SearchCriteria envelope', async () => {
      const resultPromise = firstValueFrom(
        service.searchAssemblies({
          keyword: 'pipe',
          projectId: 'proj-001',
          statuses: ['none'],
          pagination: { pageIndex: 0, pageSize: 10 },
          sort: { field: 'name', direction: 'asc' },
        })
      );

      const req = httpController.expectOne(`${BASE_URL}/assembly/search`);
      expect(req.request.method).toBe('POST');
      const body = req.request.body;
      expect(body.search.keyword).toEqual(expect.objectContaining({ value: 'pipe' }));
      expect(body.search.filters).toEqual({
        group: 'AND',
        conditions: [
          { field: 'project.id', operator: 'eq', values: ['proj-001'] },
          { field: 'status', operator: 'in', values: ['none'] },
        ],
      });
      expect(body.pagination).toEqual({ pageIndex: 0, pageSize: 10 });
      expect(body.sort).toEqual([{ field: 'name', order: 'asc' }]);

      req.flush({ data: [], pagination: { pageIndex: 0, pageSize: 10, totalItems: 0 } });
      const result = await resultPromise;
      expect(result.data).toEqual([]);
    });

    it('should omit search when no criteria provided', async () => {
      const resultPromise = firstValueFrom(
        service.searchAssemblies({ pagination: { pageIndex: 0, pageSize: 5 } })
      );

      const req = httpController.expectOne(`${BASE_URL}/assembly/search`);
      expect(req.request.body.search).toBeUndefined();
      expect(req.request.body.sort).toBeUndefined();
      req.flush({ data: [], pagination: {} });
      await resultPromise;
    });

    it('should include sources filter when provided', async () => {
      const resultPromise = firstValueFrom(
        service.searchAssemblies({
          sources: ['user', 'revit'],
          pagination: { pageIndex: 0, pageSize: 10 },
        })
      );

      const req = httpController.expectOne(`${BASE_URL}/assembly/search`);
      expect(req.request.body.search.filters.conditions).toContainEqual(
        { field: 'source', operator: 'in', values: ['user', 'revit'] }
      );
      req.flush({ data: [], pagination: {} });
      await resultPromise;
    });

    it('should include only keyword in search when no filters', async () => {
      const resultPromise = firstValueFrom(
        service.searchAssemblies({ keyword: 'test', pagination: { pageIndex: 0, pageSize: 5 } })
      );

      const req = httpController.expectOne(`${BASE_URL}/assembly/search`);
      expect(req.request.body.search.keyword.value).toBe('test');
      expect(req.request.body.search.filters).toBeUndefined();
      req.flush({ data: [], pagination: {} });
      await resultPromise;
    });
  });

  describe('getAssembly', () => {
    it('should GET /assembly/{id}', async () => {
      const resultPromise = firstValueFrom(service.getAssembly('asm-123'));
      const req = httpController.expectOne(`${BASE_URL}/assembly/asm-123`);
      expect(req.request.method).toBe('GET');
      req.flush({ id: 'asm-123' });
      expect(await resultPromise).toEqual({ id: 'asm-123' });
    });

    it('should pass apiMessagesContext when provided', async () => {
      const resultPromise = firstValueFrom(service.getAssembly('asm-1', 'my-ctx'));
      const req = httpController.expectOne(`${BASE_URL}/assembly/asm-1`);
      req.flush({ id: 'asm-1' });
      await resultPromise;
    });
  });

  describe('getCreationDefaults', () => {
    it('should GET /assembly/creation-defaults with projectId param', async () => {
      const resultPromise = firstValueFrom(service.getCreationDefaults('proj-001'));
      const req = httpController.expectOne(
        (r) => r.url === `${BASE_URL}/assembly/creation-defaults` && r.params.get('projectId') === 'proj-001'
      );
      expect(req.request.method).toBe('GET');
      req.flush({ prefix: 'A', nextNumber: 1 });
      expect(await resultPromise).toEqual({ prefix: 'A', nextNumber: 1 });
    });

    it('should include prefix param when provided', async () => {
      const resultPromise = firstValueFrom(service.getCreationDefaults('proj-001', 'L7'));
      const req = httpController.expectOne(
        (r) => r.url === `${BASE_URL}/assembly/creation-defaults` && r.params.get('prefix') === 'L7'
      );
      req.flush({ prefix: 'L7', nextNumber: 3 });
      await resultPromise;
    });

    it('should not include prefix param when omitted', async () => {
      const resultPromise = firstValueFrom(service.getCreationDefaults('proj-001'));
      const req = httpController.expectOne(
        (r) => r.url === `${BASE_URL}/assembly/creation-defaults`
      );
      expect(req.request.params.has('prefix')).toBe(false);
      req.flush({ prefix: 'A', nextNumber: 1 });
      await resultPromise;
    });
  });

  describe('createAssembly', () => {
    it('should POST to /assembly with partIds array', async () => {
      const createReq = {
        projectId: 'proj-001',
        prefix: 'A',
        partIds: ['part-1', 'part-2'],
        color: '#ff0000',
      };
      const resultPromise = firstValueFrom(service.createAssembly(createReq));
      const req = httpController.expectOne(`${BASE_URL}/assembly`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(createReq);
      req.flush({ id: 'new-asm' });
      expect(await resultPromise).toEqual({ id: 'new-asm' });
    });
  });

  describe('patchAssembly', () => {
    it('should PATCH /assembly/{id}', async () => {
      const patchReq = { operations: [{ op: 'replace' as const, path: '/color', value: '#00ff00' }] };
      const resultPromise = firstValueFrom(service.patchAssembly('asm-123', patchReq));
      const req = httpController.expectOne(`${BASE_URL}/assembly/asm-123`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(patchReq);
      req.flush({ id: 'asm-123', color: '#00ff00' });
      await resultPromise;
    });
  });

  describe('deleteAssembly', () => {
    it('should DELETE /assembly/{id}', async () => {
      const resultPromise = firstValueFrom(service.deleteAssembly('asm-123'));
      const req = httpController.expectOne(`${BASE_URL}/assembly/asm-123`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
      await resultPromise;
    });
  });
});
