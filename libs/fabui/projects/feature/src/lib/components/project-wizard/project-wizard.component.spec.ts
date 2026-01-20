import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ProjectWizardComponent } from './project-wizard.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { BehaviorSubject, Subject } from 'rxjs';

class ProjectsFacadeMock {
  readonly loadingSubject = new BehaviorSubject<boolean>(false);
  readonly errorSubject = new BehaviorSubject<HttpErrorResponse | null>(null);
  readonly createProjectSuccessSubject = new Subject<void>();

  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();
  readonly createProjectSuccess$ = this.createProjectSuccessSubject.asObservable();

  readonly createProject = jest.fn();
}

describe('ProjectWizardComponent', () => {
  let facade: ProjectsFacadeMock;

  beforeEach(async () => {
    facade = new ProjectsFacadeMock();

    await TestBed.configureTestingModule({
      imports: [ProjectWizardComponent],
      providers: [{ provide: ProjectsFacade, useValue: facade },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  afterEach(() => {
    facade.createProject.mockReset();
  });

  function createComponent(): ProjectWizardComponent {
    const fixture = TestBed.createComponent(ProjectWizardComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('should create with home step as the starting step and allow advancing once valid', () => {
    const component = createComponent();

    expect(component.currentStep().id).toEqual('home');
    expect(component.isFirstStep()).toBe(true);
    expect(component.canAdvance()).toBe(true);
  });

  it('should advance to integrations when home step is valid and integrations are included', () => {
    const component = createComponent();

    component.onStepValidityChange('home', true);
    component.next();

    expect(component.currentStep().id).toEqual('integrations');
  });

  it('should skip integrations when configured to skip them', () => {
    const component = createComponent();

    component.onStepValidityChange('home', true);
    component.onSkipIntegrationsChange(true);
    component.next();

    expect(component.skipIntegrations()).toBe(true);
    expect(component.currentStep().id).toEqual('basics');
    expect(component.stepValidity().integrations).toBe(true);
  });

  it('should require ProjectSight integrations step when not skipped', () => {
    const component = createComponent();

    component.onStepValidityChange('home', true);
    component.next();

    expect(component.currentStep().id).toEqual('integrations');
    expect(component.canAdvance()).toBe(false);

    component.onStepValidityChange('integrations', true);
    expect(component.canAdvance()).toBe(true);
  });

  it('should dispatch project creation when submitting a valid wizard', () => {
    const component = createComponent();
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: true,
      location: true,
      contacts: true,
    });

    const originalTags = ['alpha', 'beta'];
    component.draft.set({ name: 'Demo Project', tags: originalTags });

    component.submit();

    expect(facade.createProject).toHaveBeenCalledTimes(1);
    const payload = facade.createProject.mock.calls[0][0];
    expect(payload).toMatchObject({ name: 'Demo Project', tags: ['alpha', 'beta'] });
    expect(payload.tags).not.toBe(originalTags);

    consoleSpy.mockRestore();
  });

  it('should reset the wizard when a project is created successfully', () => {
    const component = createComponent();

    component.stepValidity.set({
      home: true,
      integrations: true,
      basics: true,
      tags: true,
      location: true,
      contacts: true,
    });
    component.currentStepIndex.set(3);
    component.skipIntegrations.set(true);
    component.draft.set({ name: 'Temp' });

    facade.createProjectSuccessSubject.next();

    expect(component.currentStepIndex()).toBe(0);
    expect(component.skipIntegrations()).toBe(false);
    expect(component.stepValidity()).toEqual({
      home: true,
      integrations: false,
      basics: false,
      tags: false,
      location: false,
      contacts: false,
    });
    expect(component.draft()).toEqual({
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Medium,
      tags: [],
      autoSyncAccess: false,
      projectSightMode: 'create',
      trimbleConnectMode: 'create',
    });
  });

  it('should surface API errors as wizard messages', () => {
    const component = createComponent();
    const error = new HttpErrorResponse({ status: 400, statusText: 'Bad Request' });

    facade.errorSubject.next(error);

    expect(component.wizardMessage()).toEqual(
      expect.objectContaining({
        type: 'error',
        title: 'Oops! Something went wrong.',
      })
    );
  });
});
