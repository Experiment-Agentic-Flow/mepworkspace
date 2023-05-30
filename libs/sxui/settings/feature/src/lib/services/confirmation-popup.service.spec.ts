import { TestBed } from '@angular/core/testing';
import { ConfirmationPopupService } from './confirmation-popup.service';
import { TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { Subject, of } from 'rxjs';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  MEPDialogOptions,
  MepDialogService,
  defaultDialogOptions,
} from '@hcworkspace/shared/user-interface/mep-dialog';

describe('ConfirmationPopUpService', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoLocaleModule.forRoot()],
      providers: [
        ConfirmationPopupService,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ConfirmationPopupService);
    expect(subject).toBeTruthy();
  });

  it('should show confirmation dialog which contains a custom warning message', () => {
    const service = TestBed.inject(ConfirmationPopupService);
    let dialogService = TestBed.inject(MepDialogService);
    let dialogConfirmation = new Subject<boolean>();

    const dialogServiceSpy = spyOn(dialogService, 'customDialog').and.returnValue({
      afterClosed$: dialogConfirmation.asObservable(),
    });

    service.showConfirmationDialog();
    expect(dialogServiceSpy).toHaveBeenCalledWith({
      title: `${service.translationBaseSelector}.confirmation`,
      message: `${service.translationBaseSelector}.cancelWarningMessage`,
      primaryButtonText: `${service.translationBaseSelector}.yesCancel`,
      secondaryButtonText: `${service.translationBaseSelector}.no`,
      isCloseDisabled: defaultDialogOptions.isCloseDisabled,
      dialogHeight: defaultDialogOptions.dialogHeight,
      dialogMinHeight: defaultDialogOptions.dialogMinHeight,
      dialogWidth: defaultDialogOptions.dialogWidth,
    } as MEPDialogOptions);
  });
});
