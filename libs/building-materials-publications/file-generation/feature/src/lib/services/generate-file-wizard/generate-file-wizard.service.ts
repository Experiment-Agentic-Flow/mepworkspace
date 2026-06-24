import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  ExportParameters,
  GenerateFileWizardModel,
  INITIAL_STEPPER_CONFIG,
  Manufacturer,
  PublicationType,
  WIZARD_STEP_KEYS,
  WIZARDS_STEPS,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { IStepperItem } from '@trimble-oss/moduswebcomponents';

@Injectable({
  providedIn: 'root',
})
export class GenerateFileWizardService {
  private readonly router = inject(Router);

  private _currentStepIndex: number = 0;
  private _stepperConfig: IStepperItem[] = this.createInitialStepperConfig();
  private _wizardModel = signal<GenerateFileWizardModel>(this.createInitialWizardModel());

  get stepperConfig(): IStepperItem[] {
    return this._stepperConfig.map((step) => ({ ...step }));
  }

  get currentStepIndex() {
    return this._currentStepIndex;
  }

  get wizardModel() {
    return this._wizardModel.asReadonly();
  }

  updatePublicationType(publicationType: PublicationType): void {
    this._wizardModel.update((model) => ({
      ...model,
      publicationType,
      exportParameters: {
        ...model.exportParameters,
        publicationType: publicationType.shortName,
      },
    }));
  }

  updateManufacturer(manufacturer: Manufacturer): void {
    this._wizardModel.update((model) => ({
      ...model,
      manufacturer,
      exportParameters: {
        ...model.exportParameters,
        selectionId: manufacturer?.docSelectKey,
        manufacturerName: manufacturer?.manufacturerName,
        subtitle: manufacturer?.subtitle,
        formatName: manufacturer?.formatName,
        formatId: manufacturer?.formatId,
        fieldSetName: manufacturer?.fieldSetName,
        fieldSetId: manufacturer?.fieldSetId,
        section: manufacturer?.section,
        page: manufacturer?.page,
        issueDate: '',
        cancelDate: manufacturer?.issueDate ? `CANCELS ${manufacturer?.issueDate}` : '',
        tscZone: manufacturer?.tscZone,
        manufacturerZone: manufacturer?.manufacturerZone,
        manufacturerUCC: manufacturer?.manufacturerUCC,
        endDocumentNote: manufacturer?.endDocumentNote,
        endPageNote: manufacturer?.endPageNote,
      },
    }));
  }

  updateExportParameters(exportParameter: Partial<ExportParameters>): void {
    this._wizardModel.update((model) => ({
      ...model,
      exportParameters: {
        ...model.exportParameters,
        ...exportParameter,
      },
    }));
  }

  goToNextStep(): void {
    if (this._currentStepIndex < this._stepperConfig.length - 1) {
      this.markStepAsCompleted(this._currentStepIndex, true);
      this._currentStepIndex++;
      this.markStepAsActive(this._currentStepIndex, true);
    }
  }

  goToPreviousStep(): void {
    if (this._currentStepIndex > 0) {
      this.markStepAsCompleted(this._currentStepIndex, false);
      this.markStepAsActive(this._currentStepIndex, false);
      this.resetStepModel(this._currentStepIndex);
      this._currentStepIndex--;
      this.resetStepModel(this._currentStepIndex);
      this.markStepAsCompleted(this._currentStepIndex, false);
      this.markStepAsActive(this._currentStepIndex, true);
    }
  }

  cancelWizard(): void {
    this.resetWizardState();
    this.router.navigate(['/file-generation/dashboard']);
  }

  completeWizard(): void {
    this.markStepAsCompleted(this._currentStepIndex, true);
    this.resetWizardState();
    this.router.navigate(['/file-generation/dashboard']);
  }

  isGenerateButtonDisabled(): boolean {
    const requiredFields = ['publicationType', 'formatId', 'fieldSetId'];
    const exportParameters = this._wizardModel().exportParameters;

    return !exportParameters || requiredFields.some((field) => !exportParameters[field]);
  }

  isNextButtonDisabled(): boolean {
    return !this._wizardModel()[WIZARD_STEP_KEYS[this._currentStepIndex]];
  }

  isShowGenerateButton(): boolean {
    return this._currentStepIndex === this._stepperConfig.length - 1;
  }

  private markStepAsCompleted(stepIndex: number, completed: boolean): void {
    if (stepIndex >= 0 && stepIndex < this._stepperConfig.length) {
      this._stepperConfig = this._stepperConfig.map((step, index) =>
        index === stepIndex ? { ...step, customClass: completed ? 'completed' : undefined } : step
      );
    }
  }

  private markStepAsActive(stepIndex: number, active: boolean): void {
    if (stepIndex >= 0 && stepIndex < this._stepperConfig.length) {
      this._stepperConfig = this._stepperConfig.map((step, index) =>
        index === stepIndex ? { ...step, customClass: active ? 'active' : undefined } : step
      );
    }
  }

  private resetStepModel(stepIndex: number): void {
    if (WIZARD_STEP_KEYS[stepIndex] === WIZARDS_STEPS.exportParameters) {
      return;
    }

    this._wizardModel.update((model) => ({ ...model, [WIZARD_STEP_KEYS[stepIndex]]: null }));
  }

  private resetWizardState(): void {
    this._currentStepIndex = 0;
    this._stepperConfig = this.createInitialStepperConfig();
    this._wizardModel.set(this.createInitialWizardModel());
  }

  private createInitialStepperConfig(): IStepperItem[] {
    return (INITIAL_STEPPER_CONFIG as IStepperItem[]).map((step) => ({ ...step }));
  }

  private createInitialWizardModel(): GenerateFileWizardModel {
    return {
      publicationType: null,
      manufacturer: null,
      exportParameters: null,
    };
  }
}
