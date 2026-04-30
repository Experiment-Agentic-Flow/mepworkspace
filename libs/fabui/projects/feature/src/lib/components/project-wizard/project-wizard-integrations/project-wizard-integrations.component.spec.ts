import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsFacade as FabuiProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { ProjectsFacade as SharedProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of, Subject } from 'rxjs';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations.component';

describe('ProjectWizardIntegrationsComponent', () => {
  let component: ProjectWizardIntegrationsComponent;
  let fixture: ComponentFixture<ProjectWizardIntegrationsComponent>;

  const createEvent = (target: EventTarget | object): CustomEvent<InputEvent> =>
    ({ detail: { target } }) as unknown as CustomEvent<InputEvent>;

  let updateProjectSuccessSubject: Subject<{ project: { id?: string; trimbleConnect?: { projectId?: string | null } | null } }>;
  let projectsFacadeMock: Pick<FabuiProjectsFacade, 'tcProjects$' | 'updateProjectSuccess$' | 'getTCProjects'>;
  let sharedProjectsFacadeMock: Pick<SharedProjectsFacade, 'allUserProjects$' | 'loadCustomerProjects'>;

  beforeEach(async () => {
    updateProjectSuccessSubject = new Subject<{ project: { id?: string; trimbleConnect?: { projectId?: string | null } | null } }>();
    projectsFacadeMock = {
      tcProjects$: of([
        { id: 'tc-project-1', name: 'TC Project 1' },
        { id: 'tc-project-2', name: 'TC Project 2' },
      ] as never[]),
      updateProjectSuccess$: updateProjectSuccessSubject.asObservable() as any,
      getTCProjects: jest.fn(),
    };
    sharedProjectsFacadeMock = {
      allUserProjects$: of([] as never[]),
      loadCustomerProjects: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardIntegrationsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        { provide: FabuiProjectsFacade, useValue: projectsFacadeMock },
        { provide: SharedProjectsFacade, useValue: sharedProjectsFacadeMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectWizardIntegrationsComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
    fixture.componentRef.setInput('project', {});
    component = fixture.componentInstance;
    fixture.detectChanges();
    projectsFacadeMock.getTCProjects.mockClear();
    sharedProjectsFacadeMock.loadCustomerProjects.mockClear();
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

  it('should emit trimbleConnect payload when link mode is selected with a linked project', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    const input = document.createElement('input');
    input.checked = true;

    component.onTrimbleConnectModeChange('link', createEvent(input));

    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = 'tc-project-1';
    select.appendChild(option);
    select.value = 'tc-project-1';

    component.onTrimbleConnectLinkedProjectChange(createEvent(select));

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-1', region: '' });
    expect(emitted['trimbleConnectLinkedProjectId']).toBe('tc-project-1');
  });

  it('should emit create mode without trimbleConnect payload when create is selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    const input = document.createElement('input');
    input.checked = true;

    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-1');
    component.onTrimbleConnectModeChange('create', createEvent(input));

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnectMode']).toBe('create');
    expect(emitted['trimbleConnectLinkedProjectId']).toBeNull();
    expect('trimbleConnect' in emitted).toBe(false);
  });

  it('should emit link mode without trimbleConnect payload when no linked project is selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    const input = document.createElement('input');
    input.checked = true;

    component.onTrimbleConnectModeChange('link', createEvent(input));

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnectMode']).toBe('link');
    expect(emitted['trimbleConnectLinkedProjectId']).toBeNull();
    expect('trimbleConnect' in emitted).toBe(false);
  });

  it('should resolve connected trimble project name from shared projects first', () => {
    component.confirmedTrimbleProjectId.set('shared-1');
    component.sharedProjects.set([{ id: 'shared-1', name: 'Shared Project 1' } as never]);
    component.tcProjects.set([{ id: 'shared-1', name: 'TC Project 1' } as never]);

    expect(component.connectedTrimbleProjectName()).toBe('Shared Project 1');
  });

  it('should fallback connected trimble project name to id when no project name match exists', () => {
    component.confirmedTrimbleProjectId.set('unknown-project-id');
    component.sharedProjects.set([] as never[]);
    component.tcProjects.set([] as never[]);

    expect(component.connectedTrimbleProjectName()).toBe('unknown-project-id');
  });

  it('should not emit trimbleConnect payload when link mode has no linked project selected', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = '';
    select.appendChild(option);
    select.value = '';

    component.onTrimbleConnectLinkedProjectChange(createEvent(select));

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect('trimbleConnect' in emitted).toBe(false);
  });

  it('should use selected tc project region in emitted trimble payload when available', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.tcProjects.set([{ id: 'tc-project-2', name: 'TC Project 2', region: 'us-west-2' } as never]);

    const input = document.createElement('input');
    input.checked = true;
    component.onTrimbleConnectModeChange('link', createEvent(input));

    const select = document.createElement('select');
    const option = document.createElement('option');
    option.value = 'tc-project-2';
    select.appendChild(option);
    select.value = 'tc-project-2';
    component.onTrimbleConnectLinkedProjectChange(createEvent(select));

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-2', region: 'us-west-2' });
  });

  it('should switch chooser mode and reset trimble link control on changeTrimbleConnectProject', () => {
    component.form.controls.trimbleConnectMode.setValue('create');
    component.form.controls.trimbleConnectLinkedProjectId.setValue('tc-project-1');

    component.changeTrimbleConnectProject();

    expect(projectsFacadeMock.getTCProjects).toHaveBeenCalledWith('projects.get-tc-projects');
    expect(component.isChoosingTrimbleConnectProject()).toBe(true);
    expect(component.form.controls.trimbleConnectMode.value).toBe('link');
    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBeNull();
  });

  it('should restore confirmed trimble link and emit reverted payload on cancelChangeTrimbleConnectProject', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.confirmedTrimbleProjectId.set('tc-project-1');
    component.form.controls.trimbleConnectMode.setValue('create');
    component.form.controls.trimbleConnectLinkedProjectId.setValue(null);
    component.isChoosingTrimbleConnectProject.set(true);

    component.cancelChangeTrimbleConnectProject();

    expect(component.isChoosingTrimbleConnectProject()).toBe(false);
    expect(component.form.controls.trimbleConnectMode.value).toBe('link');
    expect(component.form.controls.trimbleConnectLinkedProjectId.value).toBe('tc-project-1');
    expect(emitSpy).toHaveBeenCalled();
    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnectLinkedProjectId']).toBe('tc-project-1');
  });

  it('should preserve confirmed trimble region on cancel when tcProjects are unavailable', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');
    component.tcProjects.set([] as never[]);
    fixture.componentRef.setInput('project', {
      id: 'project-1',
      trimbleConnect: { projectId: 'tc-project-1', region: 'us-east-1' },
    });
    fixture.detectChanges();

    component.changeTrimbleConnectProject();
    component.cancelChangeTrimbleConnectProject();

    const emitted = emitSpy.mock.calls.at(-1)?.[0] as Record<string, unknown>;
    expect(emitted['trimbleConnect']).toEqual({ projectId: 'tc-project-1', region: 'us-east-1' });
  });

  it('should update confirmed trimble project id from updateProjectSuccess when ids match', () => {
    fixture.componentRef.setInput('project', { id: 'project-1' });
    fixture.detectChanges();

    updateProjectSuccessSubject.next({
      project: {
        id: 'project-1',
        trimbleConnect: { projectId: 'tc-project-2' },
      },
    });

    expect(component.confirmedTrimbleProjectId()).toBe('tc-project-2');
    expect(component.isChoosingTrimbleConnectProject()).toBe(false);
  });

  it('should ignore updateProjectSuccess when emitted project id is undefined', () => {
    fixture.componentRef.setInput('project', { id: undefined });
    fixture.detectChanges();
    component.confirmedTrimbleProjectId.set('keep-current');

    updateProjectSuccessSubject.next({
      project: {
        id: undefined,
        trimbleConnect: { projectId: 'tc-project-2' },
      },
    });

    expect(component.confirmedTrimbleProjectId()).toBe('keep-current');
  });

  it('should only load tc projects on init when chooser is visible', () => {
    const guardedFixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
    guardedFixture.componentRef.setInput('project', {
      id: 'project-1',
      trimbleConnect: { projectId: 'tc-project-1', region: 'us-east-1' },
    });

    guardedFixture.detectChanges();

    expect(projectsFacadeMock.getTCProjects).not.toHaveBeenCalled();
    expect(sharedProjectsFacadeMock.loadCustomerProjects).not.toHaveBeenCalled();
  });

});
