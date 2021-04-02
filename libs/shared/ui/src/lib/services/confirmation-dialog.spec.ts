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

  it('should have a dialog with a cancel and a delete button on delete confirmation dialog', () => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    confirmationDialog.deleteConfirmation();

    const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
    expect(confirmSpy).toHaveBeenCalled();
    expect(dialogButtons[0].onClick(null)).toBeFalsy();
    expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
    expect(dialogButtons[1].onClick(null)).toBeTruthy();
  });

  it('should call the dialog method when a promise of true is used for showing', (done) => {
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

  it('should call the dialog method when a promise of false is used for showing', (done) => {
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

  describe('quitEditConfirmation', () => {
    it('quitEditConfirmation should call custom form with two buttons', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitEditConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons.length).toEqual(2);
    });

    it('quitEditConfirmation should return false on first button click', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitEditConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
    });

    it('quitEditConfirmation should return true on second button click', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitEditConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(dialogButtons[1].onClick(null)).toBeTruthy();
    });

    it('quitEditConfirmation should have modal blue button style on second button', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitEditConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-blue-button' });
    });
  });

  describe('quitCreateConfirmation', () => {
    it('quitCreateConfirmation should call custom form with two buttons', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitCreateConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(confirmSpy).toHaveBeenCalled();
      expect(dialogButtons.length).toEqual(2);
    });

    it('quitCreateConfirmation should return false on first button click', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitCreateConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(dialogButtons[0].onClick(null)).toBeFalsy();
    });

    it('quitCreateConfirmation should return true on second button click', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitCreateConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(dialogButtons[1].onClick(null)).toBeTruthy();
    });

    it('quitCreateConfirmation should have modal blue button style on second button', () => {
      const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

      confirmationDialog.quitCreateConfirmation();

      const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
      expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-blue-button' });
    });
  });


});
