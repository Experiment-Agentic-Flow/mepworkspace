import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations.component';

describe('ProjectWizardIntegrationsComponent', () => {
  let component: ProjectWizardIntegrationsComponent;
  let fixture: ComponentFixture<ProjectWizardIntegrationsComponent>;

  const createEvent = (target: EventTarget | object): CustomEvent<InputEvent> =>
    ({ detail: { target } }) as unknown as CustomEvent<InputEvent>;

  const projectsFacadeMock: Pick<ProjectsFacade, 'tcProjects$'> = {
    tcProjects$: of([
      { id: 'tc-project-1', name: 'TC Project 1' },
      { id: 'tc-project-2', name: 'TC Project 2' },
    ] as never[]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardIntegrationsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection(), { provide: ProjectsFacade, useValue: projectsFacadeMock }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectWizardIntegrationsComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
    fixture.componentRef.setInput('project', {});
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should require Trimble Connect workspace when linking', () => {
    const input = document.createElement('input');
    input.checked = true;
    const event = createEvent(input);

    component.onTrimbleConnectModeChange('link', event);

    const control = component.form.controls.trimbleConnectLinkedProjectId;
    control.setValue(null);
    control.updateValueAndValidity();

    expect(control.hasError('required')).toBe(true);
  });

  it('should require ProjectSight portfolio when creating', () => {
    const input = document.createElement('input');
    input.checked = true;
    const event = createEvent(input);

    component.onProjectSightModeChange('create', event);

    const control = component.form.controls.projectSightPortfolio;
    control.setValue(null);
    control.updateValueAndValidity();

    expect(control.hasError('required')).toBe(true);
  });

  it('should ignore mode changes when unchecked', () => {
    const input = document.createElement('input');
    input.checked = false;
    const event = createEvent(input);

    component.form.controls.trimbleConnectMode.setValue('create');
    component.onTrimbleConnectModeChange('link', event);

    expect(component.form.controls.trimbleConnectMode.value).toBe('create');
  });

  it('should keep existing workspace when select event has no value', () => {
    const event = createEvent({});

    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-100');
    component.onTrimbleConnectLinkedProjectChange(event);

    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBe('tc-project-100');
  });

  it('should build select options with placeholder', () => {
    const options = component.buildSelectOptions('Choose');

    expect(options[0]).toEqual({ label: 'Choose', value: '' });
    expect(options[1]).toEqual({ label: 'TC Project 1', value: 'tc-project-1' });
    expect(options[2]).toEqual({ label: 'TC Project 2', value: 'tc-project-2' });
  });

  it('should require linked project when ProjectSight is linked', () => {
    const input = document.createElement('input');
    input.checked = true;
    const event = createEvent(input);

    component.onProjectSightModeChange('link', event);

    const linkedControl = component.form.controls.projectSightLinkedProjectId;
    linkedControl.setValue(null);
    linkedControl.updateValueAndValidity();
    const portfolioControl = component.form.controls.projectSightPortfolio;
    portfolioControl.setValue(null);
    portfolioControl.updateValueAndValidity();

    expect(linkedControl.hasError('required')).toBe(true);
    expect(portfolioControl.hasError('required')).toBe(false);
  });

  it('should update trimble linked project from select event', () => {
    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = 'tc-project-208';
    option.text = 'TC Project 208';
    select.appendChild(option);
    select.value = 'tc-project-208';
    const event = createEvent(select);

    component.onTrimbleConnectLinkedProjectChange(event);

    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBe('tc-project-208');
    expect(component.form.controls.trimbleConnectLinkedProjectId.dirty).toBe(true);
    expect(component.form.controls.trimbleConnectLinkedProjectId.touched).toBe(true);
  });

  it('should update project sight linked project from select event', () => {
    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = 'ps-project-812';
    option.text = 'PS Project 812';
    select.appendChild(option);
    select.value = 'ps-project-812';
    const event = createEvent(select);

    component.onProjectSightLinkedProjectChange(event);

    expect(component.form.controls.projectSightLinkedProjectId.value).toBe('ps-project-812');
    expect(component.form.controls.projectSightLinkedProjectId.dirty).toBe(true);
    expect(component.form.controls.projectSightLinkedProjectId.touched).toBe(true);
  });

  it('should keep project sight linked project when select event target is not a select', () => {
    component.form.controls.projectSightLinkedProjectId.setValue('ps-project-500');
    const event = createEvent({});

    component.onProjectSightLinkedProjectChange(event);

    expect(component.form.controls.projectSightLinkedProjectId.value).toBe('ps-project-500');
  });

  it('should update auto sync access from checked input', () => {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = true;
    const event = createEvent(input);

    component.onAutoSyncAccessChange(event);

    expect(component.form.controls.autoSyncAccess.value).toBe(true);
    expect(component.form.controls.autoSyncAccess.dirty).toBe(true);
    expect(component.form.controls.autoSyncAccess.touched).toBe(true);
  });

  it('should keep auto sync access when event target is not input', () => {
    component.form.controls.autoSyncAccess.setValue(true);
    const event = createEvent({});

    component.onAutoSyncAccessChange(event);

    expect(component.form.controls.autoSyncAccess.value).toBe(true);
  });

  it('should update project sight portfolio from input event', () => {
    const input = document.createElement('input');
    input.value = 'portfolio-123';
    const event = createEvent(input);

    component.onProjectSightPortfolioChange(event);

    expect(component.form.controls.projectSightPortfolio.value).toBe('portfolio-123');
    expect(component.form.controls.projectSightPortfolio.dirty).toBe(true);
    expect(component.form.controls.projectSightPortfolio.touched).toBe(true);
  });

  it('should keep project sight portfolio when event target is not input', () => {
    component.form.controls.projectSightPortfolio.setValue('portfolio-abc');
    const event = createEvent({});

    component.onProjectSightPortfolioChange(event);

    expect(component.form.controls.projectSightPortfolio.value).toBe('portfolio-abc');
  });

  it('should clear required validator when trimble mode changes to create', () => {
    const input = document.createElement('input');
    input.checked = true;
    const event = createEvent(input);

    component.onTrimbleConnectModeChange('link', event);
    component.form.controls.trimbleConnectLinkedProjectId.setValue(null);
    component.form.controls.trimbleConnectLinkedProjectId.updateValueAndValidity();
    expect(component.form.controls.trimbleConnectLinkedProjectId.hasError('required')).toBe(true);

    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-100');
    component.onTrimbleConnectModeChange('create', event);
    component.form.controls.trimbleConnectLinkedProjectId.updateValueAndValidity();

    expect(component.form.controls.trimbleConnectLinkedProjectId.hasError('required')).toBe(false);
    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBeNull();
  });

  it('should clear linked project and portfolio validators when project sight mode is none', () => {
    const input = document.createElement('input');
    input.checked = true;
    const event = createEvent(input);

    component.onProjectSightModeChange('link', event);
    component.form.controls.projectSightLinkedProjectId.setValue('ps-project-500');
    component.form.controls.projectSightPortfolio.setValue('portfolio-999');

    component.onProjectSightModeChange('none', event);
    component.form.controls.projectSightLinkedProjectId.updateValueAndValidity();
    component.form.controls.projectSightPortfolio.updateValueAndValidity();

    expect(component.form.controls.projectSightLinkedProjectId.hasError('required')).toBe(false);
    expect(component.form.controls.projectSightPortfolio.hasError('required')).toBe(false);
    expect(component.form.controls.projectSightLinkedProjectId.value).toBeNull();
    expect(component.form.controls.projectSightPortfolio.value).toBeNull();
  });
});
