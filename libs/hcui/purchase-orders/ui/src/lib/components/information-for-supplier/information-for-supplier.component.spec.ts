import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { InformationForSupplierComponent } from './information-for-supplier.component';
import { Input, Component } from '@angular/core';
import { DevExtremeModule } from 'devextreme-angular';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Site } from '@hcworkspace/shared/sites/data-access';

describe('InformationForSupplierComponent', () => {
  let component: InformationForSupplierComponent;
  let fixture: ComponentFixture<InformationForSupplierComponent>;

  const formBuilder: FormBuilder = new FormBuilder();

  const contact: Contact = {
    id: '1',
    firstName: 'Alin',
    lastName: 'Mihai',
    email: 'alin.mihai@yahoo.com',
    phoneNumber: '',
    company: 'dev-rot',
    addressLine1: '',
    addressLine2: '',
    city: '',
    stateProvince: '',
    postalCode: '',
    country: 'DE',
  };

  const site: Site = {
    id: 'Id',
    name: 'Ploiesti',
    addressLine1: 'AddLine1',
    addressLine2: 'AddLine2',
    city: 'City',
    stateProvince: 'Region',
    postalCode: 'Zip',
    country: 'FR',
  };

  @Component({ selector: 'mep-contact-select', template: '' })
  class ContactSelectStubComponent {
    @Input() contacts$;
  }

  @Component({ selector: 'mep-site-select', template: '' })
  class SiteSelectStubComponent {
    @Input() sites;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InformationForSupplierComponent, ContactSelectStubComponent, SiteSelectStubComponent],
      imports: [TranslocoTestingModule, DevExtremeModule, ReactiveFormsModule], //DevextremeTestDoublesModule,
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useValue: formBuilder },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InformationForSupplierComponent);
    component = fixture.componentInstance;
    component.form = formBuilder.group({
      contact: null,
      dateRequired: null,
      site: null,
      externalNotes: '',
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set contact on onSelectedContactChange', fakeAsync(() => {
    const spyOnSetValueForContact = spyOn(component.form.get('contact'), 'setValue');

    component.onSelectedContactChange(contact);
    tick();
    fixture.detectChanges();

    expect(spyOnSetValueForContact).toHaveBeenCalledWith(contact);
  }));

  it('should set site on onSelectedSiteChange', fakeAsync(() => {
    const spyOnSetValueForSite = spyOn(component.form.get('site'), 'setValue');

    component.onSelectedSiteChange(site);
    tick();
    fixture.detectChanges();

    expect(spyOnSetValueForSite).toHaveBeenCalledWith(site);
  }));
});
