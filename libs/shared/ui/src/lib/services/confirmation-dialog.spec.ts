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

  it('should ask for confirmation before deleting', fakeAsync(() => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    confirmationDialog.deleteConfirmation();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
  }));

  it('should have a dialog with a cancel and a delete button', () => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    confirmationDialog.deleteConfirmation();

    const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
    expect(confirmSpy).toHaveBeenCalled();
    expect(dialogButtons[0].onClick(null)).toBeFalsy();
    expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
    expect(dialogButtons[1].onClick(null)).toBeTruthy();
  });

  it('should return a promise of true when clicking on the delete button from dialog', (done) => {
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

  it('should return a promise of false when clicking on the cancel button from dialog', (done) => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    const showFunc = {
      show: (): Promise<boolean> => {
        return Promise.resolve(false);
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
