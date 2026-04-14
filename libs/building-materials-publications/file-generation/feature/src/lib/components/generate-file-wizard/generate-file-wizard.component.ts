import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import {
  ExportParameters,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxMultiViewModule } from 'devextreme-angular';
import { GenerateFileWizardService } from '../../services';
import { CancelConfirmationModalComponent } from './cancel-confirmation-modal/cancel-confirmation-modal.component';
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
    CancelConfirmationModalComponent,
  ],
  templateUrl: './generate-file-wizard.component.html',
  styleUrls: ['./generate-file-wizard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GenerateFileWizardComponent {
  private generateFileWizardService = inject(GenerateFileWizardService);

  protected wizardModel = this.generateFileWizardService.wizardModel;

  isShowCancelConfirmationModal = false;

  get currentStepIndex() {
    return this.generateFileWizardService.currentStepIndex;
  }

  get stepperConfig() {
    return this.generateFileWizardService.stepperConfig;
  }

  goToNextStep(): void {
    this.generateFileWizardService.goToNextStep();
  }

  goToPreviousStep(): void {
    this.generateFileWizardService.goToPreviousStep();
  }

  showCancelConfirmation(): void {
    this.isShowCancelConfirmationModal = true;
  }

  cancelWizard(isCanceled: boolean): void {
    isCanceled && this.generateFileWizardService.cancelWizard();
  }

  generateFile(): void {
    this.generateFileWizardService.generateFile();
  }

  isNextButtonDisabled(): boolean {
    return this.generateFileWizardService.isNextButtonDisabled();
  }

  isGenerateButtonDisabled(): boolean {
    return this.generateFileWizardService.isGenerateButtonDisabled();
  }

  isShowGenerateButton(): boolean {
    return this.generateFileWizardService.isShowGenerateButton();
  }

  handlePublicationTypeSelected(publicationType: PublicationType): void {
    this.generateFileWizardService.updatePublicationType(publicationType);
  }

  handleManufacturerSelected(manufacturer: Manufacturer): void {
    this.generateFileWizardService.updateManufacturer(manufacturer);
  }

  handleExportParametersChanged(exportParameters: Partial<ExportParameters>): void {
    this.generateFileWizardService.updateExportParameters(exportParameters);
  }
}
