import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideZoneChangeDetection } from '@angular/core';
import { ProjectWizardBasicsComponent } from './project-wizard-basics.component';
import { ProjectPriority, ProjectStatus, Project, TDateISO } from '@hcworkspace/fabui/projects/models';

const BASE_PROJECT: Partial<Project> = Object.freeze({});

function iso(date: string): TDateISO {
  return date as TDateISO;
}

describe('ProjectWizardBasicsComponent', () => {
  async function setup(initialProject: Partial<Project> = BASE_PROJECT) {
    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardBasicsComponent,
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

    const fixture = TestBed.createComponent(ProjectWizardBasicsComponent);
    const component = fixture.componentInstance;

    const valueSpy = jest.fn<void, [Partial<Project>]>();
    const validitySpy = jest.fn<void, [boolean]>();
    component.valueChange.subscribe(valueSpy);
    component.validityChange.subscribe(validitySpy);

    fixture.componentRef.setInput('project', initialProject);
    fixture.detectChanges();

    return { fixture, component, valueSpy, validitySpy };
  }

  it('starts with defaults and reports invalid form', async () => {
    const { component, validitySpy } = await setup();

    expect(component.form.controls.name.value).toBe('');
    expect(component.form.controls.startDate.value).toBeNull();
    expect(component.projectNumber()).toBeUndefined();
    expect(validitySpy).toHaveBeenLastCalledWith(false);
  });

  it('patches provided project data', async () => {
    const hydratedProject: Partial<Project> = {
      name: 'Falcon Heights',
      prefix: 'FAB',
      sequence: '0001',
      suffix: 'MN',
      description: 'High rise fabrication',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      startDate: iso('2025-01-15'),
      endDate: iso('2025-12-20'),
      projectType: 'Mechanical',
      materialType: 'Stainless',
      budget: 1250000,
    };

    const { component, fixture } = await setup();

    fixture.componentRef.setInput('project', hydratedProject);
    fixture.detectChanges();
    expect(component.form.value).toEqual({
      name: 'Falcon Heights',
      prefix: 'FAB',
      sequence: '0001',
      suffix: 'MN',
      description: 'High rise fabrication',
      status: ProjectStatus.Active,
      priority: ProjectPriority.High,
      startDate: iso('2025-01-15'),
      endDate: iso('2025-12-20'),
      projectType: 'Mechanical',
      materialType: 'Stainless',
      budget: 1250000,
    });
    const projectNumber = (component as any).composeProjectNumber(component.form.value);
    expect(projectNumber).toBe('FAB-0001-MN');
  });

  it('emits mapped payload when fields change', async () => {
    const { component, fixture, valueSpy } = await setup();

    component.form.patchValue({
      name: 'Sky Tower',
      prefix: 'ST',
      sequence: '42',
      suffix: 'NY',
      startDate: iso('2024-03-01'),
      priority: ProjectPriority.Critical,
      budget: 980000,
    });

    expect(valueSpy).toHaveBeenLastCalledWith({
      name: 'Sky Tower',
      prefix: 'ST',
      sequence: '42',
      suffix: 'NY',
      number: 'ST-42-NY',
      description: undefined,
      status: ProjectStatus.Planning,
      priority: ProjectPriority.Critical,
      startDate: iso('2024-03-01'),
      endDate: undefined,
      projectType: undefined,
      materialType: undefined,
      budget: 980000,
    });
  });
});
