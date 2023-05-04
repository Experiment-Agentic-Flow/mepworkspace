import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreateStandardRequest, Metal, Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

export class ManageDialogHandler {
  standardsDataSource: Standard[];
  selectedStandardItem: Standard = undefined;
  readonly unsubscribe$ = new Subject();

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    readonly isDialogVisible$: BehaviorSubject<boolean>,
    readonly isSpinnerVisible$: BehaviorSubject<boolean> 
  ) {
    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((standards) => {
        this.standardsDataSource = standards;
      });
  }

  createEditStandardDialog(selectedStandard: Standard): any {
    this.selectedStandardItem = selectedStandard;

    return {
      action: 'edit',
      title: this.translocoService.translate('hvacStandards.standards.editStandardDialog.editStandard'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.manageDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        input: this.selectedStandardItem.name,
        label: this.translocoService.translate('hvacStandards.standards.editStandardDialog.standardName'),
        maxLength: 128,
        list$: this.getStandardsForUniqueNameCheck(),
        duplicateNameErrorMessage: this.translocoService.translate(
          'hvacStandards.standards.editStandardDialog.duplicateNameMessage'
        ),
      },
    };
  }

  createAddStandardDialog(): any {
    return {
      action: 'add',
      title: this.translocoService.translate('hvacStandards.standards.editStandardDialog.createStandard'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('createButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.addDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        input: '',
        label: this.translocoService.translate('hvacStandards.standards.editStandardDialog.standardName'),
        maxLength: 128,
        list$: this.getStandardsForUniqueNameCheck(),
        duplicateNameErrorMessage: this.translocoService.translate(
          'hvacStandards.standards.editStandardDialog.duplicateNameMessage'
        ),
      }
    };
  }

  isSubmitButtonEnabled(data: any): boolean {
    if (!data || !data.inputField.input) {
      return false;
    }

    if (data.inputField.input.trim().length <= 0) {
      return false;
    };

    return true;
  }

  manageDialogCallback(data: any): void {
    this.editStandard(data.inputField.input.trim());
    this.dialogHide(data);
  }

  addDialogCallback(data: any): void {
    this.isSpinnerVisible$.next(true);

    this.createStandard(data.inputField.input.trim());
    this.dialogHide(data);
  }

  dialogHide(data: any): void {
    data.inputField.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }

  getStandardsForUniqueNameCheck(): Observable<Standard[]> {
    if (this.selectedStandardItem) {
      return this.hvacStandardsFacade.standards$.pipe(
        map((standards) => standards.filter((standard) => standard.standardId !== this.selectedStandardItem.standardId))
      );
    } else {
      return this.hvacStandardsFacade.standards$;
    }
  }

  createStandard(standardName: string): void {
    const createStandardRequest : CreateStandardRequest = { name: standardName };
    this.hvacStandardsFacade.createStandard(createStandardRequest);
  }

  editStandard(standardName: string): void {
    const standard = this.standardsDataSource.find(s => s.standardId == this.selectedStandardItem.standardId);
    const standardReplaceRequest : UpdateStandardRequest = { 
      name: standardName,
      pressureClasses: standard.pressureClasses
    };
    this.hvacStandardsFacade.editStandard(this.selectedStandardItem.standardId, standardReplaceRequest);
  }
}