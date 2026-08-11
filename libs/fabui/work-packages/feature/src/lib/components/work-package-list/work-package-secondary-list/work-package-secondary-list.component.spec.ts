import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Subject } from 'rxjs';
import { WorkPackageSecondaryListComponent } from './work-package-secondary-list.component';

describe('WorkPackageSecondaryListComponent', () => {
  let subject: WorkPackageSecondaryListComponent;
  let workPackagesFacadeMock: WorkPackagesFacade;
  let loadingSubject: BehaviorSubject<boolean>;
  let workPackagesSubject: BehaviorSubject<any[]>;
  let paginationSubject: BehaviorSubject<{ totalItems?: number }>;
  let errorSubject: BehaviorSubject<string | null>;
  let deleteSuccessSubject: Subject<{ id: string }>;
  let createSuccessSubject: Subject<{ workPackage: any }>;
  let updateSuccessSubject: Subject<{ workPackage: any }>;
  let translocoServiceMock: Pick<TranslocoService, 'translate'>;

  beforeEach(() => {
    jest.resetAllMocks();

    loadingSubject = new BehaviorSubject<boolean>(false);
    workPackagesSubject = new BehaviorSubject<any[]>([]);
    paginationSubject = new BehaviorSubject<{ totalItems?: number }>({ totalItems: 0 });
    errorSubject = new BehaviorSubject<string | null>(null);
    deleteSuccessSubject = new Subject<{ id: string }>();
    createSuccessSubject = new Subject<{ workPackage: any }>();
    updateSuccessSubject = new Subject<{ workPackage: any }>();
    translocoServiceMock = {
      translate: jest.fn((key: any) => key) as unknown as TranslocoService['translate'],
    };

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
        { provide: TranslocoService, useValue: translocoServiceMock },
      ],
    });

    subject = TestBed.runInInjectionContext(() => new WorkPackageSecondaryListComponent());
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

  it('should emit deleteClick when work package has a valid id', () => {
    const emitSpy = jest.spyOn(subject.deleteClick, 'emit');
    subject.onDeleteClick({ id: 'wp-1', name: 'WP-001' } as any);
    expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({ id: 'wp-1', name: 'WP-001' }));
  });

  it('should not emit deleteClick when work package has no id', () => {
    const emitSpy = jest.spyOn(subject.deleteClick, 'emit');
    subject.onDeleteClick({ name: 'WP-001' } as any);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should not emit deleteClick when work package id is null', () => {
    const emitSpy = jest.spyOn(subject.deleteClick, 'emit');
    subject.onDeleteClick({ name: 'WP-001', id: null } as any);
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should set selectedItem and emit selectedWorkPackageChange when exactly one item is selected', () => {
    const emitSpy = jest.spyOn(subject.selectedWorkPackageChange, 'emit');
    const workPackage = { id: 'wp-1', name: 'WP-001' } as any;

    subject.onSelectionChanged({ addedItems: [workPackage] });

    expect(subject.selectedItem()).toEqual(workPackage);
    expect(emitSpy).toHaveBeenCalledWith(workPackage);
  });

  it('should clear selectedItem and emit null when selection is not exactly one item', () => {
    const emitSpy = jest.spyOn(subject.selectedWorkPackageChange, 'emit');

    subject.onSelectionChanged({ addedItems: [] });

    expect(subject.selectedItem()).toBeNull();
    expect(emitSpy).toHaveBeenCalledWith(null);
  });

  it('should clear selectedItem and emit null when addedItems is missing', () => {
    const emitSpy = jest.spyOn(subject.selectedWorkPackageChange, 'emit');

    subject.onSelectionChanged({});

    expect(subject.selectedItem()).toBeNull();
    expect(emitSpy).toHaveBeenCalledWith(null);
  });

  it('should clear retry state and reload list when present', () => {
    const reload = jest.fn();
    (subject as any).list = { instance: { reload } };
    (subject as any).inFlightRequestKey = 'abc';
    (subject as any).inFlightPromise = Promise.resolve({ data: [], totalCount: 0 });
    subject.error.set('fail');

    subject.onRetryClick();

    expect(subject.error()).toBeNull();
    expect((subject as any).inFlightRequestKey).toBeNull();
    expect((subject as any).inFlightPromise).toBeNull();
    expect(reload).toHaveBeenCalled();
  });

  it('should handle status and value helper fallbacks', () => {
    expect(subject.getStatusLabel('Draft')).toBe('Draft');
    expect(subject.getStatusLabel('Unknown')).toBe('Unknown');
    expect(subject.getStatusLabel(null)).toBe('');
    expect(subject.getStatusColor('Ready')).toBe('primary');
    expect(subject.getStatusColor('Draft')).toBe('tertiary');
    expect(subject.getStatusColor('in-progress')).toBe('warning');
    expect(subject.getStatusColor('complete')).toBe('success');
    expect(subject.getStatusColor(null)).toBe('');
    expect(subject.getStatusColor('')).toBe('');

    expect(subject.getProjectName(undefined as any)).toBe('\u2014');
    expect(subject.getProjectColor(undefined as any)).toBe('transparent');
    expect(subject.getPackageId(undefined as any)).toBe('\u2014');
    expect(subject.getWorkshopSlug(undefined as any)).toBe('\u2014');
    expect(subject.getWorkAreaSlug(undefined as any)).toBe('\u2014');
    expect(subject.getMaterialTypes(undefined as any)).toBe('\u2014');
    expect(subject.getQuantity({ assemblies: [], looseParts: [] } as any)).toBe('\u2014');
    expect(subject.getQuantity({ assemblies: [{}], looseParts: [] } as any)).toBe(1);
    expect(subject.getQuantity({ assemblies: [], looseParts: [{}] } as any)).toBe(1);
    expect(subject.getQuantity(undefined as any)).toBe('\u2014');
    expect(subject.getProgressPercent(undefined as any)).toBe(0);
  });

  it('should populate statusMetaMap from mappedPickLists and use it for color/label lookups', () => {
    (subject as any).mappedPickLists = () => ({
      workpackagestatus: [
        { value: '', label: 'ignored' },
        { value: 'Custom', label: 'Custom Label' },
        { value: 'other', label: undefined },
      ],
    });

    expect(subject.getStatusColor('Custom')).toBe('');
    expect(subject.getStatusLabel('Custom')).toBe('Custom Label');
    expect(subject.getStatusLabel('other')).toBe('other');
  });

  it('should return the transloco translation when one is available for the status', () => {
    (translocoServiceMock.translate as jest.Mock).mockImplementation((key: any) =>
      key === 'workPackages.status.ready' ? 'Ready to Fab' : key
    );

    expect(subject.getStatusLabel('Ready')).toBe('Ready to Fab');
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
    expect((subject as any).getSort({ sort: [{ selector: 'status', desc: false }] })).toEqual([
      { field: 'status', order: 'asc' },
    ]);
    expect((subject as any).getSort({ sort: [{ selector: 'status', desc: true }] })).toEqual([
      { field: 'status', order: 'desc' },
    ]);
    expect((subject as any).getSort({ sort: [{ selector: 'dueDate', desc: false }] })).toEqual([
      { field: 'duedate', order: 'asc' },
    ]);
    expect((subject as any).getSort({ sort: [{ selector: 'bad.field.path' }] })).toEqual([
      { field: 'duedate', order: 'asc' },
    ]);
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

  it('searchCriteria effect should reload on its mandatory initial run', () => {
    const reloadFn = jest.fn();
    (subject as any).list = { instance: { reload: reloadFn } };

    TestBed.flushEffects();

    expect(reloadFn).toHaveBeenCalledTimes(1);
  });

  it('searchCriteria effect should reset in-flight state and reload list when present', () => {
    const reloadFn = jest.fn();
    (subject as any).list = { instance: { reload: reloadFn } };

    const searchCriteriaSignal = signal<any>(undefined);
    (subject as any).searchCriteria = searchCriteriaSignal;

    // Consume the effect's mandatory first run before asserting on a real change.
    TestBed.flushEffects();

    (subject as any).inFlightRequestKey = 'abc';
    (subject as any).inFlightPromise = Promise.resolve({ data: [], totalCount: 0 });

    // Changing the tracked signal's value triggers the effect to rerun
    searchCriteriaSignal.set({ keyword: { value: 'test' } });
    TestBed.flushEffects();

    expect((subject as any).inFlightRequestKey).toBeNull();
    expect((subject as any).inFlightPromise).toBeNull();
    expect(reloadFn).toHaveBeenCalled();
  });

  it('searchCriteria effect should not throw when list is absent', () => {
    (subject as any).list = undefined;
    expect(() => TestBed.flushEffects()).not.toThrow();
  });

  it('searchCriteria effect should not throw when list instance is null', () => {
    (subject as any).list = { instance: null };
    expect(() => TestBed.flushEffects()).not.toThrow();
  });

  it('should reload list on delete, create and update success', () => {
    const reloadFn = jest.fn();
    (subject as any).list = { instance: { reload: reloadFn } };

    deleteSuccessSubject.next({ id: 'wp-1' });
    createSuccessSubject.next({ workPackage: { id: 'wp-2' } });
    updateSuccessSubject.next({ workPackage: { id: 'wp-3' } });

    expect(reloadFn).toHaveBeenCalledTimes(3);
  });

  it('should load via getAllWorkPackages and resolve with pagination data', async () => {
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

  it('should load and default pagination/workPackages when facade emits nullish values', async () => {
    (subject as any).projectId = () => null;

    workPackagesSubject.next(undefined as any);
    paginationSubject.next(undefined as any);
    errorSubject.next(null);

    const loadPromise = subject.workPackagesDataSource.load({ skip: 0, take: 25 } as any);
    loadingSubject.next(true);
    loadingSubject.next(false);

    const result = await loadPromise;

    expect(result).toEqual({ data: [], totalCount: 0 });
    expect(subject.totalCount()).toBe(0);
  });

  it('buildRequestKey should default to null when projectId is null', () => {
    const key = (subject as any).buildRequestKey({ pagination: { pageIndex: 0, pageSize: 25 } }, null);

    expect(key).toBe(
      JSON.stringify({
        request: { pagination: { pageIndex: 0, pageSize: 25 } },
        projectId: null,
      })
    );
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

  it('buildSearchRequest should scope results to the project when projectId is set and no other criteria exists', () => {
    (subject as any).searchCriteria = () => undefined;
    (subject as any).projectId = () => 'project-123';

    const request = (subject as any).buildSearchRequest({ skip: 0, take: 25 });

    expect(request.search).toEqual({
      filters: {
        group: 'AND',
        conditions: [{ field: 'project.id', operator: 'eq', values: ['project-123'] }],
      },
    });
  });

  it('buildSearchRequest should AND-merge existing filters with the project filter when projectId is set', () => {
    const criteria = {
      keyword: { value: 'pipe', fields: ['name'] },
      filters: { group: 'OR', conditions: [{ field: 'status', operator: 'eq', values: ['ready'] }] },
    };
    (subject as any).searchCriteria = () => criteria;
    (subject as any).projectId = () => 'project-123';

    const request = (subject as any).buildSearchRequest({ skip: 0, take: 25 });

    expect(request.search).toEqual({
      keyword: criteria.keyword,
      filters: {
        group: 'AND',
        conditions: [
          { field: 'project.id', operator: 'eq', values: ['project-123'] },
          { group: 'OR', conditions: [{ field: 'status', operator: 'eq', values: ['ready'] }] },
        ],
      },
    });
  });
});
