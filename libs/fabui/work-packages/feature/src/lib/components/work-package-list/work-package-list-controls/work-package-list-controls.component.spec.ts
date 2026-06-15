import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { WorkPackageListControlsComponent } from './work-package-list-controls.component';

describe('WorkPackageListControlsComponent', () => {
  let subject: WorkPackageListControlsComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    subject = TestBed.runInInjectionContext(() => new WorkPackageListControlsComponent());
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should emit viewModeChange when view mode changes', () => {
    const emitSpy = jest.spyOn(subject.viewModeChange, 'emit');
    subject.onViewModeChange('group');
    expect(emitSpy).toHaveBeenCalledWith('group');
  });

  it('should emit searchTermChange when search term changes', () => {
    const emitSpy = jest.spyOn(subject.searchTermChange, 'emit');
    subject.onSearchTermChange('test query');
    expect(emitSpy).toHaveBeenCalledWith('test query');
  });

  it('should activate column chooser and emit true on first toggle', () => {
    const emitSpy = jest.spyOn(subject.showColumnChooser, 'emit');
    const result = subject.onToggleColumnChooser();
    expect(result).toBe(true);
    expect(subject.columnChooserActive()).toBe(true);
    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should deactivate column chooser and emit false when already active', () => {
    const emitSpy = jest.spyOn(subject.showColumnChooser, 'emit');
    subject.onToggleColumnChooser();
    const result = subject.onToggleColumnChooser();
    expect(result).toBe(false);
    expect(subject.columnChooserActive()).toBe(false);
    expect(emitSpy).toHaveBeenLastCalledWith(false);
  });
});
