import { Component, EventEmitter, OnDestroy, OnInit, Output, Signal } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails, Template, TemplateOptions } from '@hcworkspace/livecount/models/model';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { distinctUntilChanged, filter, firstValueFrom, map, Subject, take, takeUntil } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '@hcworkspace/livecount/models/feature';
import { AddModelDialogService } from '../../services/add-model-dialog.service';
import { DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-add-models',
  templateUrl: './add-models.component.html',
  styleUrls: ['./add-models.component.scss'],
  providers: [AddModelDialogService],
  standalone: false,
})
export class AddModelsComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  selectedItemTypes: ItemType[] = [];
  isMetricJob: boolean = false;
  selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
    selectedItemTypes: ItemType[];
  };
  selectedTemplate?: Template;
  public currentStep: AddModelSteps = AddModelSteps.ModelSelection;
  public addModelSteps = AddModelSteps;
  public readonly isTemplateFlagEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.LC_AddModelTemplate
  );
  public isInitialStateChanged$ = this.addModelDialogService.isInitialStateChanged$;
  public isSaveAsNewTemplateProcessInitiated = false;
  public saveAsTemplateName = '';
  public templateOptions = TemplateOptions;
  private unsubscribe$ = new Subject<void>();
  templateEdited: boolean = false;
  constructor(
    private modelsFacade: ModelsFacade,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
    private dialog: DialogService,
    private addModelDialogService: AddModelDialogService
  ) {
    this.estimatesApi.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        take(1)
      )
      .subscribe((selectedEstimate) => {
        this.isMetricJob = selectedEstimate.measurementSystem === MeasurementSystem.MetricScale;
      });
  }
  continueToAddItemTypes(selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  }) {
    this.moveToNextStep();
  }

  hasModelSelected = false;
  canAddModel = false;

  onItemTypesSelected(itemTypes: ItemType[]): void {
    this.selectedItemTypes = itemTypes;
    this.checkCanAddModel();
  }

  private checkCanAddModel(): void {
    this.canAddModel = this.hasModelSelected && this.selectedItemTypes.length > 0;
  }
  async onAddModel(selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  }): Promise<void> {
    // Save model details
    this.selectedModelDetails = {
      ...selectedModelDetails,
      selectedItemTypes: this.selectedItemTypes,
    };

    // Show item types panel
    this.hasModelSelected = true;

    // Check if we can enable the add button
    this.checkCanAddModel();

    // Process only if both model and item types are selected
    if (this.canAddModel) {
      await this.processModel();
      this.emitClose();
    }
  }

  async addModel(): Promise<void> {
    this.emitClose();
    await this.checkAndSaveTemplate();
    this.processModel();
  }

  private async checkAndSaveTemplate(): Promise<void> {
    if (!this.selectedTemplate && this.isTemplateFlagEnabled()) {
      const template = await this.showSaveTemplatePrompt();
      if (template) {
        this.modelsFacade.saveTemplate(template);
      }
    }
  }

  private async showSaveTemplatePrompt(): Promise<Template | null> {
    const templateName = await firstValueFrom(this.dialog.open(SaveTemplateComponent, { width: '550px' }).afterClosed$);
    if (!templateName) return null;

    const selectedData = this.addModelDialogService.getCurrentSelectedData();
    return {
      id: null,
      name: templateName,
      itemTypes: selectedData.selectedItemTypes,
      modelProperties: selectedData.selectedProperties,
      quantityMappings: selectedData.mappedQuantities,
      groupProperties: selectedData.selectedToiBuilderProperties,
    };
  }
  async processModel(): Promise<void> {
    const selectedData = this.addModelDialogService.getCurrentSelectedData();

    Promise.all(this.selectedModelDetails.allFilesPromises)
      .then((files) => {
        if (files.length > 0) {
          files.forEach((file) => {
            let base64data: string;
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file.blob);
            fileReader.onloadend = () => {
              base64data = fileReader.result as string;
              const model: AddModelDetails = {
                id: Guid.create().toString(),
                connectFileId: file.connectFileId,
                name: file.fileName,
                thumbnailPath: base64data,
                status: '0',
                createdDate: new Date().toUTCString(),
                estimateId: this.selectedModelDetails.selectedEstimateId,
                projectId: this.selectedModelDetails.selectedProjectId,
                customerId: this.selectedModelDetails.selectedCustomerId,
                groupingDefinition: selectedData.selectedToiBuilderProperties,
                selectedItemTypes: this.selectedModelDetails.selectedItemTypes.map((item) =>
                  typeof item === 'string' ? item : item.id
                ), // Use only selected item types
                modelProperties: selectedData.selectedProperties,
              };
              this.modelsFacade.addModel(model);
            };
          });
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }

  public emitClose() {
    this.close.emit();
  }

  public moveToPreviousStep(): void {
    this.currentStep -= 1;
    this.isSaveAsNewTemplateProcessInitiated = false;
  }

  public moveToNextStep(): void {
    this.currentStep += 1;
    this.isSaveAsNewTemplateProcessInitiated = false;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
