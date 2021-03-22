import { TestBed, fakeAsync, flush } from '@angular/core/testing';
import * as dialog from 'devextreme/ui/dialog';
import { SharedConfirmationDialog } from './shared-confirmation-dialog';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('SharedConfirmationDialog', () => {
  let service: SharedConfirmationDialog;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        SharedConfirmationDialog,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    service = TestBed.inject(SharedConfirmationDialog);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should be created custom dialog with result false', () => {
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(true);
      },
    });

    service.deleteConfirmation();
    expect(confirmSpy).toHaveBeenCalled();
  });

  it('should be created custom dialog with result true', fakeAsync(() => {
    const confirmSpy = spyOn(dialog, 'custom').and.returnValue({
      show() {
        return Promise.resolve(true);
      },
    });

    service.deleteConfirmation();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
  }));

  it('should ask for confirmation before deleting', fakeAsync(() => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    service.deleteConfirmation();
    flush();

    expect(confirmSpy).toHaveBeenCalled();
  }));

  it('should delete when click remove from dialog', (done) => {
    const confirmSpy = spyOn(dialog, 'custom').and.callThrough();

    service.deleteConfirmation();

    const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
    expect(confirmSpy).toHaveBeenCalled();
    expect(dialogButtons[0].onClick(null)).toBeFalsy();
    expect(dialogButtons[1].elementAttr).toEqual({ class: 'modal-delete-button' });
    expect(dialogButtons[1].onClick(null)).toBeTruthy();

    const showFunc = {
      show: (): Promise<boolean> => {
        return Promise.resolve(true);
      },
    };
    confirmSpy.and.returnValue(showFunc);
    const showSpyOn = spyOn(showFunc, 'show').and.callThrough();

    service.deleteConfirmation();

    expect(showSpyOn).toHaveBeenCalled();
    showSpyOn.calls.mostRecent().returnValue.then(() => {
      done();
    });
  });
});
