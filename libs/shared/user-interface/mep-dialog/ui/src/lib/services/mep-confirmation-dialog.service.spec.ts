import { TestBed, fakeAsync, flush } from '@angular/core/testing';
import { MepConfirmationDialogService } from './mep-confirmation-dialog.service';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DialogService } from '@ngneat/dialog';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import { using } from 'jasmine-test-cases';

describe('MepConfirmationDialogService', () => {
  let confirmationDialog: MepConfirmationDialogService;

  const translocoService = <any>{
    getActiveLang() {},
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
        MepConfirmationDialogService,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: TranslocoService, useFactory: () => translocoService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    confirmationDialog = TestBed.inject(MepConfirmationDialogService);
  });

  it('should be created', () => {
    expect(confirmationDialog).toBeTruthy();
  });

  describe('okConfirmation', () => {
    using
      .cases(
        ['de', false],
        ['de', true],
        ['en-gb', false],
        ['en-gb', true],
        ['en-us', false],
        ['en-us', true],
        ['fr', false],
        ['fr', true]
      )
      .it(
        'should call open on the dialog service with specific defaults',
        fakeAsync((activeLanguage: any, canClose: any) => {
          const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
          const languageSpy = spyOn(translocoService, 'getActiveLang').and.returnValue(activeLanguage);

          confirmationDialog.okConfirmation('message', canClose);
          flush();

          expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
            enableClose: false,
            width: '307px',
            height: 'auto',
            minHeight: '120px',
            data: {
              title: null,
              message: 'message',
              primaryButtonText: 'ok',
              secondaryButtonText: null,
              isCloseButtonDisabled: canClose,
            },
          });
        })
      );

    using.cases([false], [true]).it(
      'should call open on the dialog service with customOkConfirmation',
      fakeAsync((canClose: any) => {
        const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();

        confirmationDialog.customOkConfirmation('title', 'message', 'primaryButton', 'secondaryButton', canClose);
        flush();

        expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
          enableClose: false,
          width: '307px',
          height: 'auto',
          minHeight: '120px',
          data: {
            title: 'title',
            message: 'message',
            primaryButtonText: 'primaryButton',
            secondaryButtonText: 'secondaryButton',
            isCloseButtonDisabled: canClose,
          },
        });
      })
    );
  });

  describe('deleteConfirmation', () => {
    using.cases(['de'], ['en-gb'], ['en-us']).it(
      'should call open on the dialog service with specific default if active language is not french',
      fakeAsync((activeLanguage: any) => {
        const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
        const languageSpy = spyOn(translocoService, 'getActiveLang').and.returnValue(activeLanguage);

        confirmationDialog.deleteConfirmation('message');
        flush();

        expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
          enableClose: false,
          width: '307px',
          height: 'auto',
          minHeight: '120px',
          data: {
            title: 'permanentlyDeleteItem',
            message: 'message',
            primaryButtonText: 'yesDelete',
            secondaryButtonText: 'cancelButton',
            isCloseButtonDisabled: false,
          },
        });
      })
    );

    it('should change the dialog height if active language is french', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);

      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('fr-test');

      confirmationDialog.deleteConfirmation();
      flush();

      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(
        CustomDialogComponent,
        jasmine.objectContaining({
          enableClose: false,
          width: '355px',
          height: 'auto',
          minHeight: '120px',
          data: {
            title: 'permanentlyDeleteItem',
            message: undefined,
            primaryButtonText: 'yesDelete',
            secondaryButtonText: 'cancelButton',
            isCloseButtonDisabled: false,
          },
        })
      );
    }));
  });

  describe('quitEditConfirmation', () => {
    using.cases(['en-gb'], ['en-us']).it(
      'should call open on the dialog service with default parameters if active language is en',
      fakeAsync((activeLanguage: any) => {
        const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
        const languageSpy = spyOn(translocoService, 'getActiveLang').and.returnValue(activeLanguage);

        confirmationDialog.quitEditConfirmation();
        flush();

        expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
          enableClose: false,
          width: '307px',
          height: '141px',
          minHeight: '141px',
          data: {
            title: 'quitEdit',
            message: 'warningQuit',
            primaryButtonText: 'yesQuit',
            secondaryButtonText: 'keepEditing',
            isCloseButtonDisabled: false,
          },
        });
      })
    );

    it('should change the dialog height and width if active language is french', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);

      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('fr-test');

      confirmationDialog.quitEditConfirmation();
      flush();

      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '358px',
        height: '141px',
        minHeight: '141px',
        data: {
          title: 'quitEdit',
          message: 'warningQuit',
          primaryButtonText: 'yesQuit',
          secondaryButtonText: 'keepEditing',
          isCloseButtonDisabled: false,
        },
      });
    }));

    it('should change the dialog height and width if active language is German', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);

      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('de-test');

      confirmationDialog.quitEditConfirmation();
      flush();

      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '348px',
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
    }));
  });

  describe('quitCreateConfirmation', () => {
    using.cases(['en-gb'], ['en-us']).it(
      'should call open on the dialog service with default parameters if active language is en',
      fakeAsync((activeLanguage: any) => {
        const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
        const languageSpy = spyOn(translocoService, 'getActiveLang').and.returnValue(activeLanguage);

        confirmationDialog.quitCreateConfirmation();
        flush();

        expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
          enableClose: false,
          width: '307px',
          height: '141px',
          minHeight: '141px',
          data: {
            title: 'quitCreate',
            message: 'warningQuit',
            primaryButtonText: 'yesQuit',
            secondaryButtonText: 'keepCreating',
            isCloseButtonDisabled: false,
          },
        });
      })
    );

    it('should change the dialog width if active language is french', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);

      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('fr-test');

      confirmationDialog.quitCreateConfirmation();
      flush();

      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '331px',
        height: '141px',
        minHeight: '141px',
        data: {
          title: 'quitCreate',
          message: 'warningQuit',
          primaryButtonText: 'yesQuit',
          secondaryButtonText: 'keepCreating',
          isCloseButtonDisabled: false,
        },
      });
    }));

    it('should change the dialog height and width if active language is German', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);

      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('de-test');

      confirmationDialog.quitCreateConfirmation();
      flush();

      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width: '348px',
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
    }));
  });
});
