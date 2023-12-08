import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { MockDirective, MockService } from 'ng-mocks';
import { ReactiveFormsModule } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { using } from 'jasmine-test-cases';
import { RequestConnectionDialogComponent } from './request-connection-dialog.component';
import { DistributorManagementService } from '@hcworkspace/shared/content/distributor/management/data-access';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('RequestConnectionDialogComponent', () => {
  let component: RequestConnectionDialogComponent;
  let fixture: ComponentFixture<RequestConnectionDialogComponent>;

  const dialogRefStub = {
    close() {},
    data: { distributor: <any>{ distributorId: '1', distributorName: 'Test distributor' } },
  };

  const distributorManagementServiceStub = MockService(DistributorManagementService, {
    submitConnectionRequest: () => EMPTY,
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
          }
        }),
        ReactiveFormsModule
      ],
      providers: [
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: DistributorManagementService, useFactory: () => distributorManagementServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestConnectionDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
    const dialogRefSpy = spyOn(dialogRefStub, 'close');

    component.onCancelForm();

    expect(dialogRefSpy).toHaveBeenCalled();
  });

  describe('Form Submission', () => {
    it('should issue submit connection request', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      const submitConnectionRequestSpy = spyOn(distributorManagementService, 'submitConnectionRequest').and.returnValue(
        of({} as any)
      );
      component.onSubmitForm();

      expect(submitConnectionRequestSpy).toHaveBeenCalled();
    });

    it('should show success information when submit connection request was successful', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'submitConnectionRequest').and.returnValue(of({} as any));

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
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

      expect(toastService.success).toHaveBeenCalledWith('Successfully submitted connection request');
    });

    it('should show failure information when submit connection request fails', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'submitConnectionRequest').and.returnValue(
        throwError('Submit connection request error')
      );

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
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

      expect(toastService.error).toHaveBeenCalledWith('Failed to submit connection request');
    });

    it('should close the dialog when submit connection request was successful', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'submitConnectionRequest').and.returnValue(of({} as any));

      const dialogRefSpy = spyOn(dialogRefStub, 'close');

      fixture = TestBed.createComponent(RequestConnectionDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onSubmitForm();
      fixture.detectChanges();

      expect((dialogRefSpy as jasmine.Spy).calls.argsFor(0)).toEqual([true]);
    });
  });

  describe('isSendRequestConnectionDisabled()', () => {
    using
      .cases([null, undefined, '', ' '])
      .it(
        'should not allow sending request connection when the user has active account without account number',
        (accountNumber) => {
          component.activeAccountControl.setValue({ key: 'yes', value: 'Yes' });
          component.accountNumberControl.setValue(accountNumber);

          fixture.detectChanges();

          expect(component.isSendRequestConnectionDisabled).toBeTruthy();
        }
      );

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
      expect(accountNumberLabel.nativeElement.innerText).toEqual(
        'distributorManagement.requestDistributorConnectionDialog.accountNumber'
      );

      const accountNumberInput = fixture.debugElement.query(By.css('#accountNumberInput'));
      expect(accountNumberInput).toBeDefined();
      expect(accountNumberInput.nativeElement.innerText).toEqual('');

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
      expect(noActiveAccountMessage.nativeElement.innerText).toEqual(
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

    it('should hide the progress indicator when submit connection request fails', () => {
      const distributorManagementService = TestBed.inject(DistributorManagementService);
      spyOn(distributorManagementService, 'submitConnectionRequest').and.returnValue(
        throwError('Submit connection request error')
      );

      fixture = TestBed.createComponent(RequestConnectionDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const spinnerStates = [];
      component.showBusy = true;
      spinnerStates.push(component.showBusy);

      component.onSubmitForm();
      fixture.detectChanges();

      spinnerStates.push(component.showBusy);

      expect(spinnerStates).toEqual([true, false]);
    });
  });
});
