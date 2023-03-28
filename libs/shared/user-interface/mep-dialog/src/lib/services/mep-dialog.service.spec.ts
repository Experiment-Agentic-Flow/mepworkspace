import { TestBed } from '@angular/core/testing';
import { MepDialogService } from './mep-dialog.service';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DialogService } from '@ngneat/dialog';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import {
  defaultDeleteConfirmationDialog,
  defaultOkConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
  MEPDialogOptions,
} from '../components/custom-dialog/models/dialog-options';
import { featureScopeName } from '../transloco.scope';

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
        width: options.dialogWidth,
        height: options.dialogHeight,
        minHeight: options.dialogMinHeight,
        data: {
          title: options.title,
          message: options.message,
          primaryButtonText: options.primaryButtonText,
          secondaryButtonText: options.secondaryButtonText,
          isCloseButtonDisabled: options.isCloseDisabled,
          closeButtonTooltipText: options.closeButtonTooltipText
        },
      });
    });
  });

  describe('okConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.okConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: defaultOkConfirmationDialog.dialogWidth,
        height: defaultOkConfirmationDialog.dialogHeight,
        minHeight: defaultOkConfirmationDialog.dialogMinHeight,
        data: {
          title: defaultOkConfirmationDialog.title,
          message: defaultOkConfirmationDialog.message,
          primaryButtonText: translationKey + defaultOkConfirmationDialog.primaryButtonText,
          secondaryButtonText: defaultOkConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultOkConfirmationDialog.isCloseDisabled,
          closeButtonTooltipText: defaultOkConfirmationDialog.closeButtonTooltipText,
        },
      });
    });
  });

  describe('deleteConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.deleteConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: defaultDeleteConfirmationDialog.dialogWidth,
        height: defaultDeleteConfirmationDialog.dialogHeight,
        minHeight: defaultDeleteConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultDeleteConfirmationDialog.title,
          message: defaultDeleteConfirmationDialog.message,
          primaryButtonText: translationKey + defaultDeleteConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultDeleteConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultDeleteConfirmationDialog.isCloseDisabled,
          closeButtonTooltipText: translationKey + defaultDeleteConfirmationDialog.closeButtonTooltipText,
        },
      });
    });
  });

  describe('quitEditingConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.quitEditingConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: defaultQuitEditingConfirmationDialog.dialogWidth,
        height: defaultQuitEditingConfirmationDialog.dialogHeight,
        minHeight: defaultQuitEditingConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultQuitEditingConfirmationDialog.title,
          message: translationKey + defaultQuitEditingConfirmationDialog.message,
          primaryButtonText: translationKey + defaultQuitEditingConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultQuitEditingConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultQuitEditingConfirmationDialog.isCloseDisabled,
          closeButtonTooltipText: translationKey + defaultQuitEditingConfirmationDialog.closeButtonTooltipText
        },
      });
    });
  });

  describe('quitCreatingConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

      mepDialogService.quitCreatingConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: defaultQuitCreatingConfirmationDialog.dialogWidth,
        height: defaultQuitCreatingConfirmationDialog.dialogHeight,
        minHeight: defaultQuitCreatingConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultQuitCreatingConfirmationDialog.title,
          message: translationKey + defaultQuitCreatingConfirmationDialog.message,
          primaryButtonText: translationKey + defaultQuitCreatingConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultQuitCreatingConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultQuitCreatingConfirmationDialog.isCloseDisabled,
          closeButtonTooltipText: translationKey + defaultQuitCreatingConfirmationDialog.closeButtonTooltipText
        },
      });
    });
  });
});
