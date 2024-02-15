import { Component, Input } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormBuilder, FormGroupDirective } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockDirective } from 'ng-mocks';
import { AddressComponent } from './address.component';

describe('AddressComponent', () => {
  let component: AddressComponent;
  let fixture: ComponentFixture<AddressComponent>;

  const formBuilder: FormBuilder = new FormBuilder();

  @Component({ selector: 'mep-country-select', template: '' })
  class CountrySelectStubComponent {
    @Input() currentCountry;
  }

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [AddressComponent, CountrySelectStubComponent, MockDirective(FormGroupDirective)],
        imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
        ],
        providers: [
          FormBuilder,
          { provide: FormBuilder, useFactory: () => formBuilder },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(AddressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
    const component: AddressComponent = fixture.componentInstance;

    expect(component).toBeTruthy();
  });
  describe('addressLine1', () => {
    it('should get addressLine1 value if addressLine1 is defined', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        addressLine1: 'addressLine1',
      });

      tick();
      fixture.detectChanges();

      expect(component.addressLine1).not.toBeNull();
      expect(component.addressLine1).toBe(component.form.get('addressLine1'));
    }));

    it('should return string empty if cannot find addressLine1', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({});
      expect(component.addressLine1).toBe('');
    }));
  });
  describe('addressLine2', () => {
    it('should get addressLine2 value if addressLine2 is defined', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({
        addressLine2: 'addressLine2',
      });

      tick();
      fixture.detectChanges();

      expect(component.addressLine2).not.toBeNull();
      expect(component.addressLine2).toBe(component.form.get('addressLine2'));
    }));

    it('should return string empty if cannot find addressLine2', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({});
      expect(component.addressLine2).toBe('');
    }));
  });
  describe('city', () => {
    it('should get city value if city is defined', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({
        city: 'city',
      });

      tick();
      fixture.detectChanges();

      expect(component.city).not.toBeNull();
      expect(component.city).toBe(component.form.get('city'));
    }));

    it('should return string empty if cannot find city', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({});
      expect(component.city).toBe('');
    }));
  });
  describe('stateProvince', () => {
    it('should get stateProvince value if stateProvince is defined', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({
        stateProvince: 'stateProvince',
      });

      tick();
      fixture.detectChanges();

      expect(component.stateProvince).not.toBeNull();
      expect(component.stateProvince).toBe(component.form.get('stateProvince'));
    }));

    it('should return string empty if cannot find stateProvince', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.form = new FormBuilder().group({});
      expect(component.stateProvince).toBe('');
    }));
  });
  describe('postalCode', () => {
    it('should get postalCode value if postalCode is defined', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({
        postalCode: 'postalCode',
      });

      tick();
      fixture.detectChanges();

      expect(component.postalCode).not.toBeNull();
      expect(component.postalCode).toBe(component.form.get('postalCode'));
    }));

    it('should return string empty if cannot find postalCode', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({});
      expect(component.postalCode).toBe('');
    }));
  });
  describe('country', () => {
    it('should get country value if country is defined', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({
        country: 'country',
      });

      tick();
      fixture.detectChanges();

      expect(component.country).not.toBeNull();
      expect(component.country).toBe(component.form.get('country'));
    }));

    it('should return string empty if cannot find country', fakeAsync(() => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({});
      expect(component.country).toBe('');
    }));
  });
  describe('onSelectedCountryChanged', () => {
    it('should change the country value in the form when country selection changed', fakeAsync(() => {
      const expectedValue = 'DE';
      const testValue = 'DE';

      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({
        country: 'country',
      });

      tick();
      fixture.detectChanges();

      component.onSelectedCountryChanged(testValue);
      tick();
      fixture.detectChanges();

      expect(component.form.get('country').value).toEqual(expectedValue);
    }));

    it('should mark country control as dirty and touched when country selection changed', fakeAsync(() => {
      const country = 'DE';

      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({
        country: 'country',
      });
      component.onSelectedCountryChanged(country);

      tick();
      fixture.detectChanges();

      expect(component.form.get('country').dirty).toBeTruthy();
      expect(component.form.get('country').touched).toBeTruthy();
    }));

    it('should emit selectedCountryChange when country selection changed', fakeAsync(() => {
      const country = 'DE';

      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.form = new FormBuilder().group({
        country: 'country',
      });
      const spyCountryChanged = spyOn(component.selectedCountryChange, 'emit');
      component.onSelectedCountryChanged(country);

      tick();
      fixture.detectChanges();

      expect(spyCountryChanged).toHaveBeenCalledWith(country);
    }));
  });
});
