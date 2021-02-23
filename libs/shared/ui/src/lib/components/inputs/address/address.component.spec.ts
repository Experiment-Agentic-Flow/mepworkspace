import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { AddressComponent } from './address.component';

describe('AddressComponent', () => {
  let component: AddressComponent;
  let fixture: ComponentFixture<AddressComponent>;

  const mockAddress = {
    // Mocking input element from within ng-template which the test bed is having trouble accessing
    nativeElement: {
      focus: () => {},
    },
  };
  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AddressComponent],
      providers: [FormBuilder, { provide: FormBuilder, useFactory: () => formBuilder }],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Post-Constructor tests', () => {
    it('should create', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      expect(component).toBeTruthy();
    });

    it('should get addressLine1 if addressLine1 is defined', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      component.form = new FormBuilder().group({
        addressLine1: 'addressLine1',
      });

      fixture.detectChanges();

      expect(component.addressLine1).toBe(component.form.get('addressLine1'));
    });

    it('should return null if cannot find addressLine1', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.address = mockAddress;

      component.form = new FormBuilder().group({});
      expect(component.addressLine1).toBeNull();
    });

    it('should get addressLine2 if addressLine2 is defined', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      component.form = new FormBuilder().group({
        addressLine2: 'addressLine2',
      });

      fixture.detectChanges();

      expect(component.addressLine2).toBe(component.form.get('addressLine2'));
    });

    it('should return null if cannot find addressLine2', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.address = mockAddress;

      component.form = new FormBuilder().group({});
      expect(component.addressLine2).toBeNull();
    });

    it('should get city if city is defined', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      component.form = new FormBuilder().group({
        city: 'city',
      });

      fixture.detectChanges();

      expect(component.city).toBe(component.form.get('city'));
    });

    it('should return null if cannot find city', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.address = mockAddress;

      component.form = new FormBuilder().group({});
      expect(component.city).toBeNull();
    });

    it('should get stateProvince if stateProvince is defined', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      component.form = new FormBuilder().group({
        stateProvince: 'stateProvince',
      });

      fixture.detectChanges();

      expect(component.stateProvince).toBe(component.form.get('stateProvince'));
    });

    it('should return null if cannot find stateProvince', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.address = mockAddress;

      component.form = new FormBuilder().group({});
      expect(component.stateProvince).toBeNull();
    });

    it('should get postalCode if postalCode is defined', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      component.form = new FormBuilder().group({
        postalCode: 'postalCode',
      });

      fixture.detectChanges();

      expect(component.postalCode).toBe(component.form.get('postalCode'));
    });

    it('should return null if cannot find postalCode', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.address = mockAddress;

      component.form = new FormBuilder().group({});
      expect(component.postalCode).toBeNull();
    });

    it('should get country if country is defined', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      component.form = new FormBuilder().group({
        country: 'country',
      });

      fixture.detectChanges();

      expect(component.country).toBe(component.form.get('country'));
    });

    it('should return null if cannot find country', () => {
      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;

      component.address = mockAddress;

      component.form = new FormBuilder().group({});
      expect(component.country).toBeNull();
    });

    it('should change the country value in the form when country selection changed', () => {
      const expectedValue = 'DE';
      const testValue = 'DE';

      const fixture: ComponentFixture<AddressComponent> = TestBed.createComponent(AddressComponent);
      const component: AddressComponent = fixture.componentInstance;
      component.address = mockAddress;
      component.form = new FormBuilder().group({
        country: 'country',
      });

      fixture.detectChanges();

      component.onSelectedCountryChanged(testValue);
      fixture.detectChanges();

      expect(component.form.get('country').value).toEqual(expectedValue);
    });
  });
});
