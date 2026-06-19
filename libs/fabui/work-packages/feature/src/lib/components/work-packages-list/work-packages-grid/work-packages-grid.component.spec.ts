import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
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

  beforeEach(() => {
    jest.resetAllMocks();

    loadingSubject = new BehaviorSubject<boolean>(false);
    workPackagesSubject = new BehaviorSubject<any[]>([]);
    paginationSubject = new BehaviorSubject<{ totalItems?: number }>({ totalItems: 0 });
    errorSubject = new BehaviorSubject<string | null>(null);

    const deleteWorkPackageSuccessSubject = new BehaviorSubject<{ id: string } | null>(null);

    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      loading$: loadingSubject.asObservable(),
      workPackages$: workPackagesSubject.asObservable(),
      pagination$: paginationSubject.asObservable(),
      error$: errorSubject.asObservable(),
      deleteWorkPackageSuccess$: deleteWorkPackageSuccessSubject.asObservable(),
      getAllWorkPackages: jest.fn(),
      getWorkPackagesByProject: jest.fn(),
      deleteWorkPackage: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: WorkPackagesFacade, useValue: workPackagesFacadeMock }],
    });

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
    expect(subject.getStatusLabel({ status: 'Draft' } as any)).toBe('Draft');
    expect(subject.getStatusLabel({ status: 'Unknown' } as any)).toBe('Unknown');
    expect(subject.getStatusLabel({ status: null } as any)).toBe('Unknown');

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

  it('onDeleteClick should set pendingDeleteWorkPackage and open confirm dialog', () => {
    const wp = { id: 'wp-del', name: 'WP-1' } as any;
    subject.onDeleteClick(wp);
    expect(subject.pendingDeleteWorkPackage()).toBe(wp);
    expect(subject.deleteConfirmOpen()).toBe(true);
  });

  it('onDeleteClick should return early when workPackage has no id', () => {
    const wp = { id: undefined, name: 'No ID' } as any;
    subject.onDeleteClick(wp);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
    expect(subject.deleteConfirmOpen()).toBe(false);
  });

  it('onDeleteCancel should close dialog and clear pendingDeleteWorkPackage', () => {
    const wp = { id: 'wp-del', name: 'WP-1' } as any;
    subject.onDeleteClick(wp);
    subject.onDeleteCancel();
    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('onDeleteConfirm should call deleteWorkPackage, emit deleteClick, and clear pending', () => {
    const wp = { id: 'wp-del', name: 'WP-1' } as any;
    const deleteClickSpy = jest.spyOn(subject.deleteClick, 'emit');
    subject.pendingDeleteWorkPackage.set(wp);
    subject.onDeleteConfirm();
    expect(workPackagesFacadeMock.deleteWorkPackage).toHaveBeenCalledWith(
      'wp-del',
      'work-packages.work-package-delete'
    );
    expect(deleteClickSpy).toHaveBeenCalledWith(wp);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
    expect(subject.deleteConfirmOpen()).toBe(false);
  });

  it('onDeleteConfirm should clear pending and return when pending workPackage has no id', () => {
    const wp = { id: undefined, name: 'No ID' } as any;
    subject.pendingDeleteWorkPackage.set(wp);
    subject.onDeleteConfirm();
    expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('getPendingDeletePackageDisplayId should return name when available', () => {
    subject.pendingDeleteWorkPackage.set({ id: 'wp-1', name: 'WP-001' } as any);
    expect(subject.getPendingDeletePackageDisplayId()).toBe('WP-001');
  });

  it('getPendingDeletePackageDisplayId should fallback to id when name is null', () => {
    subject.pendingDeleteWorkPackage.set({ id: 'wp-1', name: null } as any);
    expect(subject.getPendingDeletePackageDisplayId()).toBe('wp-1');
  });

  it('getPendingDeletePackageDisplayId should return empty string when no pending workPackage', () => {
    expect(subject.getPendingDeletePackageDisplayId()).toBe('');
  });

  it('getStatusBackgroundColor should return config color for a known status', () => {
    const color = subject.getStatusBackgroundColor({ status: 'draft' } as any);
    expect(color).toContain('var(--fab-color-text-secondary');
  });

  it('getStatusBackgroundColor should return fallback color for unknown status', () => {
    const color = subject.getStatusBackgroundColor({ status: null } as any);
    expect(color).toContain('var(--fab-color-text-secondary');
  });

  it('getStatusTextColor should return config textColor for a known status', () => {
    const textColor = subject.getStatusTextColor({ status: 'ready' } as any);
    expect(textColor).toBe('#ffffff');
  });

  it('getStatusTextColor should return fallback color for unknown status', () => {
    const textColor = subject.getStatusTextColor({ status: null } as any);
    expect(textColor).toContain('var(--fab-color-text-secondary');
  });

  it('truncateText should return emptyValue for null input', () => {
    expect(subject.truncateText(null)).toBe('\u2014');
  });

  it('truncateText should return emptyValue for empty string input', () => {
    expect(subject.truncateText('')).toBe('\u2014');
  });

  it('truncateText should return value unchanged when within maxLength', () => {
    expect(subject.truncateText('short', 20)).toBe('short');
  });

  it('truncateText should truncate with ellipsis when value exceeds maxLength', () => {
    expect(subject.truncateText('this is a long text', 10)).toBe('this is a ...');
  });
});
