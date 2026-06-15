import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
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

  beforeEach(() => {
    jest.resetAllMocks();

    loadingSubject = new BehaviorSubject<boolean>(false);
    workPackagesSubject = new BehaviorSubject<any[]>([]);
    paginationSubject = new BehaviorSubject<{ totalItems?: number }>({ totalItems: 0 });
    errorSubject = new BehaviorSubject<string | null>(null);

    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      loading$: loadingSubject.asObservable(),
      workPackages$: workPackagesSubject.asObservable(),
      pagination$: paginationSubject.asObservable(),
      error$: errorSubject.asObservable(),
      getAllWorkPackages: jest.fn(),
      getWorkPackagesByProject: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: WorkPackagesFacade, useValue: workPackagesFacadeMock }],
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
    expect(subject.getStatusBackgroundColor({ status: 'Ready' } as any)).toBe('var(--fab-color-status-info-alt, #0891b2)');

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
});
