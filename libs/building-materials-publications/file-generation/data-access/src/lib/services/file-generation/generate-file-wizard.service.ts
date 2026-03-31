import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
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
  private wizardModel: GenerateFileWizardModel = this.createInitialWizardModel();

  get stepperConfig(): IStepperItem[] {
    return this._stepperConfig.map((step) => ({ ...step }));
  }

  get currentStepIndex() {
    return this._currentStepIndex;
  }

  updatePublicationTypes(publicationTypes: PublicationType[]): void {
    this.wizardModel.publicationTypes = publicationTypes;
  }

  updateManufacturer(manufacturer: Manufacturer): void {
    this.wizardModel.manufacturer = manufacturer;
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
      this._currentStepIndex--;
      this.markStepAsCompleted(this._currentStepIndex, false);
      this.markStepAsActive(this._currentStepIndex, true);
    }
  }

  cancelWizard(): void {
    this.resetWizardState();
    this.router.navigate(['/file-generation/dashboard']);
  }

  isNextButtonDisabled(): boolean {
    if (this._currentStepIndex === 0) {
      return !this.wizardModel.publicationTypes?.length;
    }

    if (this._currentStepIndex === 1) {
      return !this.wizardModel.manufacturer;
    }

    return true;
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

  private resetWizardState(): void {
    this._currentStepIndex = 0;
    this._stepperConfig = this.createInitialStepperConfig();
    this.wizardModel = this.createInitialWizardModel();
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
