import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideZoneChangeDetection } from '@angular/core';
import { ProjectWizardContactsComponent } from './project-wizard-contacts.component';
import { Project } from '@hcworkspace/fabui/projects/models';

const BASE_PROJECT: Partial<Project> = Object.freeze({});

describe('ProjectWizardContactsComponent', () => {
  async function setup(initialProject: Partial<Project> = BASE_PROJECT) {
    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardContactsComponent,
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

    const fixture = TestBed.createComponent(ProjectWizardContactsComponent);
    const component = fixture.componentInstance;

    const valueSpy = jest.fn<void, [Partial<Project>]>();
    const validitySpy = jest.fn<void, [boolean]>();
    component.valueChange.subscribe(valueSpy);
    component.validityChange.subscribe(validitySpy);

    fixture.componentRef.setInput('project', initialProject);
    fixture.detectChanges();

    return { fixture, component, valueSpy, validitySpy };
  }

  it('is valid on initialisation', async () => {
    const { component, validitySpy } = await setup();

    expect(component.form.valid).toBe(true);
    expect(validitySpy).toHaveBeenLastCalledWith(true);
  });

  it('hydrates contact fields from the project input', async () => {
    const incoming: Partial<Project> = {
      foreman: 'Jamie',
      projectManager: 'Morgan',
      architect: 'Reed Studio',
      generalContractor: 'NorthBuild',
      constructionManager: 'Delta CM',
      superintendent: 'Jess',
      fieldEngineer: 'Devon',
      customerContactPerson: 'Taylor',
      customerEmail: 'taylor@example.com',
      customerPhone: '555-0100',
      shippingContactPerson: 'Alex',
      shippingContactPhone: '555-0101',
    };

    const { fixture, component } = await setup();

    fixture.componentRef.setInput('project', incoming);
    fixture.detectChanges();

    expect(component.form.value).toEqual({
      foreman: 'Jamie',
      projectManager: 'Morgan',
      architect: 'Reed Studio',
      generalContractor: 'NorthBuild',
      constructionManager: 'Delta CM',
      superintendent: 'Jess',
      fieldEngineer: 'Devon',
      customerContactPerson: 'Taylor',
      customerEmail: 'taylor@example.com',
      customerPhone: '555-0100',
      shippingContactPerson: 'Alex',
      shippingContactPhone: '555-0101',
    });
  });

  it('emits mapped partial when contact details change', async () => {
    const { component, valueSpy } = await setup();

    component.form.patchValue({
      foreman: 'Jamie',
      customerEmail: 'taylor@example.com',
    });

    expect(valueSpy).toHaveBeenLastCalledWith({
      foreman: 'Jamie',
      projectManager: undefined,
      architect: undefined,
      generalContractor: undefined,
      constructionManager: undefined,
      superintendent: undefined,
      fieldEngineer: undefined,
      customerContactPerson: undefined,
      customerEmail: 'taylor@example.com',
      customerPhone: undefined,
      shippingContactPerson: undefined,
      shippingContactPhone: undefined,
    });
  });
});
