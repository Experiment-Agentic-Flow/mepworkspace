import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { MockService } from 'ng-mocks';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { Project } from '@hcworkspace/fabui/projects/models';
import { WorkPackageListPanelComponent } from './work-package-list-panel.component';

describe('WorkPackageListPanelComponent', () => {
  let component: WorkPackageListPanelComponent;
  let workPackagesFacadeMock: WorkPackagesFacade;
  let mockWp: IWorkPackage;

  beforeEach(() => {
    jest.resetAllMocks();
    mockWp = { id: 'wp-1', name: 'WP-001' } as unknown as IWorkPackage;
    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      deleteWorkPackage: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: WorkPackagesFacade, useValue: workPackagesFacadeMock }],
    });
    component = TestBed.runInInjectionContext(() => new WorkPackageListPanelComponent());
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default projectId to null', () => {
    expect(component.projectId()).toBeNull();
  });

  it('should default projectName to null', () => {
    expect(component.projectName()).toBeNull();
  });

  it('should derive projectId and projectName from the project input', () => {
    (component as any).project = () => ({ id: 'project-1', name: 'Test Project' }) as Project;

    expect(component.projectId()).toBe('project-1');
    expect(component.projectName()).toBe('Test Project');
  });

  it('should update workPackageSortState when onWorkPackageSortChange is called', () => {
    const state = [{ key: 'name', direction: 'asc' as const }];
    component.onWorkPackageSortChange(state);
    expect(component.workPackageSortState()).toEqual(state);
  });

  it('should default paginationTotal to 0 and update via the secondary list output binding', () => {
    expect(component.paginationTotal()).toBe(0);
    component.paginationTotal.set(42);
    expect(component.paginationTotal()).toBe(42);
  });

  it('should default workPackageSearchCriteria to undefined when no search value is set', () => {
    expect(component.workPackageSearchCriteria()).toBeUndefined();
  });

  it('should update workPackageSearchValue immediately but debounce workPackageSearchCriteria', () => {
    jest.useFakeTimers();

    component.onWorkPackageSearchChange('pipe');

    expect(component.workPackageSearchValue()).toBe('pipe');
    expect(component.workPackageSearchCriteria()).toBeUndefined();

    jest.advanceTimersByTime(300);

    expect(component.workPackageSearchCriteria()).toEqual({
      keyword: { value: 'pipe', fields: ['description', 'name', 'project.name', 'workshop.name'] },
    });

    jest.useRealTimers();
  });

  it('should collapse fast keystrokes into a single debounced criteria update', () => {
    jest.useFakeTimers();

    component.onWorkPackageSearchChange('p');
    jest.advanceTimersByTime(100);
    component.onWorkPackageSearchChange('pi');
    jest.advanceTimersByTime(100);
    component.onWorkPackageSearchChange('pip');
    jest.advanceTimersByTime(100);
    component.onWorkPackageSearchChange('pipe');

    expect(component.workPackageSearchCriteria()).toBeUndefined();

    jest.advanceTimersByTime(300);

    expect(component.workPackageSearchCriteria()).toEqual({
      keyword: { value: 'pipe', fields: ['description', 'name', 'project.name', 'workshop.name'] },
    });

    jest.useRealTimers();
  });

  it('should clear workPackageSearchCriteria when search value is blank', () => {
    jest.useFakeTimers();

    component.onWorkPackageSearchChange('pipe');
    jest.advanceTimersByTime(300);
    component.onWorkPackageSearchChange('   ');
    jest.advanceTimersByTime(300);

    expect(component.workPackageSearchCriteria()).toBeUndefined();

    jest.useRealTimers();
  });

  it('should default listSelectedWorkPackage to null', () => {
    expect(component.listSelectedWorkPackage()).toBeNull();
  });

  it('should update listSelectedWorkPackage when onListSelectedWorkPackageChange is called', () => {
    component.onListSelectedWorkPackageChange(mockWp);
    expect(component.listSelectedWorkPackage()).toEqual(mockWp);

    component.onListSelectedWorkPackageChange(null);
    expect(component.listSelectedWorkPackage()).toBeNull();
  });

  it('should set actionWorkPackage and log on focus', () => {
    component.onFocusWorkPackage(mockWp);
    expect(component.actionWorkPackage()).toEqual(mockWp);
  });

  it('should open the editor for a new work package on add', () => {
    component.onAddWorkPackageClick();
    expect(component.actionWorkPackage()).toBeNull();
    expect(component.editorOpen()).toBe(true);
  });

  it('should open the editor for an existing work package on edit', () => {
    component.onEditWorkPackage(mockWp);
    expect(component.actionWorkPackage()).toEqual(mockWp);
    expect(component.editorOpen()).toBe(true);
  });

  it('should reset dirty and pending state when the editor closes', () => {
    TestBed.flushEffects();
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);
    component.pendingAction.set(() => undefined);
    component.pendingEditWorkPackage.set(mockWp);
    TestBed.flushEffects();

    expect(component.editorIsDirty()).toBe(true);
    expect(component.pendingAction()).not.toBeNull();
    expect(component.pendingEditWorkPackage()).not.toBeNull();

    component.editorOpen.set(false);
    TestBed.flushEffects();

    expect(component.editorIsDirty()).toBe(false);
    expect(component.pendingAction()).toBeNull();
    expect(component.pendingEditWorkPackage()).toBeNull();
  });

  it('should show confirmation and stash pendingAction when adding with a dirty editor', () => {
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);

    component.onAddWorkPackageClick();

    expect(component.cancelEditConfirmOpen()).toBe(true);
    expect(component.pendingAction()).not.toBeNull();
    expect(component.actionWorkPackage()).toEqual(mockWp);
  });

  it('should open the editor for a new work package after confirming discard of a dirty add', () => {
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);
    component.onAddWorkPackageClick();

    component.onCancelEditConfirmed();

    expect(component.actionWorkPackage()).toBeNull();
    expect(component.editorOpen()).toBe(true);
  });

  it('should show confirmation and stash pendingEditWorkPackage when editing another work package with a dirty editor', () => {
    const otherWp = { id: 'wp-2', name: 'WP-002' } as unknown as IWorkPackage;
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);

    component.onEditWorkPackage(otherWp);

    expect(component.cancelEditConfirmOpen()).toBe(true);
    expect(component.pendingEditWorkPackage()).toEqual(otherWp);
    expect(component.actionWorkPackage()).toEqual(mockWp);
  });

  it('should reset selection and close panel on editor saved', () => {
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);

    component.onEditorSaved();

    expect(component.actionWorkPackage()).toBeNull();
    expect(component.editorIsDirty()).toBe(false);
    expect(component.editorOpen()).toBe(false);
  });

  it('should close panel directly on editor cancel when not dirty', () => {
    component.onEditWorkPackage(mockWp);

    component.onEditorCancel();

    expect(component.editorOpen()).toBe(false);
    expect(component.actionWorkPackage()).toBeNull();
    expect(component.cancelEditConfirmOpen()).toBe(false);
  });

  it('should open confirmation on editor cancel when dirty', () => {
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);

    component.onEditorCancel();

    expect(component.cancelEditConfirmOpen()).toBe(true);
    expect(component.editorOpen()).toBe(true);
  });

  it('should dismiss confirmation and clear pending state', () => {
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);
    component.onEditorCancel();

    component.onCancelEditDismiss();

    expect(component.cancelEditConfirmOpen()).toBe(false);
    expect(component.pendingEditWorkPackage()).toBeNull();
    expect(component.pendingAction()).toBeNull();
  });

  it('should switch to the pending work package after confirming discard', () => {
    const otherWp = { id: 'wp-2', name: 'WP-002' } as unknown as IWorkPackage;
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);
    component.onEditWorkPackage(otherWp);

    component.onCancelEditConfirmed();

    expect(component.cancelEditConfirmOpen()).toBe(false);
    expect(component.editorIsDirty()).toBe(false);
    expect(component.actionWorkPackage()).toEqual(otherWp);
    expect(component.editorOpen()).toBe(true);
  });

  it('should run the pending action after confirming discard', () => {
    const pendingAction = jest.fn();
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);
    component.pendingAction.set(pendingAction);
    component.cancelEditConfirmOpen.set(true);

    component.onCancelEditConfirmed();

    expect(pendingAction).toHaveBeenCalled();
  });

  it('should close the panel after confirming discard with no pending work package or action', () => {
    component.onEditWorkPackage(mockWp);
    component.editorIsDirty.set(true);
    component.onEditorCancel();

    component.onCancelEditConfirmed();

    expect(component.actionWorkPackage()).toBeNull();
    expect(component.editorOpen()).toBe(false);
  });

  it('should stash pending delete work package and open confirmation on delete click', () => {
    component.onDeleteWorkPackage(mockWp);

    expect(component.pendingDeleteWorkPackage()).toEqual(mockWp);
    expect(component.deleteConfirmOpen()).toBe(true);
  });

  it('should clear pending delete work package on delete cancel', () => {
    component.onDeleteWorkPackage(mockWp);

    component.onDeleteCancel();

    expect(component.deleteConfirmOpen()).toBe(false);
    expect(component.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should delete the pending work package on delete confirm', () => {
    component.onDeleteWorkPackage(mockWp);

    component.onDeleteConfirm();

    expect(workPackagesFacadeMock.deleteWorkPackage).toHaveBeenCalledWith('wp-1', 'work-packages.work-package-delete');
    expect(component.deleteConfirmOpen()).toBe(false);
    expect(component.pendingDeleteWorkPackage()).toBeNull();
  });

  it('should not call deleteWorkPackage on confirm when there is no pending work package', () => {
    component.onDeleteConfirm();

    expect(workPackagesFacadeMock.deleteWorkPackage).not.toHaveBeenCalled();
  });

  it('should return the display id for the pending delete work package', () => {
    component.onDeleteWorkPackage(mockWp);
    expect(component.getPendingDeletePackageDisplayId()).toBe('WP-001');

    component.onDeleteCancel();
    expect(component.getPendingDeletePackageDisplayId()).toBe('');
  });
});
