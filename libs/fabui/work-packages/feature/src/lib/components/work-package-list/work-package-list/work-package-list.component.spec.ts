import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { BehaviorSubject, Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { WorkPackageListComponent } from './work-package-list.component';

describe('WorkPackageListComponent', () => {
  let subject: WorkPackageListComponent;
  let workPackagesFacadeMock: WorkPackagesFacade;
  let loadingSubject: BehaviorSubject<boolean>;
  let workPackagesSubject: BehaviorSubject<any[]>;
  let paginationSubject: BehaviorSubject<{ totalItems?: number }>;
  let errorSubject: BehaviorSubject<string | null>;
  let deleteSuccessSubject: Subject<{ id: string }>;
  let createSuccessSubject: Subject<{ workPackage: any }>;
  let updateSuccessSubject: Subject<{ workPackage: any }>;

  beforeEach(() => {
    jest.resetAllMocks();

    loadingSubject = new BehaviorSubject<boolean>(false);
    workPackagesSubject = new BehaviorSubject<any[]>([]);
    paginationSubject = new BehaviorSubject<{ totalItems?: number }>({ totalItems: 0 });
    errorSubject = new BehaviorSubject<string | null>(null);
    deleteSuccessSubject = new Subject<{ id: string }>();
    createSuccessSubject = new Subject<{ workPackage: any }>();
    updateSuccessSubject = new Subject<{ workPackage: any }>();

    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      loading$: loadingSubject.asObservable(),
      workPackages$: workPackagesSubject.asObservable(),
      pagination$: paginationSubject.asObservable(),
      error$: errorSubject.asObservable(),
      deleteWorkPackageSuccess$: deleteSuccessSubject.asObservable(),
      createWorkPackageSuccess$: createSuccessSubject.asObservable(),
      updateWorkPackageSuccess$: updateSuccessSubject.asObservable(),
      getAllWorkPackages: jest.fn(),
      getWorkPackagesByProject: jest.fn(),
      deleteWorkPackage: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: WorkPackagesFacade, useValue: workPackagesFacadeMock },
      ],
    });

    subject = TestBed.runInInjectionContext(() => new WorkPackageListComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should emit create click', () => {
    const emitSpy = jest.spyOn(subject.createClick, 'emit');
    subject.onCreateClick();
    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit edit click on row edit click', () => {
    const emitSpy = jest.spyOn(subject.editClick, 'emit');
    const workPackage = { id: 'wp-1', name: 'WP-001' } as any;

    subject.onEditClick(workPackage);

    expect(emitSpy).toHaveBeenCalledWith(workPackage);
  });

  it('should open delete confirmation state on delete click', () => {
    subject.onDeleteClick({ id: 'wp-1', name: 'WP-001' } as any);

    expect(subject.deleteConfirmOpen()).toBe(true);
    expect(subject.pendingDeleteWorkPackage()).toEqual({ id: 'wp-1', name: 'WP-001' });
    expect(subject.getPendingDeletePackageDisplayId()).toBe('WP-001');
  });

  it('should not open delete modal when work package has no id', () => {
    const workPackage = { name: 'WP-001' } as any;

    subject.onDeleteClick(workPackage);

    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should delete when confirmation is accepted', () => {
    const emitSpy = jest.spyOn(subject.deleteClick, 'emit');

    subject.onDeleteClick({ id: 'wp-1', name: 'WP-001' } as any);
    subject.onDeleteConfirm();

    expect(workPackagesFacadeMock.deleteWorkPackage).toHaveBeenCalledWith('wp-1', 'work-packages.work-package-delete');
    expect(emitSpy).toHaveBeenCalledWith({ id: 'wp-1', name: 'WP-001' });
    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should not delete when confirmation is canceled', () => {
    const emitSpy = jest.spyOn(subject.deleteClick, 'emit');

    subject.onDeleteClick({ id: 'wp-1', name: 'WP-001' } as any);
    subject.onDeleteCancel();

    expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
    expect(emitSpy).not.toHaveBeenCalled();
    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should delete with null work package in onDeleteConfirm', () => {
    subject.pendingDeleteWorkPackage.set(null);
    subject.deleteConfirmOpen.set(true);

    subject.onDeleteConfirm();

    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
    expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
  });

  it('should delete with invalid id in onDeleteConfirm', () => {
    subject.pendingDeleteWorkPackage.set({ name: 'WP-001' } as any);
    subject.deleteConfirmOpen.set(true);

    subject.onDeleteConfirm();

    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
    expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
  });

  it('should handle onDeleteClick with null id gracefully', () => {
    const workPackage = { name: 'WP-001', id: null } as any;

    subject.onDeleteClick(workPackage);

    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should return display id for pending delete package', () => {
    subject.pendingDeleteWorkPackage.set({ id: 'wp-1', name: 'WP-001' } as any);
    expect(subject.getPendingDeletePackageDisplayId()).toBe('WP-001');

    subject.pendingDeleteWorkPackage.set({ id: 'wp-2' } as any);
    expect(subject.getPendingDeletePackageDisplayId()).toBe('wp-2');

    subject.pendingDeleteWorkPackage.set(null);
    expect(subject.getPendingDeletePackageDisplayId()).toBe('');
  });

  it('should clear retry state and refresh grid when present', () => {
    const refresh = jest.fn();
    (subject as any).dataGrid = { instance: { refresh } };
    (subject as any).inFlightRequestKey = 'abc';
    (subject as any).inFlightPromise = Promise.resolve({ data: [], totalCount: 0 });
    subject.error.set('fail');

    subject.onRetryClick();

    expect(subject.error()).toBeNull();
    expect((subject as any).inFlightRequestKey).toBeNull();
    expect((subject as any).inFlightPromise).toBeNull();
    expect(refresh).toHaveBeenCalled();
  });

  it('should handle status and value helper fallbacks', () => {
    expect(subject.getStatusLabel('Draft')).toBe('Draft');
    expect(subject.getStatusLabel('Unknown')).toBe('Unknown');
    expect(subject.getStatusLabel(null)).toBe('');
    expect(subject.getStatusColor('Ready')).toBe('primary');

    expect(subject.getProjectName(undefined as any)).toBe('\u2014');
    expect(subject.getProjectColor(undefined as any)).toBe('transparent');
    expect(subject.getPackageId(undefined as any)).toBe('\u2014');
    expect(subject.getWorkshopSlug(undefined as any)).toBe('\u2014');
    expect(subject.getWorkAreaSlug(undefined as any)).toBe('\u2014');
    expect(subject.getMaterialTypes(undefined as any)).toBe('\u2014');
    expect(subject.getQuantity({ assemblies: [], looseParts: [] } as any)).toBe('\u2014');
    expect(subject.getQuantity({ assemblies: [{}], looseParts: [] } as any)).toBe(1);
    expect(subject.getProgressPercent(undefined as any)).toBe(0);
  });

  it('should format dates and detect past due values', () => {
    expect(subject.formatDate(null)).toBe('\u2014');
    expect(subject.formatDate('invalid')).toBe('\u2014');
    expect(subject.formatDate('2025-01-01T00:00:00.000Z')).toContain('2025');

    expect(subject.isPastDue(null)).toBe(false);
    expect(subject.isPastDue('invalid')).toBe(false);
    expect(subject.isPastDue('2000-01-01T00:00:00.000Z')).toBe(true);
  });

  it('should normalize sort and paging helpers across branches', () => {
    expect((subject as any).getPageSize({})).toBe(25);
    expect((subject as any).getPageSize({ take: 10000 })).toBe(5000);
    expect((subject as any).getPageSize({ take: 0 })).toBe(1);
    expect((subject as any).getPageIndex({}, 25)).toBe(0);
    expect((subject as any).getPageIndex({ skip: 50 }, 25)).toBe(2);
  });

  it('storageKey: returns main-grid when showProjectColumn is true', () => {
    (subject as any).showProjectColumn = () => true;
    (subject as any).projectId = () => 'p1';
    expect(subject.storageKey()).toBe('fabui-wp-main-grid');
  });

  it('storageKey: returns main-grid when projectId is null', () => {
    (subject as any).showProjectColumn = () => false;
    (subject as any).projectId = () => null;
    expect(subject.storageKey()).toBe('fabui-wp-main-grid');
  });

  it('storageKey: returns project-specific key when projectId is set', () => {
    (subject as any).showProjectColumn = () => false;
    (subject as any).projectId = () => 'p2';
    expect(subject.storageKey()).toBe('fabui-wp-project-grid-p2');
  });

  it('should set error to null when error$ emits a non-string value', () => {
    subject.error.set('previous error');
    errorSubject.next(null);
    expect(subject.error()).toBeNull();
  });

  it('should set error string when error$ emits a string', () => {
    errorSubject.next('something failed');
    expect(subject.error()).toBe('something failed');
  });

  it('should cover getSort branches: empty sort, string sort, object sort, function sort, no selector', () => {
    expect((subject as any).getSort({})).toEqual([{ field: 'duedate', order: 'asc' }]);
    expect((subject as any).getSort({ sort: [] })).toEqual([{ field: 'duedate', order: 'asc' }]);
    expect((subject as any).getSort({ sort: ['name'] })).toEqual([{ field: 'name', order: 'asc' }]);
    expect((subject as any).getSort({ sort: ['invalid'] })).toEqual([{ field: 'duedate', order: 'asc' }]);
    expect((subject as any).getSort({ sort: [null] })).toBeUndefined();
    expect((subject as any).getSort({ sort: [() => {}] })).toBeUndefined();
    expect((subject as any).getSort({ sort: [{ selector: null }] })).toBeUndefined();
    expect((subject as any).getSort({ sort: [{ selector: 'status', desc: false }] })).toEqual([{ field: 'status', order: 'asc' }]);
    expect((subject as any).getSort({ sort: [{ selector: 'status', desc: true }] })).toEqual([{ field: 'status', order: 'desc' }]);
    expect((subject as any).getSort({ sort: [{ selector: 'dueDate', desc: false }] })).toEqual([{ field: 'duedate', order: 'asc' }]);
    expect((subject as any).getSort({ sort: [{ selector: 'bad.field.path' }] })).toEqual([{ field: 'duedate', order: 'asc' }]);
  });

  it('should cover normalizeSortField all mappings and invalid fields', () => {
    expect((subject as any).normalizeSortField('name')).toBe('name');
    expect((subject as any).normalizeSortField('project.name')).toBe('project.name');
    expect((subject as any).normalizeSortField('status')).toBe('status');
    expect((subject as any).normalizeSortField('workshop.name')).toBe('workshop.name');
    expect((subject as any).normalizeSortField('dueDate')).toBe('duedate');
    expect((subject as any).normalizeSortField('vdcDueDate')).toBe('vdcduedate');
    expect((subject as any).normalizeSortField('fabricationStartDate')).toBe('fabricationstartdate');
    expect((subject as any).normalizeSortField('  dueDate  ')).toBe('duedate');
    expect((subject as any).normalizeSortField('notafield')).toBeNull();
  });

  it('should run showColumnChooser effect and call instance when dataGrid is set', () => {
    const showFn = jest.fn();
    const refreshFn = jest.fn();
    (subject as any).dataGrid = { instance: { showColumnChooser: showFn, refresh: refreshFn } };
    (subject as any).showColumnChooser = signal(true);
    TestBed.flushEffects();
    expect(showFn).toHaveBeenCalled();
  });

  it('should run showColumnChooser effect safely when dataGrid is absent', () => {
    (subject as any).showColumnChooser = signal(true);
    TestBed.flushEffects();
    expect(subject).toBeTruthy();
  });

  it('searchCriteria effect should reset in-flight state and refresh grid when dataGrid is set', () => {
    const refreshFn = jest.fn();
    (subject as any).dataGrid = { instance: { showColumnChooser: jest.fn(), refresh: refreshFn } };
    (subject as any).inFlightRequestKey = 'abc';
    (subject as any).inFlightPromise = Promise.resolve({ data: [], totalCount: 0 });

    // Changing a signal that the searchCriteria effect depends on triggers it
    (subject as any).searchCriteria = signal({ keyword: { value: 'test' } });
    TestBed.flushEffects();

    expect((subject as any).inFlightRequestKey).toBeNull();
    expect((subject as any).inFlightPromise).toBeNull();
    expect(refreshFn).toHaveBeenCalled();
  });

  it('searchCriteria effect should not throw when dataGrid is absent', () => {
    (subject as any).dataGrid = undefined;
    expect(() => TestBed.flushEffects()).not.toThrow();
  });

  it('searchCriteria effect should not throw when dataGrid instance is null', () => {
    (subject as any).dataGrid = { instance: null };
    expect(() => TestBed.flushEffects()).not.toThrow();
  });

  it('should load via getAllWorkPackages and resolve with pagination data', async () => {
    (subject as any).showProjectColumn = () => true;
    (subject as any).projectId = () => null;

    workPackagesSubject.next([{ id: '1', status: 'Draft' } as any]);
    paginationSubject.next({ totalItems: 1 });
    errorSubject.next(null);

    const loadPromise = subject.workPackagesDataSource.load({ skip: 0, take: 25 } as any);
    loadingSubject.next(true);
    loadingSubject.next(false);

    const result = await loadPromise;

    expect(workPackagesFacadeMock.getAllWorkPackages).toHaveBeenCalled();
    expect(result).toEqual({ data: [{ id: '1', status: 'Draft' }], totalCount: 1 });
    expect(subject.totalCount()).toBe(1);
    expect(subject.loading()).toBe(false);
  });

  it('should load via getWorkPackagesByProject when in by-project mode', async () => {
    (subject as any).showProjectColumn = () => false;
    (subject as any).projectId = () => 'project-123';

    workPackagesSubject.next([]);
    paginationSubject.next({ totalItems: 0 });
    errorSubject.next(null);

    const loadPromise = subject.workPackagesDataSource.load({ skip: 0, take: 25 } as any);
    loadingSubject.next(true);
    loadingSubject.next(false);

    await loadPromise;

    expect(workPackagesFacadeMock.getWorkPackagesByProject).toHaveBeenCalledWith(
      'project-123',
      expect.any(Object),
      'work-packages.work-package-list'
    );
  });

  it('should reject load when facade emits error and clear in-flight markers', async () => {
    (subject as any).showProjectColumn = () => true;
    (subject as any).projectId = () => null;
    errorSubject.next('boom');

    const loadPromise = subject.workPackagesDataSource.load({ skip: 0, take: 25 } as any);
    loadingSubject.next(true);
    loadingSubject.next(false);

    await expect(loadPromise).rejects.toThrow('boom');
    expect((subject as any).inFlightRequestKey).toBeNull();
    expect((subject as any).inFlightPromise).toBeNull();
    expect(subject.loading()).toBe(false);
  });

  it('should dedupe concurrent in-flight load requests with same key', async () => {
    (subject as any).showProjectColumn = () => true;
    (subject as any).projectId = () => null;

    const firstPromise = subject.workPackagesDataSource.load({ skip: 0, take: 25 } as any);
    const secondPromise = subject.workPackagesDataSource.load({ skip: 0, take: 25 } as any);

    expect(workPackagesFacadeMock.getAllWorkPackages).toHaveBeenCalledTimes(1);

    errorSubject.next(null);
    paginationSubject.next({ totalItems: 0 });
    loadingSubject.next(true);
    loadingSubject.next(false);

    await firstPromise;
    await secondPromise;
  });

  it('buildSearchRequest should include search criteria when searchCriteria input is set', () => {
    const criteria = { keyword: { value: 'pipe', fields: ['name'] } };
    (subject as any).searchCriteria = () => criteria;

    const request = (subject as any).buildSearchRequest({ skip: 0, take: 25 });

    expect(request.search).toEqual(criteria);
    expect(request.pagination).toEqual({ pageIndex: 0, pageSize: 25 });
  });

  it('buildSearchRequest should omit search when searchCriteria is undefined', () => {
    (subject as any).searchCriteria = () => undefined;

    const request = (subject as any).buildSearchRequest({ skip: 0, take: 25 });

    expect(request.search).toBeUndefined();
    expect(request.pagination).toEqual({ pageIndex: 0, pageSize: 25 });
  });
});
