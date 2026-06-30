import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { EMPTY, BehaviorSubject } from 'rxjs';
import { MockService } from 'ng-mocks';

import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { PickList } from '@hcworkspace/fabui/shared/picklist/models';

import { WorkPackagesTabComponent } from './work-packages-tab.component';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const makeWorkPackage = (overrides: Partial<IWorkPackage> = {}): IWorkPackage => ({
  id: 'wp-1',
  prefix: 'WP',
  number: 1,
  version: 1,
  name: 'WP-1',
  project: { id: 'proj-1', name: 'Project 1', color: '#fff' },
  description: null,
  status: 'draft',
  workshop: null,
  dueDate: null,
  vdcDueDate: null,
  fabricationStartDate: null,
  tags: [],
  assemblies: null,
  looseParts: null,
  createInfo: null,
  updateInfo: null,
  ...overrides,
});

// ─── Suite ───────────────────────────────────────────────────────────────────

describe('WorkPackagesTabComponent', () => {
  let workPackagesFacadeMock: WorkPackagesFacade;
  let pickListFacadeMock: PickListFacade;
  let fixture: ComponentFixture<WorkPackagesTabComponent>;

  const createComponent = () => {
    fixture = TestBed.createComponent(WorkPackagesTabComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      deleteWorkPackage: jest.fn(),
    });

    pickListFacadeMock = MockService(PickListFacade, {
      picklist$: EMPTY,
      getPickList: jest.fn(),
    });

    await TestBed.configureTestingModule({
      providers: [
        provideZoneChangeDetection(),
        { provide: WorkPackagesFacade, useValue: workPackagesFacadeMock },
        { provide: PickListFacade, useValue: pickListFacadeMock },
      ],
    })
      .overrideComponent(WorkPackagesTabComponent, {
        set: { template: '', imports: [] },
      })
      .compileComponents();
  });

  // ─── Initialization ─────────────────────────────────────────────────────────

  describe('initialization', () => {
    it('should create', () => {
      const component = createComponent();
      expect(component).toBeTruthy();
    });

    it('should call getPickList with workpackageStatus on init', () => {
      createComponent();
      expect(pickListFacadeMock.getPickList).toHaveBeenCalledWith(['workpackageStatus']);
    });
  });

  // ─── showProjectColumn ──────────────────────────────────────────────────────

  describe('showProjectColumn', () => {
    it('should return true when projectId is null', () => {
      const component = createComponent();
      fixture.componentRef.setInput('projectId', null);
      fixture.detectChanges();
      expect(component.showProjectColumn()).toBe(true);
    });

    it('should return false when projectId is set', () => {
      const component = createComponent();
      fixture.componentRef.setInput('projectId', 'proj-123');
      fixture.detectChanges();
      expect(component.showProjectColumn()).toBe(false);
    });
  });

  // ─── mappedPickLists ────────────────────────────────────────────────────────

  describe('mappedPickLists', () => {
    it('should return empty map when picklists are empty', () => {
      const component = createComponent();
      expect(component.mappedPickLists()).toEqual({});
    });

    it('should map picklists by lowercase name', () => {
      // Arrange
      const picklistSubject = new BehaviorSubject<PickList[]>([
        { name: 'WorkpackageStatus', items: [{ value: 'draft', label: 'Draft' }] },
      ]);
      Object.assign(pickListFacadeMock, { picklist$: picklistSubject.asObservable() });
      const component = createComponent();

      // Assert
      expect(component.mappedPickLists()).toEqual({
        workpackagestatus: [{ value: 'draft', label: 'Draft' }],
      });
    });

    it('should default items to empty array when picklist items is null', () => {
      // Arrange
      const picklistSubject = new BehaviorSubject<PickList[]>([
        { name: 'WorkpackageStatus', items: null as any },
      ]);
      Object.assign(pickListFacadeMock, { picklist$: picklistSubject.asObservable() });
      const component = createComponent();

      // Assert
      expect(component.mappedPickLists()).toEqual({ workpackagestatus: [] });
    });

    it('should skip picklists with no name', () => {
      // Arrange
      const picklistSubject = new BehaviorSubject<PickList[]>([
        { name: undefined as any, items: [{ value: 'v1', label: 'Item' }] },
        { name: '', items: [{ value: 'v2', label: 'Item2' }] },
      ]);
      Object.assign(pickListFacadeMock, { picklist$: picklistSubject.asObservable() });
      const component = createComponent();

      // Assert
      expect(component.mappedPickLists()).toEqual({});
    });
  });

  // ─── searchCriteria ─────────────────────────────────────────────────────────

  describe('searchCriteria', () => {
    it('should return undefined when no search term and no filters', () => {
      const component = createComponent();
      expect(component.searchCriteria()).toBeUndefined();
    });

    it('should return keyword criteria when debouncedSearchTerm is set', () => {
      const component = createComponent();
      component.debouncedSearchTerm.set('pipe');
      expect(component.searchCriteria()).toEqual(
        expect.objectContaining({
          keyword: expect.objectContaining({ value: 'pipe' }),
        })
      );
    });

    it('should return undefined when search term is whitespace only', () => {
      const component = createComponent();
      component.debouncedSearchTerm.set('   ');
      expect(component.searchCriteria()).toBeUndefined();
    });

    it('should include filters when filterGroup is set and no keyword', () => {
      const component = createComponent();
      const group = { group: 'status', conditions: [] };
      component.filterGroup.set(group);
      expect(component.searchCriteria()).toEqual({ filters: group });
    });

    it('should merge keyword and filterGroup criteria when both are set', () => {
      const component = createComponent();
      const group = { group: 'status', conditions: [] };
      component.debouncedSearchTerm.set('pipe');
      component.filterGroup.set(group);
      const result = component.searchCriteria();
      expect(result?.filters).toEqual(group);
      expect((result as any)?.keyword?.value).toBe('pipe');
    });

    it('should use default searchFields when searchFields is empty', () => {
      const component = createComponent();
      component.debouncedSearchTerm.set('test');
      (component as any).searchFields.set([]);
      expect(component.searchCriteria()?.keyword?.fields).toEqual(
        expect.arrayContaining(['name', 'description', 'project.name', 'status', 'workshop.name'])
      );
    });
  });

  // ─── debouncedSearchTerm ────────────────────────────────────────────────────

  describe('debouncedSearchTerm', () => {
    it('should debounce searchTerm and update debouncedSearchTerm after 300ms', fakeAsync(() => {
      // Use runInInjectionContext to avoid ApplicationRef recursive-tick conflict with fakeAsync
      const component = TestBed.runInInjectionContext(() => new WorkPackagesTabComponent());
      component.searchTerm.set('duct');
      TestBed.flushEffects();
      tick(299);
      expect(component.debouncedSearchTerm()).toBe('');
      tick(1);
      expect(component.debouncedSearchTerm()).toBe('duct');
    }));

    it('should only emit the last value when searchTerm changes rapidly', fakeAsync(() => {
      const component = TestBed.runInInjectionContext(() => new WorkPackagesTabComponent());
      component.searchTerm.set('d');
      TestBed.flushEffects();
      tick(100);
      component.searchTerm.set('du');
      TestBed.flushEffects();
      tick(100);
      component.searchTerm.set('duc');
      TestBed.flushEffects();
      tick(300);
      expect(component.debouncedSearchTerm()).toBe('duc');
    }));
  });

  // ─── onCreateClick ──────────────────────────────────────────────────────────

  describe('onCreateClick', () => {
    it('should clear selectedWorkPackage', () => {
      const component = createComponent();
      component.onEditClick(makeWorkPackage());
      component.onCreateClick();
      expect(component.selectedWorkPackage()).toBeNull();
    });
  });

  // ─── onEditClick ────────────────────────────────────────────────────────────

  describe('onEditClick', () => {
    it('should set selectedWorkPackage to the given work package', () => {
      const component = createComponent();
      const wp = makeWorkPackage({ id: 'wp-42', name: 'WP-42' });
      component.onEditClick(wp);
      expect(component.selectedWorkPackage()).toEqual(wp);
    });
  });

  // ─── onDeleteClick ──────────────────────────────────────────────────────────

  describe('onDeleteClick', () => {
    it('should set pendingDeleteWorkPackage and open delete confirm modal', () => {
      const component = createComponent();
      const wp = makeWorkPackage();
      component.onDeleteClick(wp);
      expect(component.pendingDeleteWorkPackage()).toEqual(wp);
      expect(component.deleteConfirmOpen()).toBe(true);
    });
  });

  // ─── onDeleteCancel ─────────────────────────────────────────────────────────

  describe('onDeleteCancel', () => {
    it('should close delete confirm modal and clear pending work package', () => {
      const component = createComponent();
      component.onDeleteClick(makeWorkPackage());
      component.onDeleteCancel();
      expect(component.deleteConfirmOpen()).toBe(false);
      expect(component.pendingDeleteWorkPackage()).toBeNull();
    });
  });

  // ─── onDeleteConfirm ────────────────────────────────────────────────────────

  describe('onDeleteConfirm', () => {
    it('should dispatch deleteWorkPackage and close modal when pending work package has id', () => {
      const component = createComponent();
      const wp = makeWorkPackage({ id: 'wp-99' });
      component.onDeleteClick(wp);
      component.onDeleteConfirm();
      expect(workPackagesFacadeMock.deleteWorkPackage).toHaveBeenCalledWith(
        'wp-99',
        'work-packages.work-package-delete'
      );
      expect(component.deleteConfirmOpen()).toBe(false);
      expect(component.pendingDeleteWorkPackage()).toBeNull();
    });

    it('should not dispatch deleteWorkPackage when pendingDeleteWorkPackage is null', () => {
      const component = createComponent();
      component.onDeleteConfirm();
      expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
    });

    it('should close modal even when pending work package has no id', () => {
      const component = createComponent();
      const wp = makeWorkPackage({ id: '' });
      component.onDeleteClick(wp);
      component.onDeleteConfirm();
      expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
      expect(component.deleteConfirmOpen()).toBe(false);
      expect(component.pendingDeleteWorkPackage()).toBeNull();
    });
  });

  // ─── getPendingDeletePackageDisplayId ───────────────────────────────────────

  describe('getPendingDeletePackageDisplayId', () => {
    it('should return name when name is available', () => {
      const component = createComponent();
      component.onDeleteClick(makeWorkPackage({ name: 'WP-42', id: 'wp-42' }));
      expect(component.getPendingDeletePackageDisplayId()).toBe('WP-42');
    });

    it('should return id when name is null', () => {
      const component = createComponent();
      component.onDeleteClick(makeWorkPackage({ name: null as any, id: 'wp-42' }));
      expect(component.getPendingDeletePackageDisplayId()).toBe('wp-42');
    });

    it('should return empty string when pendingDeleteWorkPackage is null', () => {
      const component = createComponent();
      expect(component.getPendingDeletePackageDisplayId()).toBe('');
    });
  });
});
