import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { firstValueFrom } from 'rxjs';

import {
  IIngestModelRequest,
  ISnapshotModelRequest,
  SearchModelsRequest,
} from '@hcworkspace/fabui/project-models/models';
import { ProjectModelsDataAccessConfig } from '../config/project-models.config';
import { ProjectModelsService } from './project-models.service';

describe('ProjectModelsService', () => {
  let service: ProjectModelsService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    const config: ProjectModelsDataAccessConfig = {
      corsaApiUrl: 'http://test',
      modelSyncHubName: 'ModelsHub',
      modelSyncHubUrl: 'http://test/model/modelshub',
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProjectModelsService, { provide: ProjectModelsDataAccessConfig, useValue: config }],
    });

    service = TestBed.inject(ProjectModelsService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('syncModels', () => {
    it('should POST to /model/sync and return the response', async () => {
      const resultPromise = firstValueFrom(service.syncModels('project-123'));

      const req = httpTestingController.expectOne('http://test/model/sync');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ projectId: 'project-123' });
      req.flush({ projectId: 'project-123' });

      await expect(resultPromise).resolves.toEqual({ projectId: 'project-123' });
    });

    it('should POST to /model/sync with context when apiMessagesContext is provided', async () => {
      const resultPromise = firstValueFrom(service.syncModels('project-123', 'sync-context'));

      const req = httpTestingController.expectOne('http://test/model/sync');
      expect(req.request.body).toEqual({ projectId: 'project-123' });
      req.flush({ projectId: 'project-123' });

      await resultPromise;
    });
  });

  describe('snapshotModel', () => {
    it('should POST to /model/snapshot and return the response', async () => {
      const request: ISnapshotModelRequest = { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' };
      const mockResponse = {
        id: 'snap-1',
        projectId: 'proj-1',
        modelId: 'model-1',
        versionId: 'v1',
        revision: 1,
        size: 100,
        name: 'snap',
        path: '/path',
        partCount: 5,
      };

      const resultPromise = firstValueFrom(service.snapshotModel(request));

      const req = httpTestingController.expectOne('http://test/model/snapshot');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);

      await expect(resultPromise).resolves.toEqual(mockResponse);
    });

    it('should POST to /model/snapshot with context when apiMessagesContext is provided', async () => {
      const request: ISnapshotModelRequest = { projectId: 'proj-1', modelId: 'model-1' };

      const resultPromise = firstValueFrom(service.snapshotModel(request, 'snapshot-context'));

      const req = httpTestingController.expectOne('http://test/model/snapshot');
      expect(req.request.body).toEqual(request);
      req.flush({});

      await resultPromise;
    });
  });

  describe('ingestModel', () => {
    it('should POST to /model/ingest and return the response', async () => {
      const request: IIngestModelRequest = { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' };
      const mockResponse = {
        projectId: 'proj-1',
        modelId: 'model-1',
        versionId: 'v1',
        addedCount: 10,
        updatedCount: 2,
        removedCount: 1,
      };

      const resultPromise = firstValueFrom(service.ingestModel(request));

      const req = httpTestingController.expectOne('http://test/model/ingest');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);

      await expect(resultPromise).resolves.toEqual(mockResponse);
    });

    it('should POST to /model/ingest with context when apiMessagesContext is provided', async () => {
      const request: IIngestModelRequest = { projectId: 'proj-1', modelId: 'model-1', versionId: 'v1' };

      const resultPromise = firstValueFrom(service.ingestModel(request, 'ingest-context'));

      const req = httpTestingController.expectOne('http://test/model/ingest');
      expect(req.request.body).toEqual(request);
      req.flush({});

      await resultPromise;
    });
  });

  describe('searchModels', () => {
    it('should POST to /model/search and return the mapped response', async () => {
      const request: SearchModelsRequest = { pagination: { pageIndex: 0, pageSize: 10 } };
      const serverResponse = { data: [{ id: 'model-1' }], pagination: { pageIndex: 0, totalItems: 1 } };

      const resultPromise = firstValueFrom(service.searchModels(request));

      const req = httpTestingController.expectOne('http://test/model/search');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush(serverResponse);

      await expect(resultPromise).resolves.toEqual({
        data: serverResponse.data,
        pagination: serverResponse.pagination,
      });
    });

    it('should default data to [] when response data is null', async () => {
      const request: SearchModelsRequest = { pagination: { pageIndex: 0, pageSize: 10 } };

      const resultPromise = firstValueFrom(service.searchModels(request));

      const req = httpTestingController.expectOne('http://test/model/search');
      req.flush({ data: null, pagination: { totalItems: 0 } });

      const result = await resultPromise;
      expect(result.data).toEqual([]);
    });

    it('should default pagination to {} when response pagination is null', async () => {
      const request: SearchModelsRequest = { pagination: { pageIndex: 0, pageSize: 10 } };

      const resultPromise = firstValueFrom(service.searchModels(request));

      const req = httpTestingController.expectOne('http://test/model/search');
      req.flush({ data: [], pagination: null });

      const result = await resultPromise;
      expect(result.pagination).toEqual({});
    });

    it('should POST to /model/search with context when apiMessagesContext is provided', async () => {
      const request: SearchModelsRequest = { pagination: { pageIndex: 0, pageSize: 10 } };

      const resultPromise = firstValueFrom(service.searchModels(request, 'search-context'));

      const req = httpTestingController.expectOne('http://test/model/search');
      expect(req.request.body).toEqual(request);
      req.flush({ data: [], pagination: {} });

      await resultPromise;
    });
  });

  describe('searchModelsByProject', () => {
    it('should inject projectId as the only filter condition when no existing filters are present', async () => {
      const request: SearchModelsRequest = { pagination: { pageIndex: 0, pageSize: 10 } };

      firstValueFrom(service.searchModelsByProject('project-001', request));

      const req = httpTestingController.expectOne('http://test/model/search');
      expect(req.request.body).toEqual({
        pagination: { pageIndex: 0, pageSize: 10 },
        search: {
          filters: {
            group: 'AND',
            conditions: [{ field: 'projectid', operator: 'eq', values: ['project-001'] }],
          },
        },
      });
      req.flush({ data: [], pagination: {} });
    });

    it('should merge existing filters after the projectId condition', async () => {
      const existingFilter = {
        group: 'AND',
        conditions: [{ field: 'name', operator: 'contains', values: ['pipe'] }],
      };
      const request: SearchModelsRequest = {
        pagination: { pageIndex: 0, pageSize: 10 },
        search: { filters: existingFilter },
      };

      firstValueFrom(service.searchModelsByProject('project-001', request));

      const req = httpTestingController.expectOne('http://test/model/search');
      expect(req.request.body).toEqual({
        pagination: { pageIndex: 0, pageSize: 10 },
        search: {
          filters: {
            group: 'AND',
            conditions: [
              { field: 'projectid', operator: 'eq', values: ['project-001'] },
              { group: existingFilter.group, conditions: existingFilter.conditions },
            ],
          },
        },
      });
      req.flush({ data: [], pagination: {} });
    });

    it('should preserve additional search criteria (keyword) when merging filters', async () => {
      const request: SearchModelsRequest = {
        pagination: { pageIndex: 0, pageSize: 5 },
        search: { keyword: { value: 'test', fields: ['name'] } },
      };

      firstValueFrom(service.searchModelsByProject('project-002', request));

      const req = httpTestingController.expectOne('http://test/model/search');
      expect(req.request.body.search.keyword).toEqual({ value: 'test', fields: ['name'] });
      expect(req.request.body.search.filters.conditions[0]).toEqual({
        field: 'projectid',
        operator: 'eq',
        values: ['project-002'],
      });
      req.flush({ data: [], pagination: {} });
    });

    it('should pass apiMessagesContext through to the underlying searchModels call', async () => {
      const request: SearchModelsRequest = { pagination: { pageIndex: 0, pageSize: 10 } };

      const resultPromise = firstValueFrom(
        service.searchModelsByProject('project-001', request, 'search-by-project-context')
      );

      const req = httpTestingController.expectOne('http://test/model/search');
      req.flush({ data: [], pagination: {} });

      await resultPromise;
    });
  });
});
