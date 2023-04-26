import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreateStandardRequest, Metal, Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

export class DialogParametersManager {
  standardsDataSource: Standard[];
  metalsDataSource: Metal[]; // This item can be removed and we can use the facade observable directly if the metal name will not be a field in the standard type
  selectedStandardItem: Standard = undefined;
  readonly unsubscribe$ = new Subject();

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    readonly isDialogVisible$: BehaviorSubject<boolean>,
    readonly isSpinnerVisible$: BehaviorSubject<boolean> 
  ) {
    console.log(`DialogParametersManager: constructor`); //TODO logging

    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((standards) => {
        this.standardsDataSource = standards;
      });

    this.hvacStandardsFacade.metals$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((metals) => {
        this.metalsDataSource = metals;
      });
  }

  createEditStandardDialog(selectedStandard: Standard): any {
    console.log(`DialogParametersManager: createEditStandardDialog`); //TODO logging
    this.selectedStandardItem = selectedStandard;

    return {
      action: 'edit',
      title: this.translocoService.translate('hvacStandards.standards.editStandardDialog.editStandard'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.editDialogCallback.bind(this),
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
    console.log(`DialogParametersManager: createAddStandardDialog`); //TODO logging
    console.log(`DialogParametersManager: createAddStandardDialog`, 'metalsDataSource', this.metalsDataSource); //TODO logging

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
      },
      selectField: {
        label: this.translocoService.translate('hvacStandards.standards.editStandardDialog.material'),
        bindLabel: 'name',
        bindValue: 'metalId',
        selectedValue: '',
        options: this.metalsDataSource,
      }
    };
  }

  isSubmitButtonEnabled(data: any): boolean {
    if (!data || !data.inputField.input) {
      return false;
    }

    //console.log(`DialogParametersManager: isSubmitButtonEnabled`, 'data.inputField.input', data.inputField.input); //TODO remove logging

    if (data.inputField.input.trim().length <= 0) {
      return false;
    };

    //console.log(`DialogParametersManager: isSubmitButtonEnabled`, 'data.selectField', data.selectField); //TODO remove logging

    if (!data.selectField) {
      // If the drop down is not enabled, return here
      return true;
    }

    //console.log(`DialogParametersManager: isSubmitButtonEnabled`, 'data.selectField.selectedValue', data.selectField.selectedValue); //TODO remove logging

    if (!data.selectField.selectedValue) {
      // If there is no value selected in the dropdown
      return false;
    }

    return true;
  }

  editDialogCallback(data: any): void {
    console.log(`DialogParametersManager: editDialogCallback`, 'data.inputField.input', data.inputField.input); //TODO logging
    this.editStandard(data.inputField.input.trim());
    this.dialogHide(data);
  }

  addDialogCallback(data: any): void {
    console.log(`DialogParametersManager: addDialogCallback`, 'data.inputField.input', data.inputField.input, 'data.selectField.selectedValue', data.selectField.selectedValue); //TODO logging

    this.isSpinnerVisible$.next(true);

    this.createStandard(data.inputField.input.trim(), data.selectField.selectedValue);
    this.dialogHide(data);
  }

  dialogHide(data: any): void {
    console.log(`DialogParametersManager: dialogHide`, data); //TODO logging
    data.inputField.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }

  getStandardsForUniqueNameCheck(): Observable<Standard[]> {
    console.log(`DialogParametersManager: getStandardsForUniqueNameCheck`); //TODO logging
    if (this.selectedStandardItem) {
      return this.hvacStandardsFacade.standards$.pipe(
        map((standards) => standards.filter((standard) => standard.standardId !== this.selectedStandardItem.standardId))
      );
    } else {
      return this.hvacStandardsFacade.standards$;
    }
  }

  createStandard(standardName: string, metalId: string): void {
    console.log(`DialogParametersManager: createStandard`, standardName, metalId); //TODO logging
    const metal = this.metalsDataSource.find(m => m.metalId == metalId);
    const createStandardRequest = { name: standardName, metalId: metal.metalId, metalName: metal.name } as CreateStandardRequest;
    this.hvacStandardsFacade.createStandard(createStandardRequest);
  }

  editStandard(standardName: string): void {
    console.log(`DialogParametersManager: editStandard`); //TODO logging
    const standard = this.standardsDataSource.find(s => s.standardId == this.selectedStandardItem.standardId);
    const standardReplaceRequest = { 
      name: standardName, 
      metalId: standard.metalId,
       metalName: standard.metalName, 
       pressureClasses: standard.pressureClasses
    } as UpdateStandardRequest;
    this.hvacStandardsFacade.editStandard(this.selectedStandardItem.standardId, standardReplaceRequest);
  }
}

