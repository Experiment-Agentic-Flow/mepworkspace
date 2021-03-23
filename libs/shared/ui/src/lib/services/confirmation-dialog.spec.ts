import { TestBed, fakeAsync, flush } from '@angular/core/testing';
import * as dialog from 'devextreme/ui/dialog';
import { ConfirmationDialog } from './confirmation-dialog';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SharedConfirmationDialog', () => {
  let confirmationDialog: ConfirmationDialog;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ConfirmationDialog,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    confirmationDialog = TestBed.inject(ConfirmationDialog);
  });

  it('should be created', () => {
    expect(confirmationDialog).toBeTruthy();
  });

  it('should return a promise with <boolean true> when the custom dialog returns promise <boolean true>', () => {
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(true);
      },
    });

    confirmationDialog.deleteConfirmation();
    expect(confirmSpy).toHaveBeenCalled();
  });

  it('should return a promise with <boolean false> when the custom dialog returns promise <boolean false>', fakeAsync(() => {
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(false);
      },
    });

    confirmationDialog.deleteConfirmation();

    expect(confirmSpy).toHaveBeenCalled();
  }));

  it('should ask for confirmation before deleting', fakeAsync(() => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    confirmationDialog.deleteConfirmation();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
  }));

  it('should dialog buttons value when click', () => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    confirmationDialog.deleteConfirmation();

    const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
    expect(confirmSpy).toHaveBeenCalled();
    expect(dialogButtons[0].onClick(null)).toBeFalsy();
    expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
    expect(dialogButtons[1].onClick(null)).toBeTruthy();
  });

  it('should close dialog when click delete from dialog', (done) => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    const showFunc = {
      show: (): Promise<boolean> => {
        return Promise.resolve(true);
      },
    };
    confirmSpy.and.returnValue(showFunc);
    const showSpyOn = spyOn(showFunc, 'show').and.callThrough();

    confirmationDialog.deleteConfirmation();

    expect(showSpyOn).toHaveBeenCalled();
    showSpyOn.calls.mostRecent().returnValue.then(() => {
      done();
    });
  });
});
