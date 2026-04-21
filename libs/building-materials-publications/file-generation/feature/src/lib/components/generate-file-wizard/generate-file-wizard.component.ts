import { Component, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import {
  ExportParameters,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxMultiViewModule } from 'devextreme-angular';
import { GenerateFileWizardService } from '../../services';
import { CancelConfirmationModalComponent } from './cancel-confirmation-modal/cancel-confirmation-modal.component';
import { ExportParametersComponent } from './export-parameters/export-parameters.component';
import { SelectManufacturerComponent } from './select-manufacturer/select-manufacturer.component';
import { SelectPublicationTypeComponent } from './select-publication-type/select-publication-type.component';

@Component({
  selector: 'mep-generate-file-wizard',
  imports: [
    DxMultiViewModule,
    SelectPublicationTypeComponent,
    SelectManufacturerComponent,
    ExportParametersComponent,
    CancelConfirmationModalComponent,
    SharedUserInterfaceMepSpinnerModule,
  ],
  templateUrl: './generate-file-wizard.component.html',
  styleUrls: ['./generate-file-wizard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [GenerateFileWizardService],
})
export class GenerateFileWizardComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly generateFileWizardService = inject(GenerateFileWizardService);
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  readonly loading = signal(false);
  readonly exportError = toSignal(this.fileGenerationFacade.exportError$);

  protected wizardModel = this.generateFileWizardService.wizardModel;

  isShowCancelConfirmationModal = false;

  constructor() {
    effect(() => {
      const error = this.exportError();
      if (error) {
        // TODO: implement error handling (show error message to the user)
        this.loading.set(false);
        this.generateFileWizardService.completeWizard();
      }
    });
  }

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
    this.loading.set(true);
    this.fileGenerationFacade.createExport(this.wizardModel().exportParameters);

    this.fileGenerationFacade.createdExportId$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((exportId) => {
      if (exportId) {
        this.loading.set(false);
        this.generateFileWizardService.completeWizard();
      }
    });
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
