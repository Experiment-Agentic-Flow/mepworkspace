import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { firstValueFrom } from 'rxjs';
import { WorkPackagesDataAccessConfig } from '../config/work-packages.config';
import { WorkPackagesService } from './work-packages.service';

describe('WorkPackagesService', () => {
  let service: WorkPackagesService;
  let httpTestingController: HttpTestingController;

  const disableMockData = (): void => {
    Object.defineProperty(service as object, 'useMockData', { value: false, configurable: true });
  };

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

  it('should return mock paged data from getAllWorkPackages', async () => {
    const result = await firstValueFrom(
      service.getAllWorkPackages({
        pagination: { pageNumber: 1, pageSize: 2 },
      })
    );

    expect(result.data).toHaveLength(2);
    expect(result.pagination).toEqual(
      expect.objectContaining({
        pageIndex: 0,
        pageSize: 2,
        totalItems: 3,
        totalPages: 2,
        hasPrevious: false,
        hasNext: true,
      })
    );
  });

  it('should filter mock results by project in getWorkPackagesByProject', async () => {
    const result = await firstValueFrom(
      service.getWorkPackagesByProject('project-002', {
        pagination: { pageNumber: 1, pageSize: 10 },
      })
    );

    expect(result.data).toEqual([
      expect.objectContaining({
        id: 'wp-003',
        project: expect.objectContaining({ id: 'project-002' }),
      }),
    ]);
  });

  it('should return a single work package by id from mock data', async () => {
    const result = await firstValueFrom(service.getWorkPackage('wp-001'));

    expect(result).toEqual(expect.objectContaining({ id: 'wp-001' }));
  });

  it('should return defaults for creation from mock data', async () => {
    const defaults = await firstValueFrom(service.getCreationDefaults('project-001'));

    expect(defaults).toEqual(
      expect.objectContaining({
        lastPrefix: expect.any(String),
        nextNumber: expect.any(Number),
      })
    );
  });

  it('should filter and sort mock results across status, workshop, tags, keyword, and date ranges', async () => {
    const result = await firstValueFrom(
      service.getAllWorkPackages({
        keyword: 'panel',
        statuses: ['In Progress'],
        workshopIds: ['workshop-002'],
        tags: ['electrical'],
        dueDateFrom: '2026-05-01T00:00:00.000Z',
        dueDateTo: '2026-05-21T00:00:00.000Z',
        fabricationStartFrom: '2026-05-21T00:00:00.000Z',
        fabricationStartTo: '2026-05-23T00:00:00.000Z',
        sort: { field: 'number', direction: 'desc' },
        pagination: { pageNumber: 1, pageSize: 10 },
      })
    );

    expect(result.data).toEqual([
      expect.objectContaining({
        id: 'wp-002',
        status: 'In Progress',
      }),
    ]);
  });

  it('should create work package with generated values when number is omitted', async () => {
    const created = await firstValueFrom(
      service.createWorkPackage({
        projectId: 'project-001',
        prefix: 'MEP',
        status: 'Ready',
        workshopId: 'workshop-001',
        tags: ['test'],
      })
    );

    expect(created.id).toBe('wp-004');
    expect(created.number).toBe(1002);
    expect(created.name).toBe('MEP-1002');
    expect(created.project).toEqual({ id: 'project-001', name: 'Mercury Tower', color: '#1f77b4' });
    expect(created.workshop).toEqual({ id: 'workshop-001', name: 'Shop A' });
    expect(created.status).toBe('Ready');

    const postCreateList = await firstValueFrom(
      service.getAllWorkPackages({ pagination: { pageNumber: 1, pageSize: 10 } })
    );
    expect(postCreateList.data?.some((wp) => wp.id === 'wp-004')).toBe(true);
  });

  it('should create work package with fallback values for unknown project, workshop, and invalid status', async () => {
    const created = await firstValueFrom(
      service.createWorkPackage({
        projectId: 'project-999',
        prefix: 'NEW',
        number: 55,
        status: 'Hold',
        workshopId: 'workshop-999',
      })
    );

    expect(created.project).toEqual({ id: 'project-999', name: 'Project project-999', color: '#6a6e79' });
    expect(created.workshop).toEqual({ id: 'workshop-999', name: 'Workshop workshop-999' });
    expect(created.status).toBe('Draft');
    expect(created.number).toBe(55);
    expect(created.name).toBe('NEW-55');
  });

  it('should update mutable fields in mock data', async () => {
    const updated = await firstValueFrom(
      service.updateWorkPackage('wp-001', {
        description: null,
        workshopId: null,
        status: 'Complete',
        tags: ['done'],
      })
    );

    expect(updated.description).toBeNull();
    expect(updated.workshop).toBeNull();
    expect(updated.status).toBe('Complete');
    expect(updated.tags).toEqual(['done']);

    const list = await firstValueFrom(service.getAllWorkPackages({ pagination: { pageNumber: 1, pageSize: 10 } }));
    const found = list.data?.find((wp) => wp.id === 'wp-001');
    expect(found).toEqual(expect.objectContaining({ status: 'Complete' }));
  });

  it('should preserve existing values when update omits fields and status is invalid', async () => {
    const updated = await firstValueFrom(
      service.updateWorkPackage('wp-002', {
        status: 'Unknown',
      })
    );

    expect(updated.status).toBe('In Progress');
    expect(updated.workshop).toEqual({ id: 'workshop-002', name: 'Shop B' });
    expect(updated.description).toBe('Panel board rough-in package.');
    expect(updated.tags).toEqual(['electrical']);
  });

  it('should delete work package from mock collection', async () => {
    await firstValueFrom(service.deleteWorkPackage('wp-003'));

    const list = await firstValueFrom(service.getAllWorkPackages({ pagination: { pageNumber: 1, pageSize: 10 } }));
    expect(list.data?.some((wp) => wp.id === 'wp-003')).toBe(false);
  });

  it('should throw when updating a missing work package id', () => {
    expect(() => service.updateWorkPackage('missing-id', { description: 'x' })).toThrow(
      'Work package not found: missing-id'
    );
  });

  it('should post project searches to the backend when mock data is disabled', async () => {
    disableMockData();

    const resultPromise = firstValueFrom(
      service.getWorkPackagesByProject(
        'project-001',
        { pagination: { pageNumber: 1, pageSize: 5 } },
        'work-packages-search'
      )
    );

    const request = httpTestingController.expectOne('http://api.service/workpackage/search');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      pagination: { pageNumber: 1, pageSize: 5 },
      projectId: 'project-001',
    });

    request.flush({ data: [], pagination: { totalItems: 0 } });

    await expect(resultPromise).resolves.toEqual({ data: [], pagination: { totalItems: 0 } });
  });

  it('should call backend endpoints for getWorkPackage and getCreationDefaults when mock data is disabled', async () => {
    disableMockData();

    const getPromise = firstValueFrom(service.getWorkPackage('wp-001'));
    const getRequest = httpTestingController.expectOne('http://api.service/workpackage/wp-001');
    expect(getRequest.request.method).toBe('GET');
    getRequest.flush({ id: 'wp-001' });
    await expect(getPromise).resolves.toEqual({ id: 'wp-001' });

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

  it('should call backend endpoints for list, create, update, and delete when mock data is disabled', async () => {
    disableMockData();

    const listPromise = firstValueFrom(service.getAllWorkPackages({ pagination: { pageNumber: 2, pageSize: 2 } }));
    const listRequest = httpTestingController.expectOne('http://api.service/workpackage/search');
    expect(listRequest.request.method).toBe('POST');
    expect(listRequest.request.body).toEqual({ pagination: { pageNumber: 2, pageSize: 2 } });
    listRequest.flush({ data: [{ id: 'wp-remote' }], pagination: { totalItems: 1 } });
    await expect(listPromise).resolves.toEqual({ data: [{ id: 'wp-remote' }], pagination: { totalItems: 1 } });

    const createPromise = firstValueFrom(service.createWorkPackage({ projectId: 'project-001', prefix: 'MEP' }));
    const createRequest = httpTestingController.expectOne('http://api.service/workpackage');
    expect(createRequest.request.method).toBe('POST');
    createRequest.flush({ id: 'wp-created' });
    await expect(createPromise).resolves.toEqual({ id: 'wp-created' });

    const updatePromise = firstValueFrom(service.updateWorkPackage('wp-002', { description: 'updated remotely' }));
    const updateRequest = httpTestingController.expectOne('http://api.service/workpackage/wp-002');
    expect(updateRequest.request.method).toBe('PUT');
    expect(updateRequest.request.body).toEqual({ description: 'updated remotely' });
    updateRequest.flush({ id: 'wp-002', description: 'updated remotely' });
    await expect(updatePromise).resolves.toEqual({ id: 'wp-002', description: 'updated remotely' });

    const deletePromise = firstValueFrom(service.deleteWorkPackage('wp-002'));
    const deleteRequest = httpTestingController.expectOne('http://api.service/workpackage/wp-002');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(null);
    await expect(deletePromise).resolves.toBeNull();
  });

  it('should handle helper branches for range, sort, and sort value lookups', () => {
    const sample = {
      id: 'wp-sample',
      prefix: 'MEP',
      number: 7,
      name: 'MEP-7',
      project: { id: 'project-001', name: 'Mercury Tower', color: '#1f77b4' },
      description: 'Sample package',
      status: 'Ready',
      workshop: { id: 'workshop-001', name: 'Shop A' },
      dueDate: '2026-05-01T00:00:00.000Z',
      vdcDueDate: null,
      fabricationStartDate: null,
      tags: [],
      createdAt: '2026-04-01T00:00:00.000Z',
      updatedAt: '2026-04-02T00:00:00.000Z',
    };

    const inDateRange = (service as unknown as { inDateRange: (value: string | null, from?: string | null, to?: string | null) => boolean }).inDateRange.bind(service);
    const sortResults = (service as unknown as { sortResults: (items: typeof sample[], field?: string, direction?: 'asc' | 'desc') => typeof sample[] }).sortResults.bind(service);
    const getSortValue = (service as unknown as { getSortValue: (item: typeof sample, field: string) => string | number }).getSortValue.bind(service);

    expect(inDateRange('2026-05-01T00:00:00.000Z')).toBe(true);
    expect(inDateRange(null, '2026-05-01T00:00:00.000Z', '2026-05-02T00:00:00.000Z')).toBe(false);
    expect(inDateRange('2026-05-03T00:00:00.000Z', '2026-05-01T00:00:00.000Z', '2026-05-02T00:00:00.000Z')).toBe(false);
    expect(inDateRange('2026-05-02T00:00:00.000Z', '2026-05-01T00:00:00.000Z', '2026-05-02T00:00:00.000Z')).toBe(true);

    expect(sortResults([sample], undefined)).toEqual([sample]);
    expect(sortResults([
      sample,
      { ...sample, id: 'wp-other', number: 9, name: 'MEP-9', status: 'Complete' as const },
    ], 'number', 'desc').map((item) => item.id)).toEqual(['wp-other', 'wp-sample']);

    expect(getSortValue(sample, 'number')).toBe(7);
    expect(getSortValue(sample, 'name')).toBe('MEP-7');
    expect(getSortValue(sample, 'status')).toBe('Ready');
    expect(getSortValue(sample, 'duedate')).toBe('2026-05-01T00:00:00.000Z');
    expect(getSortValue(sample, 'updatedat')).toBe('2026-04-02T00:00:00.000Z');
    expect(getSortValue(sample, 'createdat')).toBe('2026-04-01T00:00:00.000Z');
    expect(getSortValue(sample, 'unexpected')).toBe('MEP-7');
  });
});
