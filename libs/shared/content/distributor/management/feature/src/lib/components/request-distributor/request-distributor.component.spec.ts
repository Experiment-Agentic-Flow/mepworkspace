import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { SharedMepEmailService } from '@hcworkspace/shared-platform-mep-email-data-access';
import { MepEmailModel } from '@hcworkspace/shared-platform-mep-email-model';
import { CountrySelectComponent } from '@hcworkspace/shared/legacy/ui';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';
import { delay } from 'rxjs/operators';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { DISTRIBUTOR_MANAGEMENT_CONFIG, DistributorManagementConfig } from '../../tokens';
import { RequestDistributorComponent } from './request-distributor.component';

describe('RequestDistributorComponent', () => {
  let component: RequestDistributorComponent;
  let fixture: ComponentFixture<RequestDistributorComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const distributorConfig: DistributorManagementConfig = {
    showRelationsAdditionalColumns: false,
    requestSupplierFromAddress: 'noreply@trimble.com',
    requestSupplierFromName: 'Trade Service',
    requestSupplierToAddress: 'supplier-pricing-new-distributor-requests-test-ug@trimble.com',
    requestSupplierToName: 'Supplier To Name',
  };

  const mockCustomerApi = MockService(CustomerApi, {
    customer: signal({ accountName: 'test-company' } as any),
  });

  const mockMepEmailService = MockService(SharedMepEmailService, {
    sendEmail: (emailModel: MepEmailModel) => {
      return of({});
    },
  });

  const mockToastService = MockService(ToastService, {
    success: (message: string) => of({}),
    error: (message: string) => of({}),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        ReactiveFormsModule,
      ],
      declarations: [
        RequestDistributorComponent,
        MockComponent(CountrySelectComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: Router, useFactory: () => MockService(Router) },
        { provide: CustomerApi, useFactory: () => mockCustomerApi },
        { provide: DISTRIBUTOR_MANAGEMENT_CONFIG, useValue: distributorConfig },
        { provide: SharedMepEmailService, useFactory: () => mockMepEmailService },
        { provide: ToastService, useFactory: () => mockToastService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestDistributorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.resetAllMocks();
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
    const countrySelect = fixture.debugElement
      .query(By.directive(CountrySelectComponent))
      .injector.get(CountrySelectComponent);
    expect(countrySelect.restrictedCodes).toEqual('CA,US,GB');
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
      countrySelect: 'test',
    });
    fixture.detectChanges();
    expect(submitButton.disabled).toBeFalsy();
  });

  it('should return the correct country name based on specific codes', () => {
    let countryName = component.lookupCountryName('CA');
    expect(countryName).toEqual('Canada');

    countryName = component.lookupCountryName('US');
    expect(countryName).toEqual('USA');

    countryName = component.lookupCountryName('GB');
    expect(countryName).toEqual('United Kingdom');

    countryName = component.lookupCountryName('XX');
    expect(countryName).toEqual('');
  });

  it('should populate company name from CustomerApi', () => {
    expect(component.companyName).toEqual('test-company');
  });

  describe('Form Submission', () => {
    it('should issue the send email call when the user submits the form', () => {
      const mepEmailService = TestBed.inject(SharedMepEmailService);
      const sendEmailSpy = jest.spyOn(mepEmailService, 'sendEmail').mockReturnValue(of({} as any));

      component.formGroup.patchValue({
        companyName: 'supplier-company',
        branch: 'branch-1',
        address: '123 Main St',
        city: 'Denver',
        state: 'CO',
        postalCode: '80202',
        countrySelect: 'US',
        suppFirstName: 'Sup',
        suppLastName: 'Plier',
        suppPhone: '555-1000',
        suppPhoneExt: '12',
        suppEmail: 'supplier@example.com',
        myFirstName: 'My',
        myLastName: 'Contact',
        myPhone: '555-2000',
        myPhoneExt: '34',
        myEmail: 'me@example.com',
        suppAccNo: 'ACC-123',
        supplierMsg: 'Please contact me',
      });

      component.onSubmitForm();

      expect(sendEmailSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fromAddress: distributorConfig.requestSupplierFromAddress,
          fromName: distributorConfig.requestSupplierFromName,
          toAddress: distributorConfig.requestSupplierToAddress,
          toName: distributorConfig.requestSupplierToName,
        })
      );
    });

    it('should show the success toast when email has been sent successfully', () => {
      const mepEmailService = TestBed.inject(SharedMepEmailService);
      jest.spyOn(mepEmailService, 'sendEmail').mockReturnValue(of({} as any));
      
      const toastService = TestBed.inject(ToastService);
      const toastSuccessSpy = jest.spyOn(toastService, 'success');

      component.onSubmitForm();

      expect(toastSuccessSpy).toHaveBeenCalled();
    });

    it('should show the error toast when email has NOT been sent successfully', () => {
      const mepEmailService = TestBed.inject(SharedMepEmailService);
      jest.spyOn(mepEmailService, 'sendEmail').mockReturnValue(throwError(() => new Error('error')));

      const toastService = TestBed.inject(ToastService);
      const toastErrorSpy = jest.spyOn(toastService, 'error');

      component.onSubmitForm();

      expect(toastErrorSpy).toHaveBeenCalled();
    });

    it('should redirect user to add supplier page when email has been sent successfully', () => {
      const mepEmailService = TestBed.inject(SharedMepEmailService);
      jest.spyOn(mepEmailService, 'sendEmail').mockReturnValue(of({} as any));

      const router = TestBed.inject(Router);
      const navigateSpy = jest.spyOn(router, 'navigate');

      component.onSubmitForm();
      expect(navigateSpy).toHaveBeenCalledWith(['/mydistributors/add']);
    });

    it('should show the busy indicator until the form has successfully submitted', fakeAsync(() => {
      const spinnerStates = [];

      const mepEmailService = TestBed.inject(SharedMepEmailService);
      jest.spyOn(mepEmailService, 'sendEmail').mockReturnValue(of({}).pipe(delay(10)));

      component.onSubmitForm();
      fixture.detectChanges();

      let spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      spinnerStates.push(spinner.mepSpinner);
      tick(100);
      fixture.detectChanges();

      spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      spinnerStates.push(spinner.mepSpinner);

      expect(spinnerStates).toEqual([true, false]);
    }));

    it('should hide the busy indicator when email has NOT been sent successfully', () => {
      const mepEmailService = TestBed.inject(SharedMepEmailService);
      jest.spyOn(mepEmailService, 'sendEmail').mockReturnValue(throwError(()=> new Error('error')));

      component.onSubmitForm();
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toBeFalsy();
    });
  });
});
