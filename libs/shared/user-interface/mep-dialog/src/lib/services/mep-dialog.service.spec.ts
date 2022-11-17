import { TestBed } from '@angular/core/testing';
import { MepDialogService } from './mep-dialog.service';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DialogService } from '@ngneat/dialog';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import { MEPDialogOptions } from '../components/custom-dialog/models/dialog-options';

describe('MepDialogService', () => {
  let mepDialogService: MepDialogService;

  const translocoService = <any>{
    translate(value: any) {
      return value;
    },
  };

  const dialogServiceStub = <any>{
    open() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        MepDialogService,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: TranslocoService, useFactory: () => translocoService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    mepDialogService = TestBed.inject(MepDialogService);
  });

  it('should be created', () => {
    expect(mepDialogService).toBeTruthy();
  });

  describe('customDialog', () => {
    it('should call open on the dialog service with given options', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const options: MEPDialogOptions = {
        title: 'title',
        message: 'message',
        primaryButtonText: 'primaryButtonText',
        secondaryButtonText: 'secondaryButtonText',
        isCloseDisabled: false,
        dialogWidth: '307px',
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
      };

      mepDialogService.customDialog(options);

      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '307px',
        height: 'auto',
        minHeight: '120px',
        data: {
          title: 'title',
          message: 'message',
          primaryButtonText: 'primaryButtonText',
          secondaryButtonText: 'secondaryButtonText',
          isCloseButtonDisabled: false,
        },
      });
    });
  });

  describe('okConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.okConfirmation();

      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '307px',
        height: 'auto',
        minHeight: '120px',
        data: {
          title: null,
          message: undefined,
          primaryButtonText: 'ok',
          secondaryButtonText: null,
          isCloseButtonDisabled: false,
        },
      });
    });
  });

  describe('deleteConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.deleteConfirmation();

      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '307px',
        height: 'auto',
        minHeight: '120px',
        data: {
          title: 'permanentlyDeleteItem',
          message: undefined,
          primaryButtonText: 'yesDelete',
          secondaryButtonText: 'cancelButton',
          isCloseButtonDisabled: false,
        },
      });
    });
  });

  describe('quitEditingConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.quitEditingConfirmation();

      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '307px',
        height: '162px',
        minHeight: '162px',
        data: {
          title: 'quitEdit',
          message: 'warningQuit',
          primaryButtonText: 'yesQuit',
          secondaryButtonText: 'keepEditing',
          isCloseButtonDisabled: false,
        },
      });
    });
  });

  describe('quitCreatingConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.quitCreatingConfirmation();

      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '307px',
        height: '162px',
        minHeight: '162px',
        data: {
          title: 'quitCreate',
          message: 'warningQuit',
          primaryButtonText: 'yesQuit',
          secondaryButtonText: 'keepCreating',
          isCloseButtonDisabled: false,
        },
      });
    });
  });
});
