import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { Subject } from 'rxjs';
import { signal } from '@angular/core';
import { MockService } from 'ng-mocks';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { WorkPackageEditorComponent } from './work-package-editor.component';

describe('WorkPackageEditorComponent', () => {
  let workPackagesFacadeMock: WorkPackagesFacade;
  let createSuccessSubject: Subject<any>;
  let createFailureSubject: Subject<void>;
  let updateSuccessSubject: Subject<any>;
  let updateFailureSubject: Subject<void>;

  beforeEach(() => {
    jest.resetAllMocks();

    createSuccessSubject = new Subject<any>();
    createFailureSubject = new Subject<void>();
    updateSuccessSubject = new Subject<any>();
    updateFailureSubject = new Subject<void>();

    workPackagesFacadeMock = MockService(WorkPackagesFacade, {
      createWorkPackageSuccess$: createSuccessSubject.asObservable(),
      createWorkPackageFailure$: createFailureSubject.asObservable(),
      updateWorkPackageSuccess$: updateSuccessSubject.asObservable(),
      updateWorkPackageFailure$: updateFailureSubject.asObservable(),
      createWorkPackage: jest.fn(),
      updateWorkPackage: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [{ provide: WorkPackagesFacade, useValue: workPackagesFacadeMock }],
    });
  });

  const createSubject = () => TestBed.runInInjectionContext(() => new WorkPackageEditorComponent());

  it('should create', () => {
    expect(createSubject()).toBeTruthy();
  });

  it('should default projectLocked to false', () => {
    const subject = createSubject();
    expect(subject.projectLocked()).toBe(false);
  });

  it('should emit saved and clear loading on createWorkPackageSuccess', () => {
    const subject = createSubject();
    const savedSpy = jest.spyOn(subject.saved, 'emit');
    const wp = { id: 'wp-1' } as any;
    subject.loading.set(true);
    createSuccessSubject.next({ workPackage: wp });
    expect(subject.loading()).toBe(false);
    expect(savedSpy).toHaveBeenCalledWith(wp);
  });

  it('should emit saveFailed and clear loading on createWorkPackageFailure', () => {
    const subject = createSubject();
    const saveFailedSpy = jest.spyOn(subject.saveFailed, 'emit');
    subject.loading.set(true);
    createFailureSubject.next();
    expect(subject.loading()).toBe(false);
    expect(saveFailedSpy).toHaveBeenCalled();
  });

  it('should emit saved and clear loading on updateWorkPackageSuccess', () => {
    const subject = createSubject();
    const savedSpy = jest.spyOn(subject.saved, 'emit');
    const wp = { id: 'wp-2' } as any;
    subject.loading.set(true);
    updateSuccessSubject.next({ workPackage: wp });
    expect(subject.loading()).toBe(false);
    expect(savedSpy).toHaveBeenCalledWith(wp);
  });

  it('should emit saveFailed and clear loading on updateWorkPackageFailure', () => {
    const subject = createSubject();
    const saveFailedSpy = jest.spyOn(subject.saveFailed, 'emit');
    subject.loading.set(true);
    updateFailureSubject.next();
    expect(subject.loading()).toBe(false);
    expect(saveFailedSpy).toHaveBeenCalled();
  });

  it('should emit cancel on onCancel', () => {
    const subject = createSubject();
    const cancelSpy = jest.spyOn(subject.cancel, 'emit');
    subject.onCancel();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('should set fetchingDefaults on onFetchingDefaultsChange', () => {
    const subject = createSubject();
    subject.onFetchingDefaultsChange(true);
    expect(subject.fetchingDefaults()).toBe(true);
  });

  it('should not save when canSave is false', () => {
    const subject = createSubject();
    // canSave is false by default (details validity = false)
    subject.onSave();
    expect(workPackagesFacadeMock.createWorkPackage).not.toHaveBeenCalled();
  });

  it('canSave should be false when loading is true', () => {
    const subject = createSubject();
    subject.loading.set(true);
    expect(subject.canSave()).toBe(false);
  });

  it('canSave should be true in create mode when all groups and project are valid', () => {
    const subject = createSubject();
    subject.onDetailsValidityChange(true);
    subject.onDatesValidityChange(true);
    subject.onTagsValidityChange(true);
    subject.onProjectValidityChange(true);
    expect(subject.canSave()).toBe(true);
  });

  it('canSave should be true in edit mode when all groups are valid', () => {
    const subject = createSubject();
    (subject as any).workPackage = signal({ id: 'wp-1' });
    subject.onDetailsValidityChange(true);
    subject.onDatesValidityChange(true);
    subject.onTagsValidityChange(true);
    expect(subject.canSave()).toBe(true);
  });

  it('should update draft projectId on onProjectChange', () => {
    const subject = createSubject();
    subject.onProjectChange({ projectId: 'proj-1', project: null });
    expect((subject as any).draft().projectId).toBe('proj-1');
  });

  it('should set projectValid on onProjectValidityChange', () => {
    const subject = createSubject();
    subject.onProjectValidityChange(true);
    expect((subject as any).projectValid()).toBe(true);
  });

  it('should merge draft on onDetailsChange', () => {
    const subject = createSubject();
    subject.onDetailsChange({ prefix: 'WP', status: 'Draft' });
    const draft = (subject as any).draft();
    expect(draft.prefix).toBe('WP');
    expect(draft.status).toBe('Draft');
  });

  it('should update details validity on onDetailsValidityChange', () => {
    const subject = createSubject();
    subject.onDetailsValidityChange(true);
    expect((subject as any).groupValidity().details).toBe(true);
  });

  it('should merge draft on onDatesChange', () => {
    const subject = createSubject();
    subject.onDatesChange({ dueDate: '2025-01-01', vdcDueDate: null, fabricationStartDate: null });
    expect((subject as any).draft().dueDate).toBe('2025-01-01');
  });

  it('should update dates validity on onDatesValidityChange', () => {
    const subject = createSubject();
    subject.onDatesValidityChange(false);
    expect((subject as any).groupValidity().dates).toBe(false);
  });

  it('should update tags in draft on onTagsChange', () => {
    const subject = createSubject();
    subject.onTagsChange({ tags: ['tag1', 'tag2'] });
    expect((subject as any).draft().tags).toEqual(['tag1', 'tag2']);
  });

  it('should update tags validity on onTagsValidityChange', () => {
    const subject = createSubject();
    subject.onTagsValidityChange(true);
    expect((subject as any).groupValidity().tags).toBe(true);
  });

  it('should set activeFormGroup and emit formGroupChange on expand', () => {
    const subject = createSubject();
    const spy = jest.spyOn(subject.formGroupChange, 'emit');
    subject.expandCollapseChange('dates', { detail: { expanded: true } } as any);
    expect(subject.activeFormGroup()).toBe('dates');
    expect(spy).toHaveBeenCalledWith('dates');
  });

  it('should not change activeFormGroup when collapsing', () => {
    const subject = createSubject();
    subject.expandCollapseChange('dates', { detail: { expanded: false } } as any);
    expect(subject.activeFormGroup()).toBe('details');
  });

  it('should call createWorkPackage in create mode when canSave is true', () => {
    const subject = createSubject();
    subject.onDetailsValidityChange(true);
    subject.onProjectValidityChange(true);
    subject.onDetailsChange({ prefix: 'WP', status: 'Draft' });
    subject.onProjectChange({ projectId: 'proj-1', project: null });
    subject.onSave();
    expect(workPackagesFacadeMock.createWorkPackage).toHaveBeenCalled();
    expect(subject.loading()).toBe(true);
  });

  it('should call updateWorkPackage in edit mode when canSave is true', () => {
    const subject = createSubject();
    (subject as any).workPackage = signal({ id: 'wp-edit', prefix: 'WP' });
    subject.onDetailsValidityChange(true);
    subject.onSave();
    expect(workPackagesFacadeMock.updateWorkPackage).toHaveBeenCalled();
    expect(subject.loading()).toBe(true);
  });

  it('should seed draft from workPackage effect when workPackage signal is set', () => {
    const subject = createSubject();
    const wp = {
      id: 'wp-seed',
      description: 'Test desc',
      status: 'Draft',
      workshop: { id: 'ws-1', name: 'Shop A' },
      dueDate: '2025-01-01',
      vdcDueDate: '2025-02-01',
      fabricationStartDate: '2025-03-01',
      tags: ['t1', 't2'],
    };
    (subject as any).workPackage = signal(wp);
    TestBed.flushEffects();
    const draft = (subject as any).draft();
    expect(draft.description).toBe('Test desc');
    expect(draft.status).toBe('Draft');
    expect(draft.workshopId).toBe('ws-1');
    expect(draft.dueDate).toBe('2025-01-01');
    expect(draft.tags).toEqual(['t1', 't2']);
  });

  it('should reset draft to {} in effect when workPackage is null', () => {
    const subject = createSubject();
    (subject as any).workPackage = signal(null);
    TestBed.flushEffects();
    expect((subject as any).draft()).toEqual({});
  });

  it('should reset isDirty and emit dirtyChange(false) when workPackage changes to null', () => {
    const subject = createSubject();
    subject.markDirty();
    expect(subject.isDirty()).toBe(true);
    const spy = jest.spyOn(subject.dirtyChange, 'emit');
    (subject as any).workPackage = signal(null);
    TestBed.flushEffects();
    expect(subject.isDirty()).toBe(false);
    expect(spy).toHaveBeenCalledWith(false);
  });

  it('statusIsReady should be false by default', () => {
    const subject = createSubject();
    expect(subject.statusIsReady()).toBe(false);
  });

  it('statusIsReady should be true when draft status is Ready', () => {
    const subject = createSubject();
    subject.onDetailsChange({ status: 'Ready' });
    expect(subject.statusIsReady()).toBe(true);
  });

  it('statusIsReady should be false when draft status is not Ready', () => {
    const subject = createSubject();
    subject.onDetailsChange({ status: 'Draft' });
    expect(subject.statusIsReady()).toBe(false);
  });

  it('statusIsReady should be case-insensitive', () => {
    const subject = createSubject();
    subject.onDetailsChange({ status: 'READY' });
    expect(subject.statusIsReady()).toBe(true);
  });

  it('statusIsReady should react when draft is seeded from workPackage effect with Ready status', () => {
    const subject = createSubject();
    (subject as any).workPackage = signal({ id: 'wp-1', status: 'Ready', tags: [] });
    TestBed.flushEffects();
    expect(subject.statusIsReady()).toBe(true);
  });

  describe('isDirty and dirtyChange', () => {
    it('should be false initially', () => {
      const subject = createSubject();
      expect(subject.isDirty()).toBe(false);
    });

    it('should become true and emit dirtyChange(true) when markDirty is called', () => {
      const subject = createSubject();
      const spy = jest.spyOn(subject.dirtyChange, 'emit');
      subject.markDirty();
      expect(subject.isDirty()).toBe(true);
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should only emit dirtyChange once when markDirty is called multiple times', () => {
      const subject = createSubject();
      const spy = jest.spyOn(subject.dirtyChange, 'emit');
      subject.markDirty();
      subject.markDirty();
      subject.markDirty();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should not set isDirty when onProjectChange is called', () => {
      const subject = createSubject();
      subject.onProjectChange({ projectId: 'proj-1', project: null });
      expect(subject.isDirty()).toBe(false);
    });

    it('should not set isDirty when onDetailsChange is called', () => {
      const subject = createSubject();
      subject.onDetailsChange({ prefix: 'WP' });
      expect(subject.isDirty()).toBe(false);
    });

    it('should not set isDirty when onDatesChange is called', () => {
      const subject = createSubject();
      subject.onDatesChange({ dueDate: '2025-01-01', vdcDueDate: null, fabricationStartDate: null });
      expect(subject.isDirty()).toBe(false);
    });

    it('should not set isDirty when onTagsChange is called', () => {
      const subject = createSubject();
      subject.onTagsChange({ tags: ['tag1'] });
      expect(subject.isDirty()).toBe(false);
    });

    it('should reset isDirty and emit dirtyChange(false) when the workPackage input changes', () => {
      const subject = createSubject();
      subject.markDirty();
      expect(subject.isDirty()).toBe(true);
      const spy = jest.spyOn(subject.dirtyChange, 'emit');
      (subject as any).workPackage = signal({ id: 'wp-new', tags: [] });
      TestBed.flushEffects();
      expect(subject.isDirty()).toBe(false);
      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should not emit dirtyChange when workPackage changes and isDirty is already false', () => {
      const subject = createSubject();
      const spy = jest.spyOn(subject.dirtyChange, 'emit');
      (subject as any).workPackage = signal({ id: 'wp-new', tags: [] });
      TestBed.flushEffects();
      expect(spy).not.toHaveBeenCalled();
    });
  });
});
