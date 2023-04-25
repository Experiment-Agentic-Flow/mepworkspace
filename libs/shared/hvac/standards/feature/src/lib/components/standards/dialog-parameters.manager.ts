import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreateStandardRequest, Metal, Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

export class DialogParametersManager {
  private standardsDataSource: Standard[];
  private metalsDataSource: Metal[];
  private selectedStandardItem: Standard = undefined;
  readonly unsubscribe$ = new Subject();

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    private readonly isDialogVisible$: BehaviorSubject<boolean>,
    private readonly isSpinnerVisible$: BehaviorSubject<boolean> 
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
      input: this.selectedStandardItem.name,
      title: this.translocoService.translate('hvacStandards.standards.editStandardDialog.editStandard'),
      label: this.translocoService.translate('hvacStandards.standards.editStandardDialog.standardName'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.editDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      maxLength: 128,
      list$: this.getStandardsForUniqueNameCheck(),
      duplicateNameErrorMessage: this.translocoService.translate(
        'hvacStandards.standards.editStandardDialog.duplicateNameMessage'
      ),
    };
  }

  createAddStandardDialog(): any {
    console.log(`DialogParametersManager: createAddStandardDialog`); //TODO logging

    return {
      action: 'add',
      input: '',
      title: this.translocoService.translate('hvacStandards.standards.editStandardDialog.createStandard'),
      label: this.translocoService.translate('hvacStandards.standards.editStandardDialog.standardName'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('createButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.addDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      maxLength: 128,
      list$: this.getStandardsForUniqueNameCheck(),
      duplicateNameErrorMessage: this.translocoService.translate(
        'hvacStandards.standards.editStandardDialog.duplicateNameMessage'
      ),
      selectField: {
        label: this.translocoService.translate('hvacStandards.standards.editStandardDialog.material'),
        onChanged: this.addDialogOnMetalChangeCallback.bind(this),
        bindLabel: 'name',
        bindValue: 'metalId',
        selectedValue: '',
        options: this.metalsDataSource, //TODO - why not use directly the observable?
      }
    };
  }

  isSubmitButtonEnabled(data: any): boolean {
    if (!data || !data.input) {
      return false;
    }

    //console.log(`DialogParametersManager: isSubmitButtonEnabled`, 'data.input', data.input); //TODO remove logging

    if (data.input.trim().length <= 0) {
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
    console.log(`DialogParametersManager: editDialogCallback`, 'data.input', data.input); //TODO logging
    this.editStandard(data.input.trim());
    this.dialogHide(data);
  }

  addDialogCallback(data: any): void {
    console.log(`DialogParametersManager: addDialogCallback`, 'data.input', data.input, 'data.selectField.selectedValue', data.selectField.selectedValue); //TODO logging

    this.isSpinnerVisible$.next(true);

    this.createStandard(data.input.trim(), data.selectField.selectedValue);
    this.dialogHide(data);
  }

  private addDialogOnMetalChangeCallback(metalName: string): void {
    //this.editStandard(standardName.trim()); //TODO implement
    console.log('StandardsComponent', 'addDialogOnMetalChangeCallback', metalName); //TODO logging
  }

  private dialogHide(data: any): void {
    console.log(`DialogParametersManager: dialogHide`, data); //TODO logging
    data.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }

  private getStandardsForUniqueNameCheck(): Observable<Standard[]> {
    console.log(`DialogParametersManager: getStandardsForUniqueNameCheck`); //TODO logging
    if (this.selectedStandardItem) {
      return this.hvacStandardsFacade.standards$.pipe(
        map((standards) => standards.filter((standard) => standard.standardId !== this.selectedStandardItem.standardId))
      );
    } else {
      return this.hvacStandardsFacade.standards$;
    }
  }

  private createStandard(standardName: string, metalId: string): void {
    console.log(`DialogParametersManager: createStandard`, standardName, metalId); //TODO logging
    const metal = this.metalsDataSource.find(m => m.metalId == metalId);
    const createStandardRequest = { name: standardName, metalId: metal.metalId, metalName: metal.name } as CreateStandardRequest;
    this.hvacStandardsFacade.createStandard(createStandardRequest);
  }

  private editStandard(standardName: string): void {
    console.log(`DialogParametersManager: editStandard`); //TODO logging
    const standard = this.standardsDataSource.find(s => s.standardId == this.selectedStandardItem.standardId);
    const standardReplaceRequest = { name: standardName, metalId: standard.metalId, metalName: standard.metalName } as UpdateStandardRequest;
    this.hvacStandardsFacade.editStandard(this.selectedStandardItem.standardId, standardReplaceRequest);
  }
}

