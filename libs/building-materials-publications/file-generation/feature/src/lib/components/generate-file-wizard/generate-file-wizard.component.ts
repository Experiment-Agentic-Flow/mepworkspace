import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  FILE_GENERATION_WIZARD_STEPS,
  GenerateFileWizardModel,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { IStepperItem } from '@trimble-oss/moduswebcomponents';
import { DxMultiViewModule } from 'devextreme-angular';
import { ExportParametersComponent } from './export-parameters/export-parameters.component';
import { SelectManufacturerComponent } from './select-manufacturer/select-manufacturer.component';
import { SelectPublicationTypeComponent } from './select-publication-type/select-publication-type.component';

@Component({
  selector: 'mep-generate-file-wizard',
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    DxMultiViewModule,
    SelectPublicationTypeComponent,
    SelectManufacturerComponent,
    ExportParametersComponent,
  ],
  templateUrl: './generate-file-wizard.component.html',
  styleUrls: ['./generate-file-wizard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GenerateFileWizardComponent {
  private router = inject(Router);

  private wizardModel: GenerateFileWizardModel = {
    publicationTypes: [],
    manufacturer: null,
  };
  protected currentStepIndex: number = 0;
  protected stepperConfig = signal<IStepperItem[]>([
    {
      label: FILE_GENERATION_WIZARD_STEPS.selectPublicationType,
      customClass: 'active',
      color: 'primary',
    },
    {
      label: FILE_GENERATION_WIZARD_STEPS.selectManufacturer,
      color: 'primary',
    },
    {
      label: FILE_GENERATION_WIZARD_STEPS.reviewExportParameters,
      color: 'primary',
    },
  ]);

  goToNextStep(): void {
    if (this.currentStepIndex < this.stepperConfig().length - 1) {
      this.markStepAsCompleted(this.currentStepIndex, true);
      this.currentStepIndex++;
      this.markStepAsActive(this.currentStepIndex, true);
    } else {
      this.markStepAsCompleted(this.currentStepIndex, true);
      this.router.navigate(['/file-generation/dashboard']);
    }
  }

  goToPreviousStep(): void {
    if (this.currentStepIndex > 0) {
      this.markStepAsCompleted(this.currentStepIndex, false);
      this.markStepAsActive(this.currentStepIndex, false);
      this.currentStepIndex--;
      this.markStepAsCompleted(this.currentStepIndex, false);
      this.markStepAsActive(this.currentStepIndex, true);
    }
  }

  cancelWizard(): void {
    this.router.navigate(['/file-generation/dashboard']);
  }

  isNextButtonDisabled(): boolean {
    if (this.currentStepIndex === 0) {
      return this.wizardModel.publicationTypes.length === 0;
    }

    if (this.currentStepIndex === 1) {
      return !this.wizardModel.manufacturer;
    }

    return true;
  }

  handlePublicationTypeSelected(publicationTypes: PublicationType[]): void {
    this.wizardModel.publicationTypes = publicationTypes;
  }

  handleManufacturerSelected(manufacturer: Manufacturer): void {
    this.wizardModel.manufacturer = manufacturer;
  }

  private markStepAsCompleted(stepIndex: number, completed: boolean): void {
    if (stepIndex >= 0 && stepIndex < this.stepperConfig().length) {
      this.stepperConfig.update((steps) =>
        steps.map((step, index) =>
          index === stepIndex ? { ...step, customClass: completed ? 'completed' : undefined } : step
        )
      );
    }
  }

  private markStepAsActive(stepIndex: number, active: boolean): void {
    if (stepIndex >= 0 && stepIndex < this.stepperConfig().length) {
      this.stepperConfig.update((steps) =>
        steps.map((step, index) =>
          index === stepIndex ? { ...step, customClass: active ? 'active' : undefined } : step
        )
      );
    }
  }
}
