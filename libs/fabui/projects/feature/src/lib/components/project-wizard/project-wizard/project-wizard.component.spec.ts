jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component } = jest.requireActual<typeof import('@angular/core')>('@angular/core');
  function makeStub(sel: string) {
    @Component({ selector: sel, standalone: true, template: '' })
    class Stub {}
    return Stub;
  }
  return {
    ModusWcButton: makeStub('modus-wc-button'),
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
  };
});

import { HttpErrorResponse } from '@angular/common/http';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, UrlTree, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { ProjectWizardComponent } from './project-wizard.component';

describe('ProjectWizardComponent', () => {
  let component: ProjectWizardComponent;
  let fixture: ComponentFixture<ProjectWizardComponent>;
  let createProjectSuccess$: Subject<{ project: Project | null }>;
  let updateProjectSuccess$: Subject<void>;
  let loading$: BehaviorSubject<boolean>;
  let error$: Subject<unknown>;
  let projectsFacade: { createProject: jest.Mock; updateProject: jest.Mock };
  let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let router: Router;
  let activatedRoute: ActivatedRoute;

  beforeEach(async () => {
    createProjectSuccess$ = new Subject<{ project: Project | null }>();
    updateProjectSuccess$ = new Subject<void>();
    loading$ = new BehaviorSubject(false);
    error$ = new Subject<unknown>();
    queryParamMap$ = new BehaviorSubject(convertToParamMap({}));

    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: queryParamMap$.asObservable(),
            snapshot: {
              queryParamMap: convertToParamMap({}),
            },
          },
        },
        {
          provide: ProjectsFacade,
          useValue: {
            loading$: loading$.asObservable(),
            error$: error$.asObservable(),
            createProjectSuccess$: createProjectSuccess$.asObservable(),
            updateProjectSuccess$: updateProjectSuccess$.asObservable(),
            getTCProjects: jest.fn(),
            createProject: jest.fn(),
            updateProject: jest.fn(),
          },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectWizardComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectWizardComponent);
    component = fixture.componentInstance;
    projectsFacade = TestBed.inject(ProjectsFacade) as unknown as {
      createProject: jest.Mock;
      updateProject: jest.Mock;
    };
    router = TestBed.inject(Router);
    activatedRoute = TestBed.inject(ActivatedRoute);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request tc projects on init', () => {
    const facade = TestBed.inject(ProjectsFacade) as unknown as { getTCProjects: jest.Mock };

    expect(facade.getTCProjects).toHaveBeenCalledWith('projects.get-tc-projects');
  });

  it('should update returnUrl from query params when changed', () => {
    queryParamMap$.next(convertToParamMap({ returnUrl: '/projects/42' }));

    expect(component.returnUrl()).toBe('/projects/42');
  });

  it('should advance when integrations are skipped', () => {
    component.stepValidity.update((state) => ({ ...state, home: true }));
    component.currentStepIndex.set(1);

    component.onSkipIntegrationsChange(true);

    expect(component.skipIntegrations()).toBe(true);
    expect(component.currentStepIndex()).toBe(2);
  });

  it('should mark creation steps complete on create success', () => {
    createProjectSuccess$.next({ project: { id: '1', tags: ['tag-a'] } as Project });

    expect(component.projectCreated()).toBe(true);
    expect(component.stepValidity().home).toBe(true);
    expect(component.stepValidity().integrations).toBe(true);
    expect(component.stepValidity().basics).toBe(true);
    expect(component.currentStepIndex()).toBe(3);
  });

  it('should not advance when current step is invalid', () => {
    component.stepValidity.set({
      home: false,
      integrations: false,
      basics: false,
      tags: false,
      location: false,
    });
    component.currentStepIndex.set(0);

    component.next();

    expect(component.currentStepIndex()).toBe(0);
    expect(projectsFacade.createProject).not.toHaveBeenCalled();
    expect(projectsFacade.updateProject).not.toHaveBeenCalled();
  });

  it('should submit create when advancing from basics without a project', () => {
    component.currentStepIndex.set(2);
    component.stepValidity.update((state) => ({ ...state, basics: true }));

    component.next();

    expect(projectsFacade.createProject).toHaveBeenCalledTimes(1);
    expect(projectsFacade.updateProject).not.toHaveBeenCalled();
    expect(component.currentStepIndex()).toBe(2);
  });

  it('should submit update and advance when project is created', () => {
    createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });
    component.currentStepIndex.set(3);
    component.stepValidity.update((state) => ({ ...state, tags: true }));
    component.draft.update((current) => ({ ...current, id: '1' }));

    component.next();

    expect(projectsFacade.updateProject).toHaveBeenCalledWith('1', expect.any(Object), 'projects.project-update');
    expect(component.currentStepIndex()).toBe(3);

    updateProjectSuccess$.next();

    expect(component.currentStepIndex()).toBe(4);
  });

  it('should not submit when loading', () => {
    component.loading.set(true);
    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: true,
      location: true,
    });

    component.submit();

    expect(projectsFacade.createProject).not.toHaveBeenCalled();
    expect(projectsFacade.updateProject).not.toHaveBeenCalled();
  });

  it('should reset wizard to defaults and mark home valid', () => {
    component.skipIntegrations.set(true);
    component.projectCreated.set(true);
    component.currentStepIndex.set(3);

    component.resetWizard();

    expect(component.currentStepIndex()).toBe(0);
    expect(component.skipIntegrations()).toBe(false);
    expect(component.projectCreated()).toBe(false);
    expect(component.stepValidity().home).toBe(true);
    expect(component.furthestEnabledIndex()).toBe(1);
  });

  it('should disable creation steps after project is created', () => {
    createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });

    expect(component.isStepDisabled('home')).toBe(true);
    expect(component.isStepDisabled('integrations')).toBe(true);
    expect(component.isStepDisabled('basics')).toBe(false);
  });

  it('should update draft when step value changes', () => {
    const before = component.draft();

    component.onStepValueChange('basics', null as unknown as Partial<Project>);
    component.onStepValueChange('basics', { name: 'Project X' } as Partial<Project>);

    expect(component.draft()).toEqual({ ...before, name: 'Project X' });
  });

  it('should ignore step validity changes when step is skipped', () => {
    component.skipIntegrations.set(true);
    const before = component.stepValidity();

    component.onStepValidityChange('integrations', true);

    expect(component.stepValidity()).toEqual(before);
  });

  it('should move back to home when home becomes invalid', () => {
    component.currentStepIndex.set(2);
    component.stepValidity.update((state) => ({ ...state, home: true }));

    component.onStepValidityChange('home', false);

    expect(component.currentStepIndex()).toBe(0);
    expect(component.furthestEnabledIndex()).toBe(0);
  });

  it('should not advance when loading', () => {
    component.loading.set(true);
    component.stepValidity.update((state) => ({ ...state, basics: true }));
    component.currentStepIndex.set(2);

    component.next();

    expect(component.currentStepIndex()).toBe(2);
  });

  it('should keep step when next index is unavailable', () => {
    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: true,
      location: true,
    });
    component.currentStepIndex.set(4);

    component.next();

    expect(component.currentStepIndex()).toBe(4);
  });

  it('should move to previous step when available', () => {
    component.currentStepIndex.set(2);

    component.previous();

    expect(component.currentStepIndex()).toBe(1);
  });

  it('should stay on current step when there is no previous step', () => {
    component.currentStepIndex.set(0);

    component.previous();

    expect(component.currentStepIndex()).toBe(0);
  });

  it('should submit update and set redirect when project is created and can submit', () => {
    createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });
    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: true,
      location: true,
    });
    component.draft.update((current) => ({ ...current, id: '1' }));

    component.submit();

    expect(component.pendingRedirectAfterUpdate()).toBe(true);
    expect(projectsFacade.updateProject).toHaveBeenCalledWith('1', expect.any(Object), 'projects.project-update');
  });

  it('should keep redirect false when project is created but cannot submit', () => {
    createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });
    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: false,
      location: false,
    });

    component.submit();

    expect(component.pendingRedirectAfterUpdate()).toBe(false);
    expect(projectsFacade.updateProject).not.toHaveBeenCalled();
  });

  it('should not submit create when project is not created and cannot submit', () => {
    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: false,
      tags: false,
      location: false,
    });

    component.submit();

    expect(projectsFacade.createProject).not.toHaveBeenCalled();
  });

  it('should confirm cancel and navigate with fallback array', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    component.returnUrl.set(null);
    component.cancelWizard();

    component.confirmCancel();

    expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
  });

  it('should confirm cancel and navigate by url when returnUrl is set', () => {
    const navigateByUrlSpy = jest.spyOn(router, 'navigateByUrl');
    component.returnUrl.set('/projects/123');
    component.cancelWizard();

    component.confirmCancel();

    expect(navigateByUrlSpy).toHaveBeenCalledWith(expect.any(UrlTree));
  });

  it('should close cancel confirmation without navigating', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    component.cancelWizard();

    component.cancelCancel();

    expect(component.cancelConfirmOpen()).toBe(false);
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should navigate on update success when redirect is pending and returnUrl is empty', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });
    component.draft.update((current) => ({ ...current, id: '1' }));
    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: true,
      location: true,
    });

    component.submit();
    updateProjectSuccess$.next();

    expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
    expect(component.pendingRedirectAfterUpdate()).toBe(false);
  });

  it('should navigateByUrl on update success when redirect is pending and returnUrl exists', () => {
    const navigateByUrlSpy = jest.spyOn(router, 'navigateByUrl');
    createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });
    component.returnUrl.set('/projects/1/details');
    component.draft.update((current) => ({ ...current, id: '1' }));
    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: true,
      location: true,
    });

    component.submit();
    updateProjectSuccess$.next();

    expect(navigateByUrlSpy).toHaveBeenCalledWith(expect.any(UrlTree));
  });

  it('should clear pending states when an HttpErrorResponse is emitted', () => {
    component.pendingRedirectAfterUpdate.set(true);
    component.pendingStepAdvanceIndex.set(4);

    error$.next(new HttpErrorResponse({ status: 500 }));

    expect(component.error()).toBeInstanceOf(HttpErrorResponse);
    expect(component.pendingRedirectAfterUpdate()).toBe(false);
    expect(component.pendingStepAdvanceIndex()).toBeNull();
  });

  it('should set error to null for non-http errors and keep pending state', () => {
    component.pendingRedirectAfterUpdate.set(true);
    error$.next('boom');

    expect(component.error()).toBeNull();
    expect(component.pendingRedirectAfterUpdate()).toBe(false);
  });

  it('should update loading signal from facade stream', () => {
    expect(component.loading()).toBe(false);

    loading$.next(true);

    expect(component.loading()).toBe(true);
  });

  it('should not move when goToStep targets skipped step', () => {
    component.currentStepIndex.set(2);
    component.skipIntegrations.set(true);

    component.goToStep('integrations');

    expect(component.currentStepIndex()).toBe(2);
  });

  it('should not move when goToStep targets unknown step id', () => {
    component.currentStepIndex.set(1);

    (component as unknown as { goToStep: (stepId: 'unknown') => void }).goToStep('unknown');

    expect(component.currentStepIndex()).toBe(1);
  });

  it('should not move when goToStep index is beyond furthest enabled', () => {
    component.currentStepIndex.set(0);
    component.furthestEnabledIndex.set(0);

    component.goToStep('tags');

    expect(component.currentStepIndex()).toBe(0);
  });

  it('should set integrations invalid when skipIntegrations is disabled', () => {
    component.stepValidity.update((state) => ({ ...state, home: true, integrations: true }));

    component.onSkipIntegrationsChange(false);

    expect(component.stepValidity().integrations).toBe(false);
  });

  it('should return early in onSkipIntegrationsChange when home is invalid', () => {
    component.furthestEnabledIndex.set(0);
    component.stepValidity.update((state) => ({ ...state, home: false }));

    component.onSkipIntegrationsChange(true);

    expect(component.furthestEnabledIndex()).toBe(0);
  });

  it('should not redirect on update success when nothing is pending', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');

    updateProjectSuccess$.next();

    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should return false for inactive and incomplete non-skipped step', () => {
    component.currentStepIndex.set(0);
    component.stepValidity.update((state) => ({ ...state, tags: false }));

    expect(component.isStepActive('tags')).toBe(false);
    expect(component.isStepCompleted('tags')).toBe(false);
  });

  it('should keep pending step advance index when error stream emits null', () => {
    component.pendingStepAdvanceIndex.set(3);

    error$.next(null);

    expect(component.pendingStepAdvanceIndex()).toBe(3);
  });

  it('should build create payload with null tags when draft tags are undefined', () => {
    component.projectCreated.set(false);
    component.loading.set(false);
    component.stepValidity.update((state) => ({ ...state, basics: true }));
    component.draft.set({ name: 'New Project', tags: undefined });

    (component as unknown as { submitCreate: () => void }).submitCreate();

    expect(projectsFacade.createProject).toHaveBeenCalledWith(
      expect.objectContaining({ tags: null }),
      'projects.project-create'
    );
  });

  it('should not call update when project id is missing', () => {
    component.projectCreated.set(true);
    component.loading.set(false);
    component.draft.update((current) => ({ ...current, id: undefined }));

    (component as unknown as { submitUpdate: () => void }).submitUpdate();

    expect(projectsFacade.updateProject).not.toHaveBeenCalled();
  });

  it('should build update payload with null tags when draft tags are undefined', () => {
    component.projectCreated.set(true);
    component.loading.set(false);
    component.draft.set({ id: '123', name: 'Updated Project', tags: undefined });

    (component as unknown as { submitUpdate: () => void }).submitUpdate();

    expect(projectsFacade.updateProject).toHaveBeenCalledWith(
      '123',
      expect.objectContaining({ tags: null }),
      'projects.project-update'
    );
  });

  it('should return zero progress when steps collection is empty', () => {
    (component as unknown as { steps: unknown[] }).steps = [];

    expect(component.progress()).toBe(0);
  });

  it('should apply step from query params when valid', () => {
    queryParamMap$.next(convertToParamMap({ step: 'tags' }));

    expect(component.currentStepIndex()).toBe(3);
    expect(component.furthestEnabledIndex()).toBe(3);
  });

  it('should ignore invalid or skipped step params', () => {
    component.skipIntegrations.set(true);
    component.currentStepIndex.set(0);
    queryParamMap$.next(convertToParamMap({ step: 'integrations' }));
    queryParamMap$.next(convertToParamMap({ step: 'unknown' }));

    expect(component.currentStepIndex()).toBe(0);
  });

  it('should update step query params only when different', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    (activatedRoute.snapshot as { queryParamMap: ReturnType<typeof convertToParamMap> }).queryParamMap =
      convertToParamMap({ step: 'home' });

    (component as unknown as { updateStepQueryParam: (stepId: 'home') => void }).updateStepQueryParam('home');
    (component as unknown as { updateStepQueryParam: (stepId: 'tags') => void }).updateStepQueryParam('tags');

    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: { step: 'tags' },
      })
    );
  });
});
