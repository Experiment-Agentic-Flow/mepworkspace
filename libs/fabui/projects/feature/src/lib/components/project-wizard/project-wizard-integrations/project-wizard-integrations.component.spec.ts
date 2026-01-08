import { TestBed } from '@angular/core/testing';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations.component';
import { Project } from '@hcworkspace/fabui/projects/models';

const BASE_PROJECT: Partial<Project> = Object.freeze({});

describe('ProjectWizardIntegrationsComponent', () => {
  async function setup(initialProject: Partial<Project> = BASE_PROJECT) {
    await TestBed.configureTestingModule({
      imports: [ProjectWizardIntegrationsComponent],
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

  it('initialises form with default values and emits validity', async () => {
    const { component, validitySpy } = await setup();

    expect(component.form.value).toEqual({
      projectSightMode: 'create',
      projectSightPortfolio: null,
      trimbleConnectMode: 'create',
      autoSyncAccess: false,
    });
    expect(validitySpy).toHaveBeenLastCalledWith(true);
  });

  it('patches form when project input changes', async () => {
    const { fixture, component } = await setup();

    fixture.componentRef.setInput('project', {
      projectSightMode: 'link',
      projectSightPortfolio: 'Portfolio A',
      trimbleConnectMode: 'link',
      autoSyncAccess: true,
    });
    fixture.detectChanges();

    expect(component.form.value).toEqual({
      projectSightMode: 'link',
      projectSightPortfolio: 'Portfolio A',
      trimbleConnectMode: 'link',
      autoSyncAccess: true,
    });
  });

  it('emits mapped payload when form changes', async () => {
    const { component, valueSpy } = await setup();

    component.form.patchValue({
      projectSightMode: 'link',
      projectSightPortfolio: 'Portfolio B',
      trimbleConnectMode: 'link',
      autoSyncAccess: true,
    });

    expect(valueSpy).toHaveBeenLastCalledWith({
      projectSightMode: 'link',
      projectSightPortfolio: 'Portfolio B',
      trimbleConnectMode: 'link',
      autoSyncAccess: true,
    });
  });
});
