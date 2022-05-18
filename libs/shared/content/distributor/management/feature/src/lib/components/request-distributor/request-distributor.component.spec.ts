import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { CountrySelectComponent } from '@hcworkspace/shared/ui';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { RequestDistributorComponent } from './request-distributor.component';

describe('RequestDistributorComponent', () => {
  let component: RequestDistributorComponent;
  let fixture: ComponentFixture<RequestDistributorComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [RequestDistributorComponent, MockComponent(CountrySelectComponent)],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestDistributorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should support form control get methods', () => {
    expect(component.companyNameControl).toBeTruthy();
    expect(component.branchControl).toBeTruthy();
    expect(component.addressControl).toBeTruthy();
    expect(component.cityControl).toBeTruthy();
    expect(component.stateControl).toBeTruthy();
    expect(component.postalCodeControl).toBeTruthy();
    expect(component.countryControl).toBeTruthy();
    expect(component.suppFirstNameControl).toBeTruthy();
    expect(component.suppLastNameControl).toBeTruthy();
    expect(component.suppPhoneControl).toBeTruthy();
    expect(component.suppPhoneExtControl).toBeTruthy();
    expect(component.suppEmailControl).toBeTruthy();
    expect(component.myFirstNameControl).toBeTruthy();
    expect(component.myLastNameControl).toBeTruthy();
    expect(component.myPhoneControl).toBeTruthy();
    expect(component.myPhoneExtControl).toBeTruthy();
    expect(component.myEmailControl).toBeTruthy();
    expect(component.suppAccNoControl).toBeTruthy();
    expect(component.supplierMsgControl).toBeTruthy();
  });

  it('should restrict the country codes', () => {
    const countrySelect = fixture.debugElement.query(By.directive(CountrySelectComponent)).injector.get(CountrySelectComponent);
    expect(countrySelect.restrictedCodes).toEqual("CA,US,GB");
  });

  it('should disable the submit button by default', () => {
    const submitButton = fixture.debugElement.nativeElement.querySelector('#submitButton');
    fixture.detectChanges();
    expect(submitButton.disabled).toBeTruthy();
  });

  it('should enable submit button when required fields are filled in', () => {
    const submitButton = fixture.debugElement.nativeElement.querySelector('#submitButton');
    component.formGroup.patchValue({
      companyName: 'test',
      address: 'test',
      city: 'test',
      state: 'test',
      postalCode: 'test',
      countrySelect: 'test'
    })
    fixture.detectChanges();
    expect(submitButton.disabled).toBeFalsy();
  })
});
