import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  FILE_GENERATION_WIZARD_STEPS,
  GenerateFileWizardModel,
  INITIAL_STEPPER_CONFIG,
  Manufacturer,
  PublicationType,
  ExportParameters,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { IStepperItem } from '@trimble-oss/moduswebcomponents';

@Injectable({
  providedIn: 'root',
})
export class GenerateFileWizardService {
  private router = inject(Router);

  private _currentStepIndex: number = 0;
  private _stepperConfig: IStepperItem[] = this.createInitialStepperConfig();
  private _wizardModel = signal<GenerateFileWizardModel>(this.createInitialWizardModel());
  private wizardStepsKeys = Object.keys(FILE_GENERATION_WIZARD_STEPS);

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
        manufacturerName: manufacturer?.manufacturerName,
        subtitle: manufacturer?.subtitle,
        formatName: manufacturer?.formatName,
        formatId: manufacturer?.formatId,
        fieldSetName: manufacturer?.fieldSetName,
        fieldSetId: manufacturer?.fieldSetId,
        section: manufacturer?.section,
        page: manufacturer?.page,
        issueDate: '',
        cancelDate: manufacturer?.issueDate,
        tscZone: manufacturer?.tscZone,
        manufacturerZone: manufacturer?.manufacturerZone,
        manufacturerUCC: manufacturer?.manufacturerUCC,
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

  generateFile(): void {
    this.markStepAsCompleted(this._currentStepIndex, true);
    this.resetWizardState();
    this.router.navigate(['/file-generation/dashboard']);
  }

  isGenerateButtonDisabled(): boolean {
    const requiredFields = ['publicationType', 'formatId', 'fieldSetId', 'cancelDate'];
    const exportParameters = this._wizardModel().exportParameters;

    return !exportParameters || requiredFields.some((field) => !exportParameters[field]);
  }

  isNextButtonDisabled(): boolean {
    return !this._wizardModel()[this.wizardStepsKeys[this._currentStepIndex]];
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
    // no need to reset exportParameters when navigating back from it,
    // as the user might adjust only types or manufacturer without losing export parameters
    if (this.wizardStepsKeys[stepIndex] === 'exportParameters') {
      return;
    }

    this._wizardModel.update((model) => ({ ...model, [this.wizardStepsKeys[stepIndex]]: null }));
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
