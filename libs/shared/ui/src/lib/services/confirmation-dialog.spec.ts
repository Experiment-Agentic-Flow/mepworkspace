import { TestBed, fakeAsync, flush } from '@angular/core/testing';
import { ConfirmationDialog } from './confirmation-dialog';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DialogService } from '@ngneat/dialog';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';
import { using } from 'jasmine-test-cases';

describe('SharedConfirmationDialog', () => {
  let confirmationDialog: ConfirmationDialog;

  const translocoService = <any>{
    getActiveLang(){},
    translate(value){return value}
  }

  const dialogServiceStub = <any>{
    open(){}
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ConfirmationDialog,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DialogService, useFactory: () => dialogServiceStub },
        { provide: TranslocoService, useFactory: () => translocoService }

      ],
    }).compileComponents();
  });

  beforeEach(() => {
    confirmationDialog = TestBed.inject(ConfirmationDialog);
  });

  it('should be created', () => {
    expect(confirmationDialog).toBeTruthy();
  });

  describe('deleteConfirmation', () => {
    using.cases(['de'], ['en-gb'],['en-us']).it(
      'should call open on the dialog service with specific default if active language is not french', fakeAsync((activeLanguage) => {
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();  
      const languageSpy = spyOn(translocoService, 'getActiveLang').and.returnValue(activeLanguage);
      
      confirmationDialog.deleteConfirmation();
      flush();
  
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width:"307px",
        height: "120px",
        minHeight: "120px",
        data: {
          title: 'permanentlyDeleteItem',
          message: null,
          primaryButtonText:"yesDelete",
          secondaryButtonText:"cancelButton"
        }
      })
    }));

    it('should change the dialog height if active language is french', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);
      
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('fr-test');
      
      confirmationDialog.deleteConfirmation();
      flush();
  
      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, jasmine.objectContaining({
        enableClose: false,
        width:"307px",
        height: "145px",
        minHeight: "145px",
        data: {
          title: 'permanentlyDeleteItem',
          message: null,
          primaryButtonText:"yesDelete",
          secondaryButtonText:"cancelButton"
        }
      }))
    }));

  });

  describe('quitEditConfirmation', () => {
    using.cases(['en-gb'],['en-us']).it(
      'should call open on the dialog service with default parameters if active language is en', fakeAsync((activeLanguage) => {
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();  
      const languageSpy = spyOn(translocoService, 'getActiveLang').and.returnValue(activeLanguage);
      
      confirmationDialog.quitEditConfirmation();
      flush();
  
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width:"307px",
        height: "141px",
        minHeight: "141px",
        data: {
          title: 'quitEdit',
          message: 'warningQuit',
          primaryButtonText:"yesQuit",
          secondaryButtonText:"keepEditing"
        }
      })
    }));

    it('should change the dialog height and width if active language is french', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);
      
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('fr-test');
      
      confirmationDialog.quitEditConfirmation();
      flush();
  
      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width:"358px",
        height: "141px",
        minHeight: "141px",
        data: {
          title: 'quitEdit',
          message: 'warningQuit',
          primaryButtonText:"yesQuit",
          secondaryButtonText:"keepEditing"
        }
      })
    }));

    it('should change the dialog height and width if active language is German', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);
      
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('de-test');
      
      confirmationDialog.quitEditConfirmation();
      flush();
  
      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent,{
        enableClose: false,
        width:"348px",
        height: "162px",
        minHeight: "162px",
        data: {
          title: 'quitEdit',
          message: 'warningQuit',
          primaryButtonText:"yesQuit",
          secondaryButtonText:"keepEditing"
        }
      })
    }));

  });

  describe('quitCreateConfirmation', () => {
    using.cases(['en-gb'],['en-us']).it(
      'should call open on the dialog service with default parameters if active language is en', fakeAsync((activeLanguage) => {
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();  
      const languageSpy = spyOn(translocoService, 'getActiveLang').and.returnValue(activeLanguage);
      
      confirmationDialog.quitCreateConfirmation();
      flush();
  
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width:"307px",
        height: "141px",
        minHeight: "141px",
        data: {
          title: 'quitCreate',
          message: 'warningQuit',
          primaryButtonText:"yesQuit",
          secondaryButtonText:"keepCreating"
        }
      })
    }));

    it('should change the dialog width if active language is french', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);
      
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('fr-test');
      
      confirmationDialog.quitCreateConfirmation();
      flush();
  
      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent, {
        enableClose: false,
        width:"331px",
        height: "141px",
        minHeight: "141px",
        data: {
          title: 'quitCreate',
          message: 'warningQuit',
          primaryButtonText:"yesQuit",
          secondaryButtonText:"keepCreating"
        }
      })
    }));

    it('should change the dialog height and width if active language is German', fakeAsync(() => {
      const transloco = TestBed.inject(TranslocoService);
      
      const confirmSpy = spyOn(dialogServiceStub, 'open').and.callThrough();
      const languageSpy = spyOn(transloco, 'getActiveLang').and.returnValue('de-test');
      
      confirmationDialog.quitCreateConfirmation();
      flush();
  
      expect(languageSpy).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalledWith(CustomDialogComponent,{
        enableClose: false,
        width:"348px",
        height: "162px",
        minHeight: "162px",
        data: {
          title: 'quitCreate',
          message: 'warningQuit',
          primaryButtonText:"yesQuit",
          secondaryButtonText:"keepCreating"
        }
      })
    }));

  });
  
  

});
