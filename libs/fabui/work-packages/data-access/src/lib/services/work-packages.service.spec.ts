import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { firstValueFrom } from 'rxjs';
import { SearchWorkPackagesRequest } from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesDataAccessConfig } from '../config/work-packages.config';
import { WorkPackagesService } from './work-packages.service';

describe('WorkPackagesService', () => {
  let service: WorkPackagesService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    const config: WorkPackagesDataAccessConfig = { corsaApiUrl: 'http://api.service' };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [WorkPackagesService, { provide: WorkPackagesDataAccessConfig, useValue: config }],
    });

    service = TestBed.inject(WorkPackagesService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add projectId as a filter condition when searching by project', async () => {
    const resultPromise = firstValueFrom(
      service.getWorkPackagesByProject('project-001', { pagination: { pageIndex: 0, pageSize: 5 } })
    );

    const request = httpTestingController.expectOne('http://api.service/workpackage/search');
    expect(request.request.method).toBe('POST');
    // Verify projectId is added as a filter condition
    expect(request.request.body).toEqual({
      pagination: { pageIndex: 0, pageSize: 5 },
      search: {
        filters: {
          group: 'AND',
          conditions: [{ field: 'project.id', operator: 'eq', values: ['project-001'] }],
        },
      },
    });

    request.flush({ data: [], pagination: { totalItems: 0 } });
    await expect(resultPromise).resolves.toEqual({ data: [], pagination: { totalItems: 0 } });
  });

  it('should pass search request through when searching work packages', async () => {
    const resultPromise = firstValueFrom(
      service.searchWorkPackages({
        pagination: { pageIndex: 1, pageSize: 10 },
        sort: [{ field: 'name', order: 'desc' }],
      })
    );

    const request = httpTestingController.expectOne('http://api.service/workpackage/search');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      pagination: { pageIndex: 1, pageSize: 10 },
      sort: [{ field: 'name', order: 'desc' }],
    });

    request.flush({ data: [], pagination: { totalItems: 0 } });
    await expect(resultPromise).resolves.toEqual({ data: [], pagination: { totalItems: 0 } });
  });

  it('should pass keyword search criteria through when searching work packages', async () => {
    const resultPromise = firstValueFrom(
      service.searchWorkPackages({
        pagination: { pageIndex: 0, pageSize: 25 },
        search: { keyword: { value: 'pipe', fields: ['name', 'description'] } },
      })
    );

    const request = httpTestingController.expectOne('http://api.service/workpackage/search');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      pagination: { pageIndex: 0, pageSize: 25 },
      search: { keyword: { value: 'pipe', fields: ['name', 'description'] } },
    });

    request.flush({ data: [], pagination: { totalItems: 0 } });
    await expect(resultPromise).resolves.toEqual({ data: [], pagination: { totalItems: 0 } });
  });

  it('should pass grouped search request through when fetching grouped work packages', async () => {
    const groupedRequest = {
      pagination: { pageIndex: 0, pageSize: 25 },
      grouping: {
        groupBy: [{ field: 'project.name' }],
        includeItems: false,
      },
    };

    const resultPromise = firstValueFrom(service.getWorkPackageGrouping(groupedRequest));

    const request = httpTestingController.expectOne('http://api.service/workpackage/search/grouped');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(groupedRequest);

    request.flush({ data: [{ groupKey: [{ field: 'project.name', value: 'Project One' }], itemCount: 3 }] });
    await expect(resultPromise).resolves.toEqual({
      data: [{ groupKey: [{ field: 'project.name', value: 'Project One' }], itemCount: 3 }],
      pagination: {},
    });
  });

  it('should fail when search request returns an error', async () => {
    const originalRequest: SearchWorkPackagesRequest = {
      pagination: { pageIndex: 0, pageSize: 5 },
      sort: [{ field: 'name', order: 'asc' }],
    };

    const resultPromise = firstValueFrom(service.searchWorkPackages(originalRequest));

    const request = httpTestingController.expectOne('http://api.service/workpackage/search');
    request.flush({ message: 'Server error' }, { status: 500, statusText: 'Server Error' });

    await expect(resultPromise).rejects.toMatchObject({ status: 500 });
  });

  it('should call getWorkPackage endpoint', async () => {
    const getPromise = firstValueFrom(service.getWorkPackage('wp-001'));
    const getRequest = httpTestingController.expectOne('http://api.service/workpackage/wp-001');
    expect(getRequest.request.method).toBe('GET');
    getRequest.flush({ id: 'wp-001' });
    await expect(getPromise).resolves.toEqual({ id: 'wp-001' });
  });

  it('should call getCreationDefaults endpoint', async () => {
    const defaultsPromise = firstValueFrom(service.getCreationDefaults('project-001', 'MEP'));
    const defaultsRequest = httpTestingController.expectOne(
      (request) =>
        request.url === 'http://api.service/workpackage/creation-defaults' &&
        request.params.get('projectId') === 'project-001' &&
        request.params.get('prefix') === 'MEP'
    );
    expect(defaultsRequest.request.method).toBe('GET');
    defaultsRequest.flush({ lastPrefix: 'MEP', nextNumber: 1002 });
    await expect(defaultsPromise).resolves.toEqual({ lastPrefix: 'MEP', nextNumber: 1002 });
  });

  it('should call create, update, and delete endpoints', async () => {
    const createPromise = firstValueFrom(service.createWorkPackage({ projectId: 'project-001', prefix: 'MEP' }));
    const createRequest = httpTestingController.expectOne('http://api.service/workpackage');
    expect(createRequest.request.method).toBe('POST');
    createRequest.flush({ id: 'wp-created' });
    await expect(createPromise).resolves.toEqual({ id: 'wp-created' });

    const updatePromise = firstValueFrom(service.updateWorkPackage('wp-002', { description: 'updated remotely' }));
    const updateRequest = httpTestingController.expectOne('http://api.service/workpackage/wp-002');
    expect(updateRequest.request.method).toBe('PATCH');
    expect(updateRequest.request.body).toEqual({
      operations: [{ op: 'replace', path: '/description', value: 'updated remotely' }],
    });
    updateRequest.flush({ id: 'wp-002', description: 'updated remotely' });
    await expect(updatePromise).resolves.toEqual({ id: 'wp-002', description: 'updated remotely' });

    const deletePromise = firstValueFrom(service.deleteWorkPackage('wp-002'));
    const deleteRequest = httpTestingController.expectOne('http://api.service/workpackage/wp-002');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(null);
    await expect(deletePromise).resolves.toBeNull();
  });

  it('should get work package statuses from /picklists', async () => {
    const statusesPromise = firstValueFrom(service.getWorkPackageStatuses());

    const request = httpTestingController.expectOne(
      (httpRequest) =>
        httpRequest.url === 'http://api.service/picklists' &&
        httpRequest.params.getAll('list')?.includes('workpackageStatus') === true
    );
    expect(request.request.method).toBe('GET');

    request.flush({
      picklists: [
        {
          items: [{ value: 'Draft' }, { value: 'Ready' }, { value: null }, {}],
        },
      ],
    });

    await expect(statusesPromise).resolves.toEqual(['Draft', 'Ready']);
  });

  it('should return an empty statuses array when picklist payload is empty', async () => {
    const statusesPromise = firstValueFrom(service.getWorkPackageStatuses());

    const request = httpTestingController.expectOne(
      (httpRequest) =>
        httpRequest.url === 'http://api.service/picklists' &&
        httpRequest.params.getAll('list')?.includes('workpackageStatus') === true
    );
    request.flush({});

    await expect(statusesPromise).resolves.toEqual([]);
  });

  it('should post workshop search request to /workshop/search', async () => {
    const searchRequest = {
      keyword: 'Shop',
      pagination: { pageIndex: 0, pageSize: 20 },
    };
    const responsePromise = firstValueFrom(service.searchWorkshops(searchRequest));

    const request = httpTestingController.expectOne('http://api.service/workshop/search');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(searchRequest);

    request.flush({ data: [{ id: 'workshop-1', name: 'Shop A' }] });

    await expect(responsePromise).resolves.toEqual({ data: [{ id: 'workshop-1', name: 'Shop A' }] });
  });
});
