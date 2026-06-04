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
  MEPDialogResult,
} from '../components/custom-dialog/models/dialog-options';
import { featureScopeName } from '../transloco.scope';
import { MepDialogService } from './mep-dialog.service';
import { of } from 'rxjs';

describe('MepDialogService', () => {
  let mepDialogService: MepDialogService;

  const translocoService = <any>{
    translate(value: any) {
      return value;
    },
  };

  const dialogServiceStub = <any>{
    open() {
      return { afterClosed$: of(MEPDialogResult.Primary) };
    },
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
    afterEach(() => {
      localStorage.clear();
    });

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

    it('should return an observable that emits true without opening dialog when dontShowAgain is true', (done) => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');
      const storageKey = 'test-dialog-key';
      localStorage.setItem(storageKey, 'true');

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
        doNotShowAgainOptions: {
          key: storageKey,
        },
      };

      const result = mepDialogService.customDialog(options);

      result.afterClosed$.subscribe({
        next: (value) => {
          expect(value).toBe(true);
          expect(dialogSpy).not.toHaveBeenCalled();
          done();
        },
        error: done.fail,
      });
    });

    it('should return an observable that emits true when the dialog result is Primary', (done) => {
      const options: MEPDialogOptions = {
        title: 'title', message: 'message', primaryButtonText: 'primaryButtonText',
        secondaryButtonText: 'secondaryButtonText', isCloseDisabled: false,
        dialogWidth: '307px', dialogHeight: 'auto', dialogMinHeight: '120px',
        useInnerHTML: false, wrapperClass: 'wrapperClass',
      };

      mepDialogService.customDialog(options).afterClosed$.subscribe({
        next: (value) => { expect(value).toBe(true); done(); },
        error: done.fail,
      });
    });
  });

  describe('customDialogWithMultipleResults', () => {
    afterEach(() => {
      localStorage.clear();
    });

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

      mepDialogService.customDialogWithMultipleResults(options);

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

    it('should return an observable that emits MEPDialogResult.Primary without opening dialog when dontShowAgain is true', (done) => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');
      const storageKey = 'test-multi-result-key';
      localStorage.setItem(storageKey, 'true');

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
        doNotShowAgainOptions: {
          key: storageKey,
        },
      };

      const result = mepDialogService.customDialogWithMultipleResults(options);

      result.afterClosed$.subscribe({
        next: (value) => {
          expect(value).toBe(MEPDialogResult.Primary);
          expect(dialogSpy).not.toHaveBeenCalled();
          done();
        },
        error: done.fail,
      });
    });

    it('should open dialog when dontShowAgain key is present but set to false', () => {
      const dialogSpy = jest.spyOn(dialogServiceStub, 'open');
      const storageKey = 'test-multi-result-key';
      localStorage.setItem(storageKey, 'false');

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
        doNotShowAgainOptions: {
          key: storageKey,
        },
      };

      mepDialogService.customDialogWithMultipleResults(options);

      expect(dialogSpy).toHaveBeenCalled();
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

    it('should return an observable that emits true when the dialog result is Primary (default options)', (done) => {
      mepDialogService.deleteConfirmation().afterClosed$.subscribe({
        next: (value) => { expect(value).toBe(true); done(); },
        error: done.fail,
      });
    });

    it('should return an observable that emits true when the dialog result is Primary (provided options)', (done) => {
      const options: MEPDialogOptions = {
        title: 'title', message: 'message', primaryButtonText: 'primaryButtonText',
        secondaryButtonText: 'secondaryButtonText', isCloseDisabled: false,
        dialogWidth: '307px', dialogHeight: 'auto', dialogMinHeight: '120px',
        useInnerHTML: false, wrapperClass: 'wrapperClass',
      };

      mepDialogService.deleteConfirmation(options).afterClosed$.subscribe({
        next: (value) => { expect(value).toBe(true); done(); },
        error: done.fail,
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

    it('should return an observable that emits true when the dialog result is Primary', (done) => {
      mepDialogService.quitEditingConfirmation().afterClosed$.subscribe({
        next: (value) => { expect(value).toBe(true); done(); },
        error: done.fail,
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

    it('should return an observable that emits true when the dialog result is Primary', (done) => {
      mepDialogService.quitCreatingConfirmation().afterClosed$.subscribe({
        next: (value) => { expect(value).toBe(true); done(); },
        error: done.fail,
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

    it('should return an observable that emits true when the dialog result is Primary', (done) => {
      mepDialogService.cancelWarningConfirmation().afterClosed$.subscribe({
        next: (value) => { expect(value).toBe(true); done(); },
        error: done.fail,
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

    it('should return an observable that emits true when the dialog result is Primary', (done) => {
      mepDialogService.discardChangesConfirmation().afterClosed$.subscribe({
        next: (value) => { expect(value).toBe(true); done(); },
        error: done.fail,
      });
    });
  });
});
