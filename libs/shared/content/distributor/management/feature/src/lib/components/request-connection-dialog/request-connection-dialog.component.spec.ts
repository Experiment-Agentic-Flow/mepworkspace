import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EMPTY, Subject } from 'rxjs';
import { MockDirective, MockService } from 'ng-mocks';
import { ReactiveFormsModule } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { RequestConnectionDialogComponent } from './request-connection-dialog.component';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';

describe('RequestConnectionDialogComponent', () => {
  let component: RequestConnectionDialogComponent;
  let fixture: ComponentFixture<RequestConnectionDialogComponent>;

  const dialogRefStub = {
    close() {},
    data: { distributor: <any>{ distributorId: '1', distributorName: 'Test distributor' } },
  };

  const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
    createRelationship: () => EMPTY,
    isCreatedRelationshipSuccess$: EMPTY,
    isCreatedRelationshipFailure$: EMPTY,
  });

  const toastServiceStub = MockService(ToastService, {
    success: () => {},
    error: () => {},
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestConnectionDialogComponent, MockDirective(SpinnerDirective)],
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
      providers: [
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestConnectionDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.distributorMessageControl.value).toBeFalsy();
    expect(component.activeAccountControl.value).toBeFalsy();
    expect(component.accountNumberControl.value).toBeFalsy();
  });

  it('should return undefined if the form is undefined', () => {
    component.requestDistributorConnectionForm = undefined;

    expect(component.distributorMessageControl).toEqual(undefined);
    expect(component.accountNumberControl).toEqual(undefined);
    expect(component.activeAccountControl).toEqual(undefined);
  });

  it('should clear account number when the user changes active account option', () => {
    component.accountNumberControl.setValue('temporary account number');

    component.onActiveAccountOptionChanged();

    expect(component.accountNumberControl.value).toEqual('');
  });

  it('should close request connection dialog when the user cancels form', () => {
    const dialogRefSpy = jest.spyOn(dialogRefStub, 'close');

    component.onCancelForm();

    expect(dialogRefSpy).toHaveBeenCalled();
  });

  describe('Form Submission', () => {
    let createRelationship: any;
    let distributorManagementFacade: DistributorManagementFacade;
    let isCreatedRelationshipSuccessSubject: Subject<any>;
    let isCreatedRelationshipFailureSubject: Subject<any>;

    beforeEach(() => {
      distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
      isCreatedRelationshipFailureSubject = new Subject();
      isCreatedRelationshipSuccessSubject = new Subject();

      createRelationship = jest.spyOn(distributorManagementFacade, 'createRelationship');
      distributorManagementFacade.isCreatedRelationshipSuccess$ = isCreatedRelationshipSuccessSubject.asObservable();
      distributorManagementFacade.isCreatedRelationshipFailure$ = isCreatedRelationshipFailureSubject.asObservable();
    });

    it('should call the createRelationship action', () => {
      component.onSubmitForm();
      expect(createRelationship).toHaveBeenCalled();
    });

    it('should show success information when the relationship was successfully created', () => {
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translateObject').mockImplementation((key: any) => {
        if (key === 'distributorManagement.addDistributors.submitRequestSuccess') {
          return <any>'Successfully submitted connection request';
        }

        return <any>'';
      });

      fixture = TestBed.createComponent(RequestConnectionDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSubmitForm();
      fixture.detectChanges();

      isCreatedRelationshipSuccessSubject.next(true);

      expect(toastService.success).toHaveBeenCalledWith('Successfully submitted connection request');
    });

    it('should show failure information when create relationship operation failed', () => {
      const toastService = TestBed.inject(ToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translateObject').mockImplementation((key: any) => {
        if (key === 'distributorManagement.addDistributors.submitRequestFailure') {
          return <any>'Failed to submit connection request';
        }

        return <any>'';
      });

      fixture = TestBed.createComponent(RequestConnectionDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSubmitForm();
      fixture.detectChanges();

      isCreatedRelationshipFailureSubject.next(true);

      expect(toastService.error).toHaveBeenCalledWith('Failed to submit connection request');
    });

    it('should close the dialog when the relationship was successfully created', () => {
      const dialogRefSpy = jest.spyOn(dialogRefStub, 'close');

      fixture = TestBed.createComponent(RequestConnectionDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSubmitForm();
      fixture.detectChanges();

      isCreatedRelationshipSuccessSubject.next(true);

      expect(dialogRefSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('isSendRequestConnectionDisabled()', () => {
    [null, undefined, '', ' '].forEach((accountNumber) => {
      it('should not allow sending request connection when the user has active account without account number', () => {
        component.activeAccountControl.setValue({ key: 'yes', value: 'Yes' });
        component.accountNumberControl.setValue(accountNumber);

        fixture.detectChanges();

        expect(component.isSendRequestConnectionDisabled).toBeTruthy();
      });
    });

    it('should allow sending request connection when the user has active account with account number', () => {
      component.activeAccountControl.setValue({ key: 'yes', value: 'Yes' });
      component.accountNumberControl.setValue('account number example');

      fixture.detectChanges();

      expect(component.isSendRequestConnectionDisabled).toBeFalsy();
    });

    it('should allow sending request connection when the user has not active account', () => {
      component.activeAccountControl.setValue({ key: 'no', value: 'No' });

      fixture.detectChanges();

      expect(component.isSendRequestConnectionDisabled).toBeFalsy();
    });
  });

  describe('active account control', () => {
    it('should show the account number specific label and input when active account option is set to yes', () => {
      component.activeAccountControl.setValue({ key: 'yes', value: 'Yes' });
      fixture.detectChanges();

      const accountNumberLabel = fixture.debugElement.query(By.css('#accountNumberLabel'));
      expect(accountNumberLabel).toBeDefined();
      expect((accountNumberLabel.nativeElement as HTMLLabelElement).textContent).toEqual(
        'distributorManagement.requestDistributorConnectionDialog.accountNumber'
      );

      const accountNumberInput = fixture.debugElement.query(By.css('#accountNumberInput'));
      expect(accountNumberInput).toBeDefined();
      expect(accountNumberInput.nativeElement.textContent).toEqual('');

      const noActiveAccountMessage = fixture.debugElement.query(By.css('#noActiveAccountMessage'));
      expect(noActiveAccountMessage).toBeNull();
    });

      it('should show a general message when active account option is set to no', () => {
        component.activeAccountControl.setValue({ key: 'no', value: 'No' });

        fixture.detectChanges();

        const accountNumberLabel = fixture.debugElement.query(By.css('#accountNumberLabel'));
        expect(accountNumberLabel).toBeNull();

        const accountNumberInput = fixture.debugElement.query(By.css('#accountNumberInput'));
        expect(accountNumberInput).toBeNull();

        const noActiveAccountMessage = fixture.debugElement.query(By.css('#noActiveAccountMessage'));
        expect(noActiveAccountMessage).not.toBeNull();
        expect(noActiveAccountMessage.nativeElement.textContent).toEqual(
          'distributorManagement.requestDistributorConnectionDialog.noActiveAccountMessage'
        );
      });
    });

    describe('progress indicator', () => {
      it('should show the progress indicator with the submit button', () => {
        fixture = TestBed.createComponent(RequestConnectionDialogComponent);
        component = fixture.componentInstance;
        component.showBusy = false;
        fixture.detectChanges();

        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(component.showBusy).toBe(true);
      });

      it('should hide the progress indicator when create relationship operation failed', () => {
        const distributorManagementFacade = TestBed.inject(DistributorManagementFacade);
        const isCreatedRelationshipFailureSubject: Subject<any> = new Subject();

        jest.spyOn(distributorManagementFacade, 'createRelationship');
        distributorManagementFacade.isCreatedRelationshipFailure$ = isCreatedRelationshipFailureSubject.asObservable();

        fixture = TestBed.createComponent(RequestConnectionDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const spinnerStates = [];
        component.showBusy = true;
        spinnerStates.push(component.showBusy);

        component.onSubmitForm();
        fixture.detectChanges();

        isCreatedRelationshipFailureSubject.next(true);
        spinnerStates.push(component.showBusy);

        expect(spinnerStates).toEqual([true, false]);
      });
  });
});
