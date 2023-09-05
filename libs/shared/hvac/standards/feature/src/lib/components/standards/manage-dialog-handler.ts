import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreatePressureClassRequest, CreateStandardRequest, PressureClass, UiStandard, UpdatePressureClassRequest, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

export class ManageDialogHandler {
  standardsDataSource: UiStandard[];
  selectedStandardItem: UiStandard = undefined;
  selectedPressureClassItem: PressureClass = undefined;
  readonly unsubscribe$ = new Subject();

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    readonly isDialogVisible$: BehaviorSubject<boolean>,
  ) {
    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((standards) => {
        this.standardsDataSource = standards;
      });
  }

  createEditStandardDialog(selectedStandard: UiStandard): any {
    this.selectedStandardItem = selectedStandard;

    return {
      action: 'edit',
      title: this.translocoService.translate('hvacStandards.standards.editStandardDialog.editStandard'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.manageStandardDialogCallback.bind(this),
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
      primaryCallback: this.addStandardDialogCallback.bind(this),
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

  createEditPressureDialog(selectedPressure: PressureClass, selectedStandard: UiStandard): any {
    this.selectedPressureClassItem = selectedPressure;
    this.selectedStandardItem = selectedStandard;

    return {
      action: 'edit',
      title: this.translocoService.translate('hvacStandards.standards.pressureClass.pressureDialog.editPressure'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.editPressureDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        input: this.selectedPressureClassItem.name,
        label: this.translocoService.translate('hvacStandards.standards.pressureClass.pressureDialog.pressureName'),
        maxLength: 128,
        list$: this.getPressuresForUniqueNameCheck(),
        duplicateNameErrorMessage: this.translocoService.translate(
          'hvacStandards.standards.pressureClass.pressureDialog.duplicateNameMessage'
        ),
      }
    };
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


  createAddPressureDialog(selectedStandard: UiStandard): any {
    this.selectedStandardItem = selectedStandard;

    return {
      action: 'add',
      title: this.translocoService.translate('hvacStandards.standards.pressureClass.pressureDialog.createPressure'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('addButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.addPressureDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        input: '',
        label: this.translocoService.translate('hvacStandards.standards.pressureClass.pressureDialog.pressureName'),
        maxLength: 128,
        list$: this.getPressuresForUniqueNameCheck(),
        duplicateNameErrorMessage: this.translocoService.translate(
          'hvacStandards.standards.pressureClass.pressureDialog.duplicateNameMessage'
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

  manageStandardDialogCallback(data: any): void {
    this.editStandard(data.inputField.input.trim());
    this.dialogHide(data);
  }

  addStandardDialogCallback(data: any): void {
    this.createStandard(data.inputField.input.trim());
    this.dialogHide(data);
  }

  editPressureDialogCallback(data: any): void {
    this.editPressure(data.inputField.input.trim());
    this.dialogHide(data);
  }

  importDialogCallback(data: any): void {
    //importOperation()
    // here we should add shop standards for a project 
    // call clone 
    this.dialogHide(data);
  }

  addPressureDialogCallback(data: any): void {
    this.createPressure(data.inputField.input.trim());
    this.dialogHide(data);
  }

  dialogHide(data: any): void {
    data.inputField.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }

  getStandardsForUniqueNameCheck(): Observable<UiStandard[]> {
    if (this.selectedStandardItem) {
      return this.hvacStandardsFacade.standards$.pipe(
        map((standards) => standards.filter((standard) => standard.id !== this.selectedStandardItem.id))
      );
    } else {
      return this.hvacStandardsFacade.standards$;
    }
  }

  getPressuresForUniqueNameCheck(): Observable<PressureClass[]> {
    return this.hvacStandardsFacade.standards$.pipe(
      map((standards) => standards.find((standard) => standard.id === this.selectedStandardItem.id).pressureClasses)
    );
  }

  createStandard(standardName: string): void {
    this.hvacStandardsFacade.selectedProjectId$.pipe(take(1)).subscribe((selectedProjectId) => {
      const createStandardRequest: CreateStandardRequest = { name: standardName };
      if (selectedProjectId) {
        createStandardRequest.projectId = selectedProjectId;
      }
      this.hvacStandardsFacade.createStandard(createStandardRequest);
    });
  }

  editStandard(standardName: string): void {
    const standard = this.standardsDataSource.find(s => s.id == this.selectedStandardItem.id);
    const standardReplaceRequest: UpdateStandardRequest = {
      pressureClasses: standard.pressureClasses,
      name: standardName
    };
    this.hvacStandardsFacade.editStandard(this.selectedStandardItem.id, standardReplaceRequest);
  }

  editPressure(pressureName: string): void {
    const pressureClassReplaceRequest: UpdatePressureClassRequest = {
      name: pressureName
    };
    this.hvacStandardsFacade.editPressureClass(this.selectedPressureClassItem.id, pressureClassReplaceRequest);
  }

  createPressure(pressureName: string): void {
    const createPressureClassRequest: CreatePressureClassRequest = {
      standardId: this.selectedStandardItem.id,
      name: pressureName
    };
    this.hvacStandardsFacade.createPressureClass(createPressureClassRequest);
  }
}
