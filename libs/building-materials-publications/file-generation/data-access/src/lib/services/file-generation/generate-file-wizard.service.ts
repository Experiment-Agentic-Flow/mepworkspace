import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  FILE_GENERATION_WIZARD_STEPS,
  GenerateFileWizardModel,
  INITIAL_STEPPER_CONFIG,
  Manufacturer,
  PublicationType,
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

  updatePublicationTypes(publicationTypes: PublicationType[]): void {
    this._wizardModel.update((model) => ({ ...model, publicationTypes }));
  }

  updateManufacturer(manufacturer: Manufacturer): void {
    this._wizardModel.update((model) => ({ ...model, manufacturer }));
  }

  goToNextStep(): void {
    if (this._currentStepIndex < this._stepperConfig.length - 1) {
      this.markStepAsCompleted(this._currentStepIndex, true);
      this._currentStepIndex++;
      this.markStepAsActive(this._currentStepIndex, true);
    } else {
      this.markStepAsCompleted(this._currentStepIndex, true);
      this.resetWizardState();
      this.router.navigate(['/file-generation/dashboard']);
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
      publicationTypes: null,
      manufacturer: null,
    };
  }
}
