jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component } = jest.requireActual<typeof import('@angular/core')>('@angular/core');
  function makeStub(sel: string) {
    @Component({ selector: sel, standalone: true, template: '' })
    class Stub {}
    return Stub;
  }
  return {
    ModusWcButton: makeStub('modus-wc-button'),
    ModusWcAlert: makeStub('modus-wc-alert'),
    ModusWcCheckbox: makeStub('modus-wc-checkbox'),
    ModusWcDate: makeStub('modus-wc-date'),
    ModusWcFileDropzone: makeStub('modus-wc-file-dropzone'),
    ModusWcIcon: makeStub('modus-wc-icon'),
    ModusWcInputFeedback: makeStub('modus-wc-input-feedback'),
    ModusWcInputLabel: makeStub('modus-wc-input-label'),
    ModusWcModal: makeStub('modus-wc-modal'),
    ModusWcRadio: makeStub('modus-wc-radio'),
    ModusWcSelect: makeStub('modus-wc-select'),
    ModusWcTextInput: makeStub('modus-wc-text-input'),
    ModusWcTextarea: makeStub('modus-wc-textarea'),
    ModusWcMenu: makeStub('modus-wc-menu'),
    ModusWcMenuItem: makeStub('modus-wc-menu-item'),
    ModusWcAccordion: makeStub('modus-wc-accordion'),
    ModusWcCollapse: makeStub('modus-wc-collapse'),
  };
});

import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { ProjectEditorComponent } from './project-editor.component';

describe('ProjectEditorComponent', () => {
  let component: ProjectEditorComponent;
  let fixture: ComponentFixture<ProjectEditorComponent>;
  let router: Router;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let selectedProjectLoading$: Subject<boolean>;
  let loading$: Subject<boolean>;
  let error$: Subject<unknown>;
  let selectedProject$: Subject<Project | null>;
  let updateProjectSuccess$: Subject<{ project: Project | null }>;
  let deleteProjectSuccess$: Subject<{ id: string | null }>;
  let getProjectById: jest.Mock;
  let updateProject: jest.Mock;
  let deleteProject: jest.Mock;

  beforeEach(async () => {
    jest.resetAllMocks();
    paramMap$ = new BehaviorSubject(convertToParamMap({ projectId: 'proj-1' }));
    queryParamMap$ = new BehaviorSubject(convertToParamMap({}));
    selectedProjectLoading$ = new Subject<boolean>();
    loading$ = new Subject<boolean>();
    error$ = new Subject<unknown>();
    selectedProject$ = new Subject<Project | null>();
    updateProjectSuccess$ = new Subject<{ project: Project | null }>();
    deleteProjectSuccess$ = new Subject<{ id: string | null }>();
    const picklist$ = new BehaviorSubject([]);
    getProjectById = jest.fn();
    updateProject = jest.fn();
    deleteProject = jest.fn();

    await TestBed.configureTestingModule({
      imports: [
        ProjectEditorComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {}, 'projects/en': {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap$.asObservable(),
            queryParamMap: queryParamMap$.asObservable(),
          },
        },
        {
          provide: PickListFacade,
          useValue: {
            getPickList: jest.fn(),
            picklist$: picklist$.asObservable(),
          },
        },
        {
          provide: ProjectsFacade,
          useValue: {
            getProjectById,
            updateProject,
            deleteProject,
            selectedProjectLoading$: selectedProjectLoading$.asObservable(),
            loading$: loading$.asObservable(),
            error$: error$.asObservable(),
            selectedProject$: selectedProject$.asObservable(),
            updateProjectSuccess$: updateProjectSuccess$.asObservable(),
            deleteProjectSuccess$: deleteProjectSuccess$.asObservable(),
          },
        },
      ],
    });

    TestBed.overrideComponent(ProjectEditorComponent, {
      set: {
        template: '',
        providers: [
          {
            provide: TRANSLOCO_SCOPE,
            useValue: {
              scope: 'projects',
              loader: { en: () => Promise.resolve({}) },
            },
            multi: true,
          },
        ],
      },
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(ProjectEditorComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request project on initial project id and when id changes', () => {
    expect(getProjectById).toHaveBeenCalledWith('proj-1', 'project-editor');
    expect(getProjectById).toHaveBeenCalledTimes(1);

    paramMap$.next(convertToParamMap({ projectId: 'proj-1' }));
    expect(getProjectById).toHaveBeenCalledTimes(1);

    paramMap$.next(convertToParamMap({ projectId: 'proj-2' }));
    expect(getProjectById).toHaveBeenCalledWith('proj-2', 'project-editor');
    expect(getProjectById).toHaveBeenCalledTimes(2);
  });

  it('should set active tab from query params', () => {
    queryParamMap$.next(convertToParamMap({ tab: 'tags' }));

    expect(component.activeTab()).toBe('tags');
  });

  it('should fall back to basics for invalid tab from query params', () => {
    queryParamMap$.next(convertToParamMap({ tab: 'invalid' }));

    expect(component.activeTab()).toBe('basics');
  });

  it('should sync active tab to URL', fakeAsync(() => {
    const navigateSpy = jest.spyOn(router, 'navigate');

    flushMicrotasks();
    TestBed.flushEffects();

    component.onTabChange('integrations');
    TestBed.flushEffects();

    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: expect.objectContaining({ tab: 'integrations' }),
        queryParamsHandling: 'merge',
        replaceUrl: true,
      })
    );
  }));

  it('should set and clear syncingFromUrl while processing query params', fakeAsync(() => {
    queryParamMap$.next(convertToParamMap({ tab: 'siteAddress' }));

    expect(component.syncingFromUrl()).toBe(true);

    flushMicrotasks();

    expect(component.syncingFromUrl()).toBe(false);
  }));

  it('should track returnUrl from query params', () => {
    queryParamMap$.next(convertToParamMap({ returnUrl: '/projects?tab=tags' }));

    expect(component.returnUrl()).toBe('/projects?tab=tags');
  });

  it('should merge draft values when draft change payload is provided', () => {
    component.draft.set({ name: 'Old Name', number: '001' });

    component.onDraftChange({ name: 'New Name' });

    expect(component.draft()).toEqual({ name: 'New Name', number: '001' });
  });

  it('should ignore draft change when payload is falsy', () => {
    component.draft.set({ name: 'Project A' });

    component.onDraftChange(null as unknown as Record<string, never>);

    expect(component.draft()).toEqual({ name: 'Project A' });
  });

  it('should report no changes when project is missing', () => {
    component.project.set(null);
    component.draft.set({ name: 'Project A' });

    expect(component.hasChanges()).toBe(false);
  });

  it('should report changes when draft differs from project', () => {
    const project = { id: 'proj-1', name: 'Project A', tags: ['alpha'] } as Project;
    component.project.set(project);
    component.draft.set({ ...project });

    expect(component.hasChanges()).toBe(false);

    component.draft.set({ ...project, name: 'Updated' });

    expect(component.hasChanges()).toBe(true);
  });

  it('should keep draft unchanged when reset is called without project', () => {
    component.project.set(null);
    component.draft.set({ name: 'Draft Name', tags: ['draft'] });

    component.resetDraft();

    expect(component.draft()).toEqual({ name: 'Draft Name', tags: ['draft'] });
  });

  it('should reset draft tags when project has tags', () => {
    const project = { id: 'proj-1', name: 'Project A', tags: ['alpha'] } as Project;
    component.project.set(project);
    component.draft.set({ name: 'Draft Name', tags: ['beta'] });

    component.resetDraft();

    expect(component.draft()).toEqual(expect.objectContaining({ id: 'proj-1', tags: ['alpha'] }));
    expect(component.draft().tags).not.toBe(project.tags);
  });

  it('should reset draft tags to empty when project has none', () => {
    const project = { id: 'proj-1', name: 'Project A' } as Project;
    component.project.set(project);
    component.draft.set({ name: 'Draft Name', tags: ['beta'] });

    component.resetDraft();

    expect(component.draft()).toEqual(expect.objectContaining({ id: 'proj-1', tags: [] }));
  });

  it('should update tab validity when validity changes', () => {
    component.onValidityChange('integrations', false);

    expect(component.tabValidity().integrations).toBe(false);
  });

  it('should call updateProject when saving', () => {
    component.projectId.set('proj-1');
    component.tabValidity.set({ basics: true, siteAddress: true, integrations: true, tags: true });
    component.draft.set({ name: 'Project Name' });

    component.saveProject();

    expect(updateProject).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({ name: 'Project Name' }),
      'projects.project-update'
    );
  });

  it('should not call updateProject when save is not allowed', () => {
    component.projectId.set('proj-1');
    component.tabValidity.set({ basics: true, siteAddress: true, integrations: false, tags: true });

    component.saveProject();

    expect(updateProject).not.toHaveBeenCalled();
  });

  it('should build update payload with null defaults for missing fields', () => {
    component.projectId.set('proj-1');
    component.tabValidity.set({ basics: true, siteAddress: true, integrations: true, tags: true });
    component.draft.set({});

    component.saveProject();

    expect(updateProject).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({
        description: null,
        name: null,
        startDate: null,
        status: null,
        assignedShop: null,
        color: null,
        company: null,
        jobsiteAddress: null,
        notes: null,
        number: null,
        prefix: null,
        projectPhoto: null,
        projectType: null,
        sequence: null,
        estimatedCompletion: null,
        actualCompletion: null,
        suffix: null,
        tags: null,
        trimbleConnect: null,
        projectManagement: null,
      }),
      'projects.project-update'
    );
  });

  it('should build update payload with provided values', () => {
    component.projectId.set('proj-1');
    component.tabValidity.set({ basics: true, siteAddress: true, integrations: true, tags: true });
    component.draft.set({
      description: 'desc',
      name: 'name',
      startDate: '2026-01-01',
      status: 'active',
      assignedShop: 'shop',
      color: 'blue',
      company: 'company',
      jobsiteAddress: { addressLine1: '123 Main' } as unknown as never,
      notes: 'note',
      number: '1',
      prefix: 'P',
      projectPhoto: 'photo',
      projectType: 'type',
      sequence: 'seq',
      estimatedCompletion: '2026-02-02',
      actualCompletion: '2026-03-03',
      suffix: 'S',
      tags: ['a'] as unknown as never,
      trimbleConnect: { connected: true } as unknown as never,
      projectManagement: { system: 'pm' } as unknown as never,
    });

    component.saveProject();

    expect(updateProject).toHaveBeenCalledWith(
      'proj-1',
      expect.objectContaining({
        description: 'desc',
        name: 'name',
        startDate: '2026-01-01',
        status: 'active',
        assignedShop: 'shop',
        color: 'blue',
        company: 'company',
        jobsiteAddress: { addressLine1: '123 Main' },
        notes: 'note',
        number: '1',
        prefix: 'P',
        projectPhoto: 'photo',
        projectType: 'type',
        sequence: 'seq',
        estimatedCompletion: '2026-02-02',
        actualCompletion: '2026-03-03',
        suffix: 'S',
        tags: ['a'],
      }),
      'projects.project-update'
    );
  });

  it('should open delete confirmation when delete is allowed', () => {
    component.projectId.set('proj-1');
    component.loading.set(false);
    component.saving.set(false);

    component.requestDelete();

    expect(component.deleteConfirmOpen()).toBe(true);
  });

  it('should not open delete confirmation when delete is not allowed', () => {
    component.projectId.set(null);

    component.requestDelete();

    expect(component.deleteConfirmOpen()).toBe(false);
  });

  it('should close delete confirmation on cancel', () => {
    component.deleteConfirmOpen.set(true);

    component.cancelDelete();

    expect(component.deleteConfirmOpen()).toBe(false);
  });

  it('should confirm delete and call deleteProject', () => {
    const deleteProjectSpy = jest.spyOn(component, 'deleteProject');
    component.deleteConfirmOpen.set(true);

    component.confirmDelete();

    expect(component.deleteConfirmOpen()).toBe(false);
    expect(deleteProjectSpy).toHaveBeenCalled();
  });

  it('should call facade deleteProject when projectId exists', () => {
    component.projectId.set('proj-1');

    component.deleteProject();

    expect(deleteProject).toHaveBeenCalledWith('proj-1', 'projects.project-delete');
  });

  it('should not call facade deleteProject when projectId does not exist', () => {
    component.projectId.set(null);

    component.deleteProject();

    expect(deleteProject).not.toHaveBeenCalled();
  });

  it('should update loading, saving and error state from facade streams', () => {
    selectedProjectLoading$.next(true);
    loading$.next(true);
    error$.next('boom');

    expect(component.loading()).toBe(true);
    expect(component.saving()).toBe(true);
    expect(component.error()).toBe('boom');

    error$.next(null);
    expect(component.error()).toBeNull();
  });

  it('should set project and draft when selected project matches project id', () => {
    component.projectId.set('proj-1');
    const project = { id: 'proj-1', name: 'Project 1' } as Project;

    selectedProject$.next(project);

    expect(component.project()).toEqual(project);
    expect(component.draft()).toEqual(expect.objectContaining({ id: 'proj-1', name: 'Project 1' }));
  });

  it('should ignore selected project when id does not match', () => {
    component.projectId.set('proj-1');
    selectedProject$.next({ id: 'proj-2', name: 'Other Project' } as Project);

    expect(component.project()).toBeNull();
  });

  it('should update project and draft on successful update for active project', () => {
    component.projectId.set('proj-1');
    const updated = { id: 'proj-1', name: 'Updated' } as Project;

    updateProjectSuccess$.next({ project: updated });

    expect(component.project()).toEqual(updated);
    expect(component.draft()).toEqual(expect.objectContaining({ id: 'proj-1', name: 'Updated' }));
  });

  it('should ignore update success for different project', () => {
    component.projectId.set('proj-1');
    updateProjectSuccess$.next({ project: { id: 'proj-2' } as Project });

    expect(component.project()).toBeNull();
  });

  it('should navigate to projects list on successful delete for active project', () => {
    component.projectId.set('proj-1');
    const navigateSpy = jest.spyOn(router, 'navigate');

    deleteProjectSuccess$.next({ id: 'proj-1' });

    expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
  });

  it('should not navigate on delete success for different project', () => {
    component.projectId.set('proj-1');
    const navigateSpy = jest.spyOn(router, 'navigate');

    deleteProjectSuccess$.next({ id: 'proj-2' });

    expect(navigateSpy).not.toHaveBeenCalledWith(['/projects']);
  });

  it('should return default back link when returnUrl is not set', () => {
    component.returnUrl.set(null);

    expect(component.backLink()).toEqual(['/projects']);
  });

  it('should build returnUrl back link when returnUrl is set', () => {
    component.returnUrl.set('/projects?tab=tags');

    const result = component.backLink();

    expect(Array.isArray(result)).toBe(false);
    expect(router.serializeUrl(result as never)).toBe('/projects?tab=tags');
  });
});
