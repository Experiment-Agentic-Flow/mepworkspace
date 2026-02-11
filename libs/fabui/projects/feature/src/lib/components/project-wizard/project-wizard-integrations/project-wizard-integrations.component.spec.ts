import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideZoneChangeDetection } from '@angular/core';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations.component';
import { Project } from '@hcworkspace/fabui/projects/models';

const BASE_PROJECT: Partial<Project> = Object.freeze({});

function createRadioEvent(checked: boolean): CustomEvent<InputEvent> {
  const input = document.createElement('input');
  input.type = 'radio';
  input.checked = checked;
  return { detail: { target: input } } as unknown as CustomEvent<InputEvent>;
}

function createSelectEvent(value: string): CustomEvent<InputEvent> {
  const select = document.createElement('select');
  select.append(new Option('option', value));
  select.value = value;
  return { detail: { target: select } } as unknown as CustomEvent<InputEvent>;
}

function createTextEvent(value: string): CustomEvent<InputEvent> {
  const input = document.createElement('input');
  input.type = 'text';
  input.value = value;
  return { detail: { target: input } } as unknown as CustomEvent<InputEvent>;
}

async function setup(initialProject: Partial<Project> = BASE_PROJECT) {
  await TestBed.configureTestingModule({
    imports: [
      ProjectWizardIntegrationsComponent,
      TranslocoTestingModule.forRoot({
        langs: { 'en-US': {} },
        translocoConfig: {
          availableLangs: ['en-US'],
          defaultLang: 'en-US',
        },
      }),
    ],
    providers: [
      provideZoneChangeDetection()
    ]
  }).compileComponents();

  const fixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
  const component = fixture.componentInstance;

  const valueSpy = jest.fn<void, [Partial<Project>]>();
  const validitySpy = jest.fn<void, [boolean]>();
  component.valueChange.subscribe(valueSpy);
  component.validityChange.subscribe(validitySpy);

  fixture.componentRef.setInput('project', initialProject);
  fixture.detectChanges();

  return { fixture, component, valueSpy, validitySpy };
}

function extractFormValue(component: ProjectWizardIntegrationsComponent) {
  const {
    projectSightMode,
    projectSightPortfolio,
    trimbleConnectMode,
    autoSyncAccess,
    trimbleConnectLinkedWorkspaceId,
    projectSightLinkedProjectId,
  } = component.form.controls;

  return {
    projectSightMode: projectSightMode.value,
    projectSightPortfolio: projectSightPortfolio.value,
    trimbleConnectMode: trimbleConnectMode.value,
    autoSyncAccess: autoSyncAccess.value,
    trimbleConnectLinkedWorkspaceId: trimbleConnectLinkedWorkspaceId.value,
    projectSightLinkedProjectId: projectSightLinkedProjectId.value,
  };
}

describe('ProjectWizardIntegrationsComponent', () => {
  it('initialises create mode with portfolio required', async () => {
    const { component, validitySpy } = await setup();

    expect(extractFormValue(component)).toEqual({
      projectSightMode: 'create',
      projectSightPortfolio: null,
      trimbleConnectMode: 'create',
      autoSyncAccess: false,
      trimbleConnectLinkedWorkspaceId: null,
      projectSightLinkedProjectId: null,
    });
    expect(component.form.controls.projectSightPortfolio.hasError('required')).toBe(true);
    expect(component.form.valid).toBe(false);
    expect(validitySpy).toHaveBeenLastCalledWith(false);
  });

  it('applies incoming link configuration and drops portfolio value', async () => {
    const { fixture, component } = await setup();

    fixture.componentRef.setInput('project', {
      projectSightMode: 'link',
      projectSightPortfolio: 'Portfolio A',
      trimbleConnectMode: 'link',
      autoSyncAccess: true,
      trimbleConnectLinkedWorkspaceId: 'tc-workspace-100',
      projectSightLinkedProjectId: 'ps-project-500',
    });
    fixture.detectChanges();

    expect(extractFormValue(component)).toEqual({
      projectSightMode: 'link',
      projectSightPortfolio: null,
      trimbleConnectMode: 'link',
      autoSyncAccess: true,
      trimbleConnectLinkedWorkspaceId: 'tc-workspace-100',
      projectSightLinkedProjectId: 'ps-project-500',
    });
    expect(component.form.controls.projectSightLinkedProjectId.valid).toBe(true);
    expect(component.form.controls.trimbleConnectLinkedWorkspaceId.valid).toBe(true);
  });

  it('emits mapped payload when link selections change', async () => {
    const { component, valueSpy } = await setup();

    component.onTrimbleConnectModeChange('link', createRadioEvent(true));
    component.onProjectSightModeChange('link', createRadioEvent(true));
    component.onTrimbleConnectLinkedWorkspaceChange(createSelectEvent('tc-workspace-208'));
    component.onProjectSightLinkedProjectChange(createSelectEvent('ps-project-812'));

    expect(valueSpy.mock.calls.at(-1)?.[0]).toEqual({
      projectSightMode: 'link',
      projectSightPortfolio: undefined,
      trimbleConnectMode: 'link',
      autoSyncAccess: false,
      trimbleConnectLinkedWorkspaceId: 'tc-workspace-208',
      projectSightLinkedProjectId: 'ps-project-812',
    });
  });

  it('requires portfolio when returning to create mode', async () => {
    const { component } = await setup({ projectSightMode: 'link' });

    component.onProjectSightModeChange('create', createRadioEvent(true));

    expect(component.form.controls.projectSightLinkedProjectId.value).toBeNull();
    expect(component.form.controls.projectSightLinkedProjectId.hasError('required')).toBe(false);
    expect(component.form.controls.projectSightPortfolio.hasError('required')).toBe(true);

    component.onProjectSightPortfolioChange(createTextEvent('portfolio-123'));

    expect(component.form.controls.projectSightPortfolio.value).toBe('portfolio-123');
    expect(component.form.controls.projectSightPortfolio.valid).toBe(true);
  });

  it('enforces select requirements while in link mode', async () => {
    const { component } = await setup();

    component.onTrimbleConnectModeChange('link', createRadioEvent(true));
    component.onProjectSightModeChange('link', createRadioEvent(true));

    expect(component.form.controls.trimbleConnectLinkedWorkspaceId.hasError('required')).toBe(true);
    expect(component.form.controls.projectSightLinkedProjectId.hasError('required')).toBe(true);

    component.onTrimbleConnectLinkedWorkspaceChange(createSelectEvent('tc-workspace-100'));
    component.onProjectSightLinkedProjectChange(createSelectEvent('ps-project-500'));

    expect(component.form.controls.trimbleConnectLinkedWorkspaceId.valid).toBe(true);
    expect(component.form.controls.projectSightLinkedProjectId.valid).toBe(true);
  });
});
