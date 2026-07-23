import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { WorkPackageListPageComponent } from './work-package-list-page.component';

describe('WorkPackageListPageComponent', () => {
  let subject: WorkPackageListPageComponent;
  let pickListFacadeMock: PickListFacade;
  let workPackagesFacadeMock: WorkPackagesFacade;
  let picklistSubject: Subject<any[]>;
  let workPackagesSubject: Subject<IWorkPackage[]>;
  let mockWp: IWorkPackage;

  beforeEach(() => {
    jest.resetAllMocks();
    mockWp = {
      id: 'wp-1',
      prefix: 'WP',
      number: 1,
      version: 1,
      name: 'WP-1',
      project: { id: 'proj-1', name: 'Project 1', color: null },
      description: null,
      status: 'open',
      workshop: null,
      dueDate: null,
      vdcDueDate: null,
      fabricationStartDate: null,
      tags: [],
      assemblies: null,
      looseParts: null,
      createInfo: null,
      updateInfo: null,
    } as unknown as IWorkPackage;
    picklistSubject = new Subject<any[]>();
    workPackagesSubject = new Subject<IWorkPackage[]>();
    pickListFacadeMock = MockService(PickListFacade, {
      picklist$: picklistSubject.asObservable(),
      getPickList: jest.fn(),
    });
    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      deleteWorkPackage: jest.fn(),
      workPackages$: workPackagesSubject.asObservable(),
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PickListFacade, useValue: pickListFacadeMock },
        { provide: WorkPackagesFacade, useValue: workPackagesFacadeMock },
      ],
    });
    subject = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should toggle panel open state', () => {
    expect(subject.isPanelOpen()).toBe(false);
    subject.togglePanel();
    expect(subject.isPanelOpen()).toBe(true);
    subject.togglePanel();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should open panel', () => {
    subject.openPanel();
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should close panel', () => {
    subject.openPanel();
    subject.closePanel();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should select filter tool and open panel', () => {
    subject.onToolbarToolSelected({ id: 'filter' });
    expect(subject.activeTool()).toBe('filter');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should select settings tool and open panel', () => {
    subject.onToolbarToolSelected({ id: 'settings' });
    expect(subject.activeTool()).toBe('settings');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should select add tool and open panel', () => {
    subject.onToolbarToolSelected({ id: 'add' });
    expect(subject.activeTool()).toBe('add');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should clear active tool and close panel on null selection', () => {
    subject.openPanel();
    subject.onToolbarToolSelected(null);
    expect(subject.activeTool()).toBeNull();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should show confirmation and stash pendingAction when switching to filter with dirty editor', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onToolbarToolSelected({ id: 'filter' });
    expect(subject.cancelEditConfirmOpen()).toBe(true);
    expect(subject.pendingAction()).not.toBeNull();
    expect(subject.activeTool()).toBe('edit');
  });

  it('should switch to filter after confirming tool switch', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onToolbarToolSelected({ id: 'filter' });
    subject.onCancelEditConfirmed();
    expect(subject.activeTool()).toBe('filter');
    expect(subject.isPanelOpen()).toBe(true);
    expect(subject.editorIsDirty()).toBe(false);
    expect(subject.pendingAction()).toBeNull();
  });

  it('should show confirmation and stash pendingAction when switching to settings with dirty editor', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onToolbarToolSelected({ id: 'settings' });
    expect(subject.cancelEditConfirmOpen()).toBe(true);
    expect(subject.pendingAction()).not.toBeNull();
    expect(subject.activeTool()).toBe('edit');
  });

  it('should show confirmation and stash pendingAction when closing panel (null) with dirty editor', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onToolbarToolSelected(null);
    expect(subject.cancelEditConfirmOpen()).toBe(true);
    expect(subject.pendingAction()).not.toBeNull();
    expect(subject.activeTool()).toBe('edit');
  });

  it('should close panel after confirming null tool selection with dirty editor', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onToolbarToolSelected(null);
    subject.onCancelEditConfirmed();
    expect(subject.activeTool()).toBeNull();
    expect(subject.isPanelOpen()).toBe(false);
    expect(subject.editorIsDirty()).toBe(false);
    expect(subject.pendingAction()).toBeNull();
  });

  it('should clear pendingAction and keep current tool on onCancelEditDismiss after tool gate', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onToolbarToolSelected({ id: 'filter' });
    subject.onCancelEditDismiss();
    expect(subject.cancelEditConfirmOpen()).toBe(false);
    expect(subject.pendingAction()).toBeNull();
    expect(subject.activeTool()).toBe('edit');
  });

  it('should NOT gate tool switch to edit when editor is dirty', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onToolbarToolSelected({ id: 'edit' });
    expect(subject.cancelEditConfirmOpen()).toBe(false);
  });

  it('should return default toolbar tools', () => {
    expect(subject.toolbarTools()).toEqual(['filter', 'settings', 'add']);
  });

  it('should start with default signal values', () => {
    expect(subject.viewMode()).toBe('table');
    expect(subject.searchTerm()).toBe('');
    expect(subject.debouncedSearchTerm()).toBe('');
    expect(subject.sortField()).toBe('name');
    expect(subject.sortOrder()).toBe('asc');
  });

  it('searchCriteria should be undefined when search term is empty', () => {
    subject.searchTerm.set('');
    subject.debouncedSearchTerm.set('');
    expect(subject.searchCriteria()).toBeUndefined();
  });

  it('searchCriteria should contain keyword when debouncedSearchTerm is set', () => {
    subject.debouncedSearchTerm.set('pipe');
    const criteria = subject.searchCriteria();
    expect(criteria).toBeDefined();
    expect(criteria?.keyword?.value).toBe('pipe');
    expect(criteria?.keyword?.fields).toEqual(
      expect.arrayContaining(['name', 'description', 'project.name', 'workshop.name'])
    );
  });

  it('searchCriteria should contain filters when filterGroup is set', () => {
    subject.filterGroup.set({
      group: 'AND',
      conditions: [{ field: 'project.id', operator: 'eq', values: ['proj-1'] }],
    });

    const criteria = subject.searchCriteria();

    expect(criteria?.filters).toEqual({
      group: 'AND',
      conditions: [{ field: 'project.id', operator: 'eq', values: ['proj-1'] }],
    });
  });

  it('searchCriteria should merge keyword and filters when both are set', () => {
    subject.debouncedSearchTerm.set('pipe');
    subject.filterGroup.set({
      group: 'AND',
      conditions: [{ field: 'tags', operator: 'eq', values: ['tag-1'] }],
    });

    const criteria = subject.searchCriteria();

    expect(criteria?.keyword?.value).toBe('pipe');
    expect(criteria?.filters).toEqual({
      group: 'AND',
      conditions: [{ field: 'tags', operator: 'eq', values: ['tag-1'] }],
    });
  });

  it('resetControls should restore all signals to defaults', () => {
    subject.viewMode.set('group');
    subject.searchTerm.set('test');
    subject.debouncedSearchTerm.set('test');
    subject.sortField.set('status');
    subject.sortOrder.set('desc');

    subject.resetControls();

    expect(subject.viewMode()).toBe('table');
    expect(subject.searchTerm()).toBe('');
    expect(subject.debouncedSearchTerm()).toBe('');
    expect(subject.sortField()).toBe('name');
    expect(subject.sortOrder()).toBe('asc');
  });

  it('buildSearch should use default fields when searchFields is empty', () => {
    subject.debouncedSearchTerm.set('test');
    (subject as any).searchFields.set([]);
    const criteria = subject.searchCriteria();
    expect(criteria?.keyword?.fields).toEqual(
      expect.arrayContaining(['name', 'description', 'project.name', 'workshop.name'])
    );
  });

  it('isViewMode should return true for valid view modes and false otherwise', () => {
    expect((subject as any).isViewMode('table')).toBe(true);
    expect((subject as any).isViewMode('group')).toBe(true);
    expect((subject as any).isViewMode('invalid')).toBe(false);
    expect((subject as any).isViewMode(null)).toBe(false);
  });

  it('isSortOrder should return true for asc/desc and false otherwise', () => {
    expect((subject as any).isSortOrder('asc')).toBe(true);
    expect((subject as any).isSortOrder('desc')).toBe(true);
    expect((subject as any).isSortOrder('invalid')).toBe(false);
    expect((subject as any).isSortOrder(null)).toBe(false);
  });

  it('parseSearchFields should return defaults for null input', () => {
    const result = (subject as any).parseSearchFields(null);
    expect(result).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'workshop.name']));
  });

  it('parseSearchFields should return defaults for empty string input', () => {
    const result = (subject as any).parseSearchFields('');
    expect(result).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'workshop.name']));
  });

  it('parseSearchFields should parse valid comma-separated fields', () => {
    const result = (subject as any).parseSearchFields('name,description');
    expect(result).toEqual(expect.arrayContaining(['name', 'description']));
  });

  it('parseSearchFields should filter out invalid fields and fall back to defaults', () => {
    const result = (subject as any).parseSearchFields('invalid1,invalid2');
    expect(result).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'workshop.name']));
  });

  it('isDefaultSearchFields should return true when fields match defaults', () => {
    // defaultSearchFields preserves WORKPACKAGE_KEYWORD_SEARCH_FIELDS order
    const defaults = ['description', 'name', 'project.name', 'workshop.name'];
    expect((subject as any).isDefaultSearchFields(defaults)).toBe(true);
  });

  it('isDefaultSearchFields should return false when lengths differ', () => {
    expect((subject as any).isDefaultSearchFields(['name'])).toBe(false);
  });

  it('isDefaultSearchFields should return false when order differs', () => {
    expect((subject as any).isDefaultSearchFields(['name', 'description', 'project.name', 'workshop.name'])).toBe(
      false
    );
  });

  it('arraysEqual should return true for equal arrays', () => {
    expect((subject as any).arraysEqual(['a', 'b'], ['a', 'b'])).toBe(true);
  });

  it('arraysEqual should return false for different lengths', () => {
    expect((subject as any).arraysEqual(['a'], ['a', 'b'])).toBe(false);
  });

  it('arraysEqual should return false for same length but different values', () => {
    expect((subject as any).arraysEqual(['a', 'c'], ['a', 'b'])).toBe(false);
  });

  it('URL effect should pass non-null params when signals have non-default values', () => {
    const navigateSpy = jest.spyOn(subject.router, 'navigate');
    subject.viewMode.set('group');
    subject.debouncedSearchTerm.set('  pipe  ');
    subject.sortField.set('status');
    subject.sortOrder.set('desc');
    TestBed.flushEffects();
    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: expect.objectContaining({
          view: 'group',
          q: '  pipe  ',
          sort: 'status',
          order: 'desc',
        }),
      })
    );
  });

  it('URL effect should include non-default searchFields as comma-separated string', () => {
    const navigateSpy = jest.spyOn(subject.router, 'navigate');
    subject.searchFields.set(['name']);
    subject.debouncedSearchTerm.set('test');
    TestBed.flushEffects();
    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: expect.objectContaining({ fields: 'name', q: 'test' }),
      })
    );
  });

  it('URL effect should skip navigate when syncingFromUrl is true', () => {
    const navigateSpy = jest.spyOn(subject.router, 'navigate');
    (subject as any).syncingFromUrl.set(true);
    subject.viewMode.set('group');
    const callsBefore = navigateSpy.mock.calls.length;
    TestBed.flushEffects();
    expect(navigateSpy.mock.calls.length).toBe(callsBefore);
  });

  it('should clear selectedWorkPackage, reset editorIsDirty and close panel on onEditorSaved', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onEditorSaved();
    expect(subject.selectedWorkPackage()).toBeNull();
    expect(subject.isPanelOpen()).toBe(false);
    expect(subject.activeTool()).toBeNull();
    expect(subject.editorIsDirty()).toBe(false);
  });

  it('should open cancel edit confirm modal on onEditorCancel when editing with dirty changes', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onEditorCancel();
    expect(subject.cancelEditConfirmOpen()).toBe(true);
    expect(subject.selectedWorkPackage()).not.toBeNull();
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should close panel immediately on onEditorCancel when editing without dirty changes', () => {
    subject.onEditClick(mockWp);
    subject.onEditorCancel();
    expect(subject.cancelEditConfirmOpen()).toBe(false);
    expect(subject.selectedWorkPackage()).toBeNull();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should close panel immediately on onEditorCancel when creating without dirty changes', () => {
    subject.onCreateClick();
    subject.onEditorCancel();
    expect(subject.selectedWorkPackage()).toBeNull();
    expect(subject.isPanelOpen()).toBe(false);
  });

  it('should open cancel edit confirm modal on onEditorCancel when creating with dirty changes', () => {
    subject.onCreateClick();
    subject.editorIsDirty.set(true);
    subject.onEditorCancel();
    expect(subject.cancelEditConfirmOpen()).toBe(true);
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should dismiss cancel edit modal without closing panel on onCancelEditDismiss', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onEditorCancel();
    subject.onCancelEditDismiss();
    expect(subject.cancelEditConfirmOpen()).toBe(false);
    expect(subject.selectedWorkPackage()).not.toBeNull();
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('should clear selectedWorkPackage, reset editorIsDirty and close panel on onCancelEditConfirmed', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onEditorCancel();
    subject.onCancelEditConfirmed();
    expect(subject.cancelEditConfirmOpen()).toBe(false);
    expect(subject.selectedWorkPackage()).toBeNull();
    expect(subject.isPanelOpen()).toBe(false);
    expect(subject.editorIsDirty()).toBe(false);
  });

  it('should open delete confirm modal on onDeleteClick', () => {
    subject.onDeleteClick(mockWp);
    expect(subject.deleteConfirmOpen()).toBe(true);
    expect(subject.pendingDeleteWorkPackage()).toEqual(mockWp);
    expect(subject.getPendingDeletePackageDisplayId()).toBe('WP-1');
  });

  it('should close delete confirm modal on onDeleteCancel', () => {
    subject.onDeleteClick(mockWp);
    subject.onDeleteCancel();
    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should call deleteWorkPackage and close modal on onDeleteConfirm', () => {
    subject.onDeleteClick(mockWp);
    subject.onDeleteConfirm();
    expect(workPackagesFacadeMock.deleteWorkPackage).toHaveBeenCalledWith('wp-1', 'work-packages.work-package-delete');
    expect(subject.deleteConfirmOpen()).toBe(false);
    expect(subject.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should not call deleteWorkPackage when pending work package has no id', () => {
    subject.pendingDeleteWorkPackage.set({ name: 'WP-001' } as any);
    subject.deleteConfirmOpen.set(true);
    subject.onDeleteConfirm();
    expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
    expect(subject.deleteConfirmOpen()).toBe(false);
  });

  it('onCreateClick should clear selectedWorkPackage, set active tool to add, and open panel', () => {
    subject.onEditClick(mockWp);
    subject.onCreateClick();
    expect(subject.selectedWorkPackage()).toBeNull();
    expect(subject.activeTool()).toBe('add');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('onCreateClick should show confirmation and stash pendingAction when editor is dirty', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onCreateClick();
    expect(subject.cancelEditConfirmOpen()).toBe(true);
    expect(subject.pendingAction()).not.toBeNull();
    expect(subject.selectedWorkPackage()).toEqual(mockWp);
  });

  it('onCreateClick should switch to create mode after confirmation', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onCreateClick();
    subject.onCancelEditConfirmed();
    expect(subject.selectedWorkPackage()).toBeNull();
    expect(subject.activeTool()).toBe('add');
    expect(subject.isPanelOpen()).toBe(true);
    expect(subject.editorIsDirty()).toBe(false);
    expect(subject.pendingAction()).toBeNull();
  });

  it('onEditClick should switch to the work package immediately when editor is not dirty', () => {
    const anotherWp = { id: 'wp-2', name: 'WP-002' } as any;
    subject.onEditClick(mockWp);
    subject.onEditClick(anotherWp);
    expect(subject.selectedWorkPackage()).toEqual(anotherWp);
    expect(subject.activeTool()).toBe('edit');
    expect(subject.cancelEditConfirmOpen()).toBe(false);
  });

  it('onEditClick should show confirmation and stash pending WP when editor is open and dirty', () => {
    const anotherWp = { id: 'wp-2', name: 'WP-002' } as any;
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onEditClick(anotherWp);
    expect(subject.cancelEditConfirmOpen()).toBe(true);
    expect(subject.pendingEditWorkPackage()).toEqual(anotherWp);
    expect(subject.selectedWorkPackage()).toEqual(mockWp);
  });

  it('onEditClick should NOT show confirmation when activeTool is not an editor mode even if editorIsDirty', () => {
    // Simulate editorIsDirty left true with a non-editor tool active (defensive-effect scenario)
    subject.activeTool.set('filter');
    subject.editorIsDirty.set(true);
    subject.onEditClick(mockWp);
    expect(subject.cancelEditConfirmOpen()).toBe(false);
    expect(subject.selectedWorkPackage()).toEqual(mockWp);
  });

  it('defensive effect should reset editorIsDirty and pending signals when activeTool leaves editor modes', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.pendingEditWorkPackage.set(mockWp);
    subject.pendingAction.set(() => {});
    // Simulate activeTool changing to a non-editor tool
    subject.activeTool.set('filter');
    TestBed.flushEffects();
    expect(subject.editorIsDirty()).toBe(false);
    expect(subject.pendingEditWorkPackage()).toBeNull();
    expect(subject.pendingAction()).toBeNull();
  });

  it('defensive effect should NOT reset editorIsDirty when activeTool stays on edit', () => {
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    TestBed.flushEffects();
    expect(subject.editorIsDirty()).toBe(true);
  });

  it('onCancelEditDismiss should clear pendingEditWorkPackage and keep current WP', () => {
    const anotherWp = { id: 'wp-2', name: 'WP-002' } as any;
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onEditClick(anotherWp);
    subject.onCancelEditDismiss();
    expect(subject.cancelEditConfirmOpen()).toBe(false);
    expect(subject.pendingEditWorkPackage()).toBeNull();
    expect(subject.selectedWorkPackage()).toEqual(mockWp);
  });

  it('onCancelEditConfirmed should switch to pendingEditWorkPackage and keep panel open', () => {
    const anotherWp = { id: 'wp-2', name: 'WP-002' } as any;
    subject.onEditClick(mockWp);
    subject.editorIsDirty.set(true);
    subject.onEditClick(anotherWp);
    subject.onCancelEditConfirmed();
    expect(subject.selectedWorkPackage()).toEqual(anotherWp);
    expect(subject.activeTool()).toBe('edit');
    expect(subject.isPanelOpen()).toBe(true);
    expect(subject.editorIsDirty()).toBe(false);
    expect(subject.pendingEditWorkPackage()).toBeNull();
    expect(subject.cancelEditConfirmOpen()).toBe(false);
  });

  it('onToolbarToolSelected with edit id should set activeTool to edit and open panel', () => {
    subject.onToolbarToolSelected({ id: 'edit' });
    expect(subject.activeTool()).toBe('edit');
    expect(subject.isPanelOpen()).toBe(true);
  });

  it('toolbarTools should return edit tool when activeTool is edit', () => {
    subject.activeTool.set('edit');
    expect(subject.toolbarTools()).toEqual(['filter', 'settings', 'edit']);
  });

  it('mappedPickLists should map picklist items to a record keyed by lowercase name', () => {
    picklistSubject.next([{ name: 'WorkpackageStatus', items: [{ value: 'Draft', label: 'Draft' }] }] as any);
    const mapped = subject.mappedPickLists();
    expect(mapped['workpackagestatus']).toHaveLength(1);
    expect(mapped['workpackagestatus'][0].value).toBe('Draft');
  });

  it('mappedPickLists should skip picklist entries with null or empty name', () => {
    picklistSubject.next([
      { name: null, items: [{ value: 'Draft' }] },
      { name: '', items: [{ value: 'Active' }] },
      { name: 'Status', items: [{ value: 'Ready' }] },
    ] as any);
    const mapped = subject.mappedPickLists();
    expect(Object.keys(mapped)).toEqual(['status']);
  });

  it('mappedPickLists should use empty array when picklist items is null', () => {
    picklistSubject.next([{ name: 'Status', items: null }] as any);
    expect(subject.mappedPickLists()['status']).toEqual([]);
  });

  describe('URL queryParamMap sync', () => {
    let queryParamMapSubject: Subject<any>;
    let pickListFacadeMockInner: PickListFacade;
    let picklistSubjectInner: Subject<any[]>;
    let workPackagesFacadeMockInner: WorkPackagesFacade;
    let workPackagesSubjectInner: Subject<IWorkPackage[]>;
    let routerNavigateSpy: jest.Mock;

    beforeEach(() => {
      jest.resetAllMocks();
      TestBed.resetTestingModule();
      // Use Subject (not BehaviorSubject) so it does NOT emit during construction,
      // keeping syncingFromUrl=false so the URL effect can run in effect tests.
      queryParamMapSubject = new Subject<any>();
      picklistSubjectInner = new Subject<any[]>();
      workPackagesSubjectInner = new Subject<IWorkPackage[]>();
      pickListFacadeMockInner = MockService(PickListFacade, {
        picklist$: picklistSubjectInner.asObservable(),
        getPickList: jest.fn(),
      });
      routerNavigateSpy = jest.fn().mockResolvedValue(true);
      TestBed.configureTestingModule({
        providers: [
          provideRouter([]),
          { provide: ActivatedRoute, useValue: { queryParamMap: queryParamMapSubject.asObservable() } },
          {
            provide: Router,
            useValue: { navigate: routerNavigateSpy, createUrlTree: jest.fn(), serializeUrl: jest.fn() },
          },
          { provide: PickListFacade, useValue: pickListFacadeMockInner },
          {
            provide: WorkPackagesFacade,
            useValue: MockService(WorkPackagesFacade, {
              deleteWorkPackage: jest.fn(),
              workPackages$: workPackagesSubjectInner.asObservable(),
            }),
          },
        ],
      });
    });

    it('should update viewMode signal when URL emits a valid view param', () => {
      const inner = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
      queryParamMapSubject.next(convertToParamMap({ view: 'group' }));
      expect(inner.viewMode()).toBe('group');
    });

    it('should update searchTerm and debouncedSearchTerm when URL emits q param', () => {
      const inner = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
      queryParamMapSubject.next(convertToParamMap({ q: 'pipe' }));
      expect(inner.searchTerm()).toBe('pipe');
      expect(inner.debouncedSearchTerm()).toBe('pipe');
    });

    it('should update searchFields when URL emits non-default fields param', () => {
      const inner = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
      queryParamMapSubject.next(convertToParamMap({ fields: 'name' }));
      expect(inner.searchFields()).toEqual(['name']);
    });

    it('should update sortField when URL emits a valid sort param', () => {
      const inner = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
      queryParamMapSubject.next(convertToParamMap({ sort: 'status' }));
      expect(inner.sortField()).toBe('status');
    });

    it('should update sortOrder when URL emits a valid order param', () => {
      const inner = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
      queryParamMapSubject.next(convertToParamMap({ order: 'desc' }));
      expect(inner.sortOrder()).toBe('desc');
    });

    it('URL effect should pass null fields when searchFields is empty', () => {
      const inner = TestBed.runInInjectionContext(() => new WorkPackageListPageComponent());
      routerNavigateSpy.mockClear();
      inner.searchFields.set([]);
      TestBed.flushEffects();
      expect(routerNavigateSpy).toHaveBeenCalledWith(
        [],
        expect.objectContaining({ queryParams: expect.objectContaining({ fields: null }) })
      );
    });
  });

  describe('activeFilterCount', () => {
    it('should return 0 when filterGroup is undefined', () => {
      subject.filterGroup.set(undefined);
      expect(subject.activeFilterCount()).toBe(0);
    });

    it('should return 0 when filterGroup has no conditions', () => {
      subject.filterGroup.set({ group: 'AND', conditions: [] });
      expect(subject.activeFilterCount()).toBe(0);
    });

    it('should count one for a single status section with a value', () => {
      subject.filterGroup.set({
        group: 'AND',
        conditions: [{ field: 'status', operator: 'eq', values: ['ready'] }],
      });
      expect(subject.activeFilterCount()).toBe(1);
    });

    it('should count one for a date section with dateFrom set', () => {
      subject.filterGroup.set({
        group: 'AND',
        conditions: [{ field: 'dueDate', operator: 'gte', values: ['2024-01-01'] }],
      });
      expect(subject.activeFilterCount()).toBe(1);
    });

    it('should count multiple sections independently', () => {
      subject.filterGroup.set({
        group: 'AND',
        conditions: [
          { field: 'status', operator: 'eq', values: ['ready'] },
          { field: 'tags', operator: 'eq', values: ['urgent'] },
          { field: 'dueDate', operator: 'gte', values: ['2024-01-01'] },
        ],
      });
      expect(subject.activeFilterCount()).toBe(3);
    });
  });

  describe('filterToolBadges', () => {
    it('should return empty object when no filters are active', () => {
      subject.filterGroup.set(undefined);
      expect(subject.filterToolBadges()).toEqual({});
    });

    it('should return filter badge with count when filters are active', () => {
      subject.filterGroup.set({
        group: 'AND',
        conditions: [{ field: 'status', operator: 'eq', values: ['ready'] }],
      });
      expect(subject.filterToolBadges()).toEqual({ filter: 1 });
    });
  });

  describe('filterToolTooltips', () => {
    it('should return empty object when no filters are active', () => {
      subject.filterGroup.set(undefined);
      expect(subject.filterToolTooltips()).toEqual({});
    });

    it('should return filter tooltip with count when filters are active', () => {
      subject.filterGroup.set({
        group: 'AND',
        conditions: [
          { field: 'status', operator: 'eq', values: ['ready'] },
          { field: 'tags', operator: 'eq', values: ['urgent'] },
        ],
      });
      expect(subject.filterToolTooltips()).toEqual({ filter: '2 filter(s) active' });
    });
  });
});
