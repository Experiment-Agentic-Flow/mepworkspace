import { TestBed } from '@angular/core/testing';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import {
  defaultCancelWarningConfirmationDialog,
  defaultDeleteConfirmationDialog,
  defaultDiscardChangesConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
  MEPDialogOptions,
  defaultDeleteMultipleItemsConfirmationDialog,
} from '../components/custom-dialog/models/dialog-options';
import { featureScopeName } from '../transloco.scope';
import { MepDialogService } from './mep-dialog.service';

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
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        MepDialogService,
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
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');
      const options: MEPDialogOptions = {
        title: 'title',
        message: 'message',
        primaryButtonText: 'primaryButtonText',
        secondaryButtonText: 'secondaryButtonText',
        isCloseDisabled: false,
        dialogWidth: '307px',
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
        useInnerHTML: false,
        wrapperClass: 'wrapperClass',
      };

      mepDialogService.customDialog(options);

      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: options.dialogWidth,
        height: options.dialogHeight,
        minHeight: options.dialogMinHeight,
        data: {
          title: options.title,
          message: options.message,
          icon: undefined,
          primaryButtonText: options.primaryButtonText,
          secondaryButtonText: options.secondaryButtonText,
          isCloseButtonDisabled: options.isCloseDisabled,
          useInnerHTML: options.useInnerHTML,
          wrapperClass: options.wrapperClass,
        },
      });
    });
  });

  describe('deleteConfirmation', () => {
    it('should call open on the dialog service with specific defaults when the options is undefined', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');

      mepDialogService.deleteConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: defaultDeleteConfirmationDialog.dialogWidth,
        height: defaultDeleteConfirmationDialog.dialogHeight,
        minHeight: defaultDeleteConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultDeleteConfirmationDialog.title,
          message: defaultDeleteConfirmationDialog.message,
          icon: undefined,
          primaryButtonText: translationKey + defaultDeleteConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultDeleteConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultDeleteConfirmationDialog.isCloseDisabled,
          useInnerHTML: defaultDeleteConfirmationDialog.useInnerHTML,
          wrapperClass: defaultDeleteConfirmationDialog.wrapperClass,
        },
      });
    });

    it('should call open on the dialog service with the provided options', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');
      const options: MEPDialogOptions = {
        title: 'rawTitle',
        message: 'rawMessage',
        primaryButtonText: 'primaryBtn',
        secondaryButtonText: 'secondaryBtn',
        isCloseDisabled: true,
        dialogWidth: '400px',
        dialogHeight: '250px',
        dialogMinHeight: '120px',
        useInnerHTML: true,
        wrapperClass: 'custom-wrapper',
        icon: 'test-icon',
      };

      mepDialogService.deleteConfirmation(options);

      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: options.dialogWidth,
        height: options.dialogHeight,
        minHeight: options.dialogMinHeight,
        data: {
          title: options.title,
          message: options.message,
          icon: options.icon,
          primaryButtonText: options.primaryButtonText,
          secondaryButtonText: options.secondaryButtonText,
          isCloseButtonDisabled: options.isCloseDisabled,
          useInnerHTML: options.useInnerHTML,
          wrapperClass: options.wrapperClass,
        },
      });
    });
  });

  describe('quitEditingConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');

      mepDialogService.quitEditingConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: defaultQuitEditingConfirmationDialog.dialogWidth,
        height: defaultQuitEditingConfirmationDialog.dialogHeight,
        minHeight: defaultQuitEditingConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultQuitEditingConfirmationDialog.title,
          message: translationKey + defaultQuitEditingConfirmationDialog.message,
          icon: undefined,
          primaryButtonText: translationKey + defaultQuitEditingConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultQuitEditingConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultQuitEditingConfirmationDialog.isCloseDisabled,
          useInnerHTML: defaultQuitEditingConfirmationDialog.useInnerHTML,
          wrapperClass: defaultQuitEditingConfirmationDialog.wrapperClass,
        },
      });
    });
  });

  describe('quitCreatingConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');

      mepDialogService.quitCreatingConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: defaultQuitCreatingConfirmationDialog.dialogWidth,
        height: defaultQuitCreatingConfirmationDialog.dialogHeight,
        minHeight: defaultQuitCreatingConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultQuitCreatingConfirmationDialog.title,
          message: translationKey + defaultQuitCreatingConfirmationDialog.message,
          icon: undefined,
          primaryButtonText: translationKey + defaultQuitCreatingConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultQuitCreatingConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultQuitCreatingConfirmationDialog.isCloseDisabled,
          useInnerHTML: defaultQuitCreatingConfirmationDialog.useInnerHTML,
          wrapperClass: defaultQuitCreatingConfirmationDialog.wrapperClass,
        },
      });
    });
  });

  describe('cancelWarningConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');

      mepDialogService.cancelWarningConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: defaultCancelWarningConfirmationDialog.dialogWidth,
        height: defaultCancelWarningConfirmationDialog.dialogHeight,
        minHeight: defaultCancelWarningConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultCancelWarningConfirmationDialog.title,
          message: translationKey + defaultCancelWarningConfirmationDialog.message,
          icon: undefined,
          primaryButtonText: translationKey + defaultCancelWarningConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultCancelWarningConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultCancelWarningConfirmationDialog.isCloseDisabled,
          useInnerHTML: defaultCancelWarningConfirmationDialog.useInnerHTML,
          wrapperClass: defaultCancelWarningConfirmationDialog.wrapperClass,
        },
      });
    });
  });

  describe('discardChangesConfirmation', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');

      mepDialogService.discardChangesConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: defaultDiscardChangesConfirmationDialog.dialogWidth,
        height: defaultDiscardChangesConfirmationDialog.dialogHeight,
        minHeight: defaultDiscardChangesConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultDiscardChangesConfirmationDialog.title,
          message: translationKey + defaultDiscardChangesConfirmationDialog.message,
          icon: undefined,
          primaryButtonText: translationKey + defaultDiscardChangesConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultDiscardChangesConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultDiscardChangesConfirmationDialog.isCloseDisabled,
          useInnerHTML: defaultDiscardChangesConfirmationDialog.useInnerHTML,
          wrapperClass: defaultCancelWarningConfirmationDialog.wrapperClass,
        },
      });
    });
  });

  describe('defaultDeleteMultipleItemsConfirmationDialog', () => {
    it('should call open on the dialog service with specific defaults', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');

      mepDialogService.deleteMultipleItemsConfirmation();

      const translationKey = `${featureScopeName}.`;
      expect(dialogSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        closeButton: false,
        enableClose: false,
        width: defaultDeleteMultipleItemsConfirmationDialog.dialogWidth,
        height: defaultDeleteMultipleItemsConfirmationDialog.dialogHeight,
        minHeight: defaultDeleteMultipleItemsConfirmationDialog.dialogMinHeight,
        data: {
          title: translationKey + defaultDeleteMultipleItemsConfirmationDialog.title,
          message: translationKey + defaultDeleteMultipleItemsConfirmationDialog.message,
          icon: undefined,
          primaryButtonText: translationKey + defaultDeleteMultipleItemsConfirmationDialog.primaryButtonText,
          secondaryButtonText: translationKey + defaultDeleteMultipleItemsConfirmationDialog.secondaryButtonText,
          isCloseButtonDisabled: defaultDeleteMultipleItemsConfirmationDialog.isCloseDisabled,
          useInnerHTML: defaultDeleteMultipleItemsConfirmationDialog.useInnerHTML,
          wrapperClass: defaultDeleteMultipleItemsConfirmationDialog.wrapperClass,
        },
      });
    });
  });
});
