import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { RequestConnectionDialogComponent } from './request-connection-dialog.component';

describe('RequestConnectionDialogComponent', () => {
  let component: RequestConnectionDialogComponent;
  let fixture: ComponentFixture<RequestConnectionDialogComponent>;

  const dialogRefStub = {
    close() {},
  };

  const mockedActiveAccountOptions = [
    { key: 'yes', value: 'Yes' },
    { key: 'no', value: 'No' },
  ];

  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return mockedActiveAccountOptions;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-en'],
      defaultLang: 'en-en',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestConnectionDialogComponent],
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: DialogRef, useFactory: () => dialogRefStub },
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
});
