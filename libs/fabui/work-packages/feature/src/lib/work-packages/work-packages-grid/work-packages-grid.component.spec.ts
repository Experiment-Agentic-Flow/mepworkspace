import { TestBed } from '@angular/core/testing';
import { ChangeDetectorRef, ElementRef, NgZone } from '@angular/core';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { BehaviorSubject, Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { WorkPackagesGridComponent } from './work-packages-grid.component';

describe('WorkPackagesGridComponent', () => {
  let subject: WorkPackagesGridComponent;
  let workPackagesFacadeMock: WorkPackagesFacade;
  let loadingSubject: BehaviorSubject<boolean>;
  let workPackagesSubject: BehaviorSubject<any[]>;
  let paginationSubject: BehaviorSubject<{ totalItems?: number }>;
  let errorSubject: BehaviorSubject<string | null>;
  let deleteSuccessSubject: Subject<{ id: string }>;

  beforeEach(() => {
    jest.resetAllMocks();

    loadingSubject = new BehaviorSubject<boolean>(false);
    workPackagesSubject = new BehaviorSubject<any[]>([]);
    paginationSubject = new BehaviorSubject<{ totalItems?: number }>({ totalItems: 0 });
    errorSubject = new BehaviorSubject<string | null>(null);
    deleteSuccessSubject = new Subject<{ id: string }>();

    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      loading$: loadingSubject.asObservable(),
      workPackages$: workPackagesSubject.asObservable(),
      pagination$: paginationSubject.asObservable(),
      error$: errorSubject.asObservable(),
      deleteWorkPackageSuccess$: deleteSuccessSubject.asObservable(),
      getAllWorkPackages: jest.fn(),
      getWorkPackagesByProject: jest.fn(),
      deleteWorkPackage: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: WorkPackagesFacade, useValue: workPackagesFacadeMock },
        { provide: ElementRef, useValue: new ElementRef(document.createElement('div')) },
        { provide: NgZone, useValue: new NgZone({ enableLongStackTrace: false }) },
        { provide: ChangeDetectorRef, useValue: MockService(ChangeDetectorRef) },
      ],
    });

      const changeDetectorRefMock = TestBed.inject(ChangeDetectorRef);
      (changeDetectorRefMock as any).markForCheck = jest.fn();

    subject = TestBed.runInInjectionContext(() => new WorkPackagesGridComponent());
  });

  it('should include project context in request dedupe key when mode changes', () => {
    // Arrange
    const request = {
      pagination: { pageIndex: 0, pageSize: 25 },
      sort: [{ field: 'duedate', order: 'asc' }],
    };

    // Act
    const mainKey = (subject as any).buildRequestKey(request, true, null);
    const byProjectAKey = (subject as any).buildRequestKey(request, false, 'project-a');
    const byProjectBKey = (subject as any).buildRequestKey(request, false, 'project-b');

    // Assert
    expect(mainKey).not.toBe(byProjectAKey);
    expect(byProjectAKey).not.toBe(byProjectBKey);
  });

  it('should fallback to default sort when selector is invalid', () => {
    // Arrange
    const loadOptions = { sort: [{ selector: 'invalid.selector', desc: true }] };

    // Act
    const sort = (subject as any).getSort(loadOptions);

    // Assert
    expect(sort).toEqual([{ field: 'duedate', order: 'asc' }]);
  });

  it('should normalize dueDate selector to backend duedate field', () => {
    // Arrange
    const loadOptions = { sort: [{ selector: 'dueDate', desc: false }] };

    // Act
    const sort = (subject as any).getSort(loadOptions);

    // Assert
    expect(sort).toEqual([{ field: 'duedate', order: 'asc' }]);
  });

  it('should compute storage key for main and by-project modes', () => {
    (subject as any).showProjectColumn = () => true;
    (subject as any).projectId = () => 'p1';
    expect(subject.storageKey()).toBe('fabui-wp-main-grid');

    (subject as any).projectId = () => null;
    expect(subject.storageKey()).toBe('fabui-wp-main-grid');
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

  it('should refresh grid after delete success', () => {
    const refresh = jest.fn();
    (subject as any).dataGrid = { instance: { refresh } };
    (subject as any).inFlightRequestKey = 'abc';
    (subject as any).inFlightPromise = Promise.resolve({ data: [], totalCount: 0 });

    deleteSuccessSubject.next({ id: 'wp-1' });

    expect((subject as any).inFlightRequestKey).toBeNull();
    expect((subject as any).inFlightPromise).toBeNull();
    expect(refresh).toHaveBeenCalled();
  });

  it('should handle status and value helper fallbacks', () => {
    expect(subject.getStatusLabel({ status: 'Draft' } as any)).toBe('Draft');
    expect(subject.getStatusLabel({ status: 'Unknown' } as any)).toBe('Unknown');
    expect(subject.getStatusLabel({ status: null } as any)).toBe('Unknown');
    expect(subject.getStatusBackgroundColor({ status: 'Ready' } as any)).toBe('var(--fab-color-status-info-alt, #0891b2)');
    expect(subject.getStatusTextColor({ status: 'Ready' } as any)).toBe('#ffffff');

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

  it('should truncate text longer than max length', () => {
    expect(subject.truncateText('Hello World', 5)).toBe('Hello...');
    expect(subject.truncateText('Hi', 5)).toBe('Hi');
    expect(subject.truncateText('', 5)).toBe('\u2014');
    expect(subject.truncateText(null, 5)).toBe('\u2014');
  });

  it('should normalize sort and paging helpers across branches', () => {
    expect((subject as any).getPageSize({})).toBe(25);
    expect((subject as any).getPageSize({ take: 10000 })).toBe(5000);
    expect((subject as any).getPageSize({ take: 0 })).toBe(1);
    expect((subject as any).getPageIndex({}, 25)).toBe(0);
    expect((subject as any).getPageIndex({ skip: 50 }, 25)).toBe(2);

    expect((subject as any).getSort({})).toEqual([{ field: 'duedate', order: 'asc' }]);
    expect((subject as any).getSort({ sort: ['name'] })).toEqual([{ field: 'name', order: 'asc' }]);
    expect((subject as any).getSort({ sort: ['nope'] })).toEqual([{ field: 'duedate', order: 'asc' }]);
    expect((subject as any).getSort({ sort: [null] })).toBeUndefined();
    expect((subject as any).getSort({ sort: [{ selector: null }] })).toBeUndefined();
    expect((subject as any).getSort({ sort: [{ selector: 'status', desc: true }] })).toEqual([
      { field: 'status', order: 'desc' },
    ]);

    expect((subject as any).normalizeSortField('dueDate')).toBe('duedate');
    expect((subject as any).normalizeSortField(' bad.field ')).toBeNull();
  });

  it('should handle additional sort field mappings', () => {
    expect((subject as any).normalizeSortField('name')).toBe('name');
    expect((subject as any).normalizeSortField('project.name')).toBe('project.name');
    expect((subject as any).normalizeSortField('status')).toBe('status');
    expect((subject as any).normalizeSortField('workshop.name')).toBe('workshop.name');
    expect((subject as any).normalizeSortField('vdcDueDate')).toBe('vdcduedate');
    expect((subject as any).normalizeSortField('fabricationStartDate')).toBe('fabricationstartdate');
    expect((subject as any).normalizeSortField('  dueDate  ')).toBe('duedate');
    expect((subject as any).normalizeSortField('invalid.path')).toBeNull();
  });

  it('should handle sort with string selector arrays', () => {
    expect((subject as any).getSort({ sort: ['name'] })).toEqual([{ field: 'name', order: 'asc' }]);
    expect((subject as any).getSort({ sort: ['invalid'] })).toEqual([{ field: 'duedate', order: 'asc' }]);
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

  it('should handle onRowPrepared for data rows with mouse events', () => {
    const rowElement = document.createElement('div');
    const workPackage = { id: 'wp-1', name: 'WP-001' } as any;

    const event = {
      rowType: 'data',
      data: workPackage,
      rowElement,
    };

    jest.useFakeTimers();
    subject.onRowPrepared(event);

    // Trigger mouseenter
    rowElement.onmouseenter?.(new MouseEvent('mouseenter'));
    expect(subject.hoveredRow()).toEqual(workPackage);

    // Trigger mouseleave
    rowElement.onmouseleave?.(new MouseEvent('mouseleave'));
    jest.advanceTimersByTime(90);
    expect(subject.hoveredRow()).toBeNull();

    jest.useRealTimers();
  });

  it('should skip onRowPrepared for non-data rows', () => {
    const rowElement = document.createElement('div');

    subject.onRowPrepared({
      rowType: 'header',
      data: undefined,
      rowElement,
    });

      expect(rowElement.onmouseenter).toBeFalsy();
  });

  it('should skip onRowPrepared when event data is missing', () => {
    const rowElement = document.createElement('div');

    subject.onRowPrepared({
      rowType: 'data',
      data: undefined,
      rowElement,
    });

      expect(rowElement.onmouseenter).toBeFalsy();
  });

  it('should skip onRowPrepared when rowElement is missing', () => {
    const workPackage = { id: 'wp-1', name: 'WP-001' } as any;

    subject.onRowPrepared({
      rowType: 'data',
      data: workPackage,
      rowElement: undefined,
    });

    expect(subject.hoveredRow()).toBeNull();
  });

  it('should keep floating actions visible when hovered', () => {
    const rowElement = document.createElement('div');
    const workPackage = { id: 'wp-1', name: 'WP-001' } as any;

    jest.useFakeTimers();
    subject.onRowPrepared({ rowType: 'data', data: workPackage, rowElement });

    // Mouseenter on row
    rowElement.onmouseenter?.(new MouseEvent('mouseenter'));
    expect(subject.hoveredRow()).toEqual(workPackage);

    // Mouseleave row
    rowElement.onmouseleave?.(new MouseEvent('mouseleave'));

    // Before timer fires, enter floating actions
    subject.onFloatingActionsEnter();
    jest.advanceTimersByTime(90);
    expect(subject.hoveredRow()).toEqual(workPackage);

    // Leave floating actions
    subject.onFloatingActionsLeave();
    jest.advanceTimersByTime(90);
    expect(subject.hoveredRow()).toBeNull();

    jest.useRealTimers();
  });

  it('should clear hide timer when entering floating actions', () => {
    jest.useFakeTimers();
    const clearSpy = jest.spyOn(global, 'clearTimeout');

    const rowElement = document.createElement('div');
    const workPackage = { id: 'wp-1', name: 'WP-001' } as any;

    subject.onRowPrepared({ rowType: 'data', data: workPackage, rowElement });
    rowElement.onmouseleave?.(new MouseEvent('mouseleave'));

    const timerIdBeforeEnter = (subject as any).hideFloatingTimer;
    subject.onFloatingActionsEnter();

    expect(clearSpy).toHaveBeenCalledWith(timerIdBeforeEnter);

    jest.useRealTimers();
  });
});
