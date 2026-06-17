import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { Subject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { WorkPackageListPageComponent } from './work-package-list-page.component';

describe('WorkPackageListPageComponent', () => {
  let subject: WorkPackageListPageComponent;
  let pickListFacadeMock: PickListFacade;
  let picklistSubject: Subject<any[]>;

  beforeEach(() => {
    picklistSubject = new Subject<any[]>();
    pickListFacadeMock = MockService(PickListFacade, {
      picklist$: picklistSubject.asObservable(),
      getPickList: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PickListFacade, useValue: pickListFacadeMock },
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
    expect(criteria?.keyword?.fields).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'status', 'workshop.name']));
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
    expect(criteria?.keyword?.fields).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'status', 'workshop.name']));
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
    expect(result).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'status', 'workshop.name']));
  });

  it('parseSearchFields should return defaults for empty string input', () => {
    const result = (subject as any).parseSearchFields('');
    expect(result).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'status', 'workshop.name']));
  });

  it('parseSearchFields should parse valid comma-separated fields', () => {
    const result = (subject as any).parseSearchFields('name,description');
    expect(result).toEqual(expect.arrayContaining(['name', 'description']));
  });

  it('parseSearchFields should filter out invalid fields and fall back to defaults', () => {
    const result = (subject as any).parseSearchFields('invalid1,invalid2');
    expect(result).toEqual(expect.arrayContaining(['name', 'description', 'project.name', 'status', 'workshop.name']));
  });

  it('isDefaultSearchFields should return true when fields match defaults', () => {
    // defaultSearchFields preserves WORKPACKAGE_KEYWORD_SEARCH_FIELDS order
    const defaults = ['description', 'name', 'project.name', 'status', 'workshop.name'];
    expect((subject as any).isDefaultSearchFields(defaults)).toBe(true);
  });

  it('isDefaultSearchFields should return false when lengths differ', () => {
    expect((subject as any).isDefaultSearchFields(['name'])).toBe(false);
  });

  it('isDefaultSearchFields should return false when order differs', () => {
    expect((subject as any).isDefaultSearchFields(['name', 'description', 'project.name', 'status', 'workshop.name'])).toBe(false);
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
          q: 'pipe',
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
});
