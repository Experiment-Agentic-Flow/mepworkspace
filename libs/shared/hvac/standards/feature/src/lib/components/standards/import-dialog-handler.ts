import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreatePressureClassRequest, CreateStandardRequest, PressureClass, UiStandard, UpdatePressureClassRequest, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

export class ImportDialogHandler {
  standardsDataSource: UiStandard[];

  readonly unsubscribe$ = new Subject();

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    readonly isDialogVisible$: BehaviorSubject<boolean>,
  ) {

    // take the standards from facade
    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((standards) => {
        this.standardsDataSource = standards;
      });
  }

  createImportDialog(standards: UiStandard[]): any {
    return {
      action: 'import',
      title: this.translocoService.translate('hvacStandards.standards.importDialog.title'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('importButton'),
      // should be enable only if are selected standards
      submitButtonIsEnabled: false,
      primaryCallback: this.importDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        label: this.translocoService.translate('hvacStandards.standards.pressureClass.importDialog.name'),
        maxLength: 128,
        list: standards,
        // check if are some errors 
      }
    };
  }



  importDialogCallback(data: any): void {
    //importOperation()
    // here we should add shop standards for a project 
    // call clone 
    this.dialogHide(data);
  }

  dialogHide(data: any): void {
    data.inputField.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }

}
