import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideZoneChangeDetection } from '@angular/core';
import { ProjectWizardLocationComponent } from './project-wizard-location.component';
import { Project } from '@hcworkspace/fabui/projects/models';

const BASE_PROJECT: Partial<Project> = Object.freeze({});

describe('ProjectWizardLocationComponent', () => {
  async function setup(initialProject: Partial<Project> = BASE_PROJECT) {
    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardLocationComponent,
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

    const fixture = TestBed.createComponent(ProjectWizardLocationComponent);
    const component = fixture.componentInstance;

    const valueSpy = jest.fn<void, [Partial<Project>]>();
    const validitySpy = jest.fn<void, [boolean]>();
    component.valueChange.subscribe(valueSpy);
    component.validityChange.subscribe(validitySpy);

    fixture.componentRef.setInput('project', initialProject);
    fixture.detectChanges();

    return { fixture, component, valueSpy, validitySpy };
  }

  it('starts invalid until required fields are provided', async () => {
    const { component, validitySpy } = await setup();

    expect(component.form.valid).toBe(false);
    expect(validitySpy).toHaveBeenLastCalledWith(false);
  });

  it('hydrates project draft into the form', async () => {
    const incoming: Partial<Project> = {
      location: 'Main Campus',
      locationRegion: 'Central',
      addressLine1: '100 Industrial Way',
      addressLine2: 'Suite 200',
      city: 'Portland',
      state: 'OR',
      postalCode: '97201',
      shippingStreetAddress: 'Dock 4',
      shippingCity: 'Portland',
      shippingProvinceState: 'OR',
      shippingPostalCode: '97202',
      shippingCountry: 'USA',
      shippingSpecialInstructions: 'Deliver before noon',
    };

    const { fixture, component } = await setup();

    fixture.componentRef.setInput('project', incoming);
    fixture.detectChanges();

    expect(component.form.value).toEqual({
      location: 'Main Campus',
      locationRegion: 'Central',
      addressLine1: '100 Industrial Way',
      addressLine2: 'Suite 200',
      city: 'Portland',
      state: 'OR',
      postalCode: '97201',
      shippingStreetAddress: 'Dock 4',
      shippingCity: 'Portland',
      shippingProvinceState: 'OR',
      shippingPostalCode: '97202',
      shippingCountry: 'USA',
      shippingSpecialInstructions: 'Deliver before noon',
    });
  });

  it('emits mapped payload once required fields are filled', async () => {
    const { component, valueSpy, validitySpy } = await setup();

    component.form.patchValue({
      location: 'Plant 7',
      addressLine1: '500 Fabrication Rd',
      city: 'Denver',
      state: 'CO',
      postalCode: '80202',
    });

    expect(component.form.valid).toBe(true);
    expect(validitySpy).toHaveBeenLastCalledWith(true);
    expect(valueSpy).toHaveBeenLastCalledWith({
      location: 'Plant 7',
      locationRegion: undefined,
      addressLine1: '500 Fabrication Rd',
      addressLine2: undefined,
      city: 'Denver',
      state: 'CO',
      postalCode: '80202',
      shippingStreetAddress: undefined,
      shippingCity: undefined,
      shippingProvinceState: undefined,
      shippingPostalCode: undefined,
      shippingCountry: undefined,
      shippingSpecialInstructions: undefined,
    });
  });
});
