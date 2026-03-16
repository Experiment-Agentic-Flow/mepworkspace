import { Component, EventEmitter, Input, OnDestroy, Output, Signal } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails, Template, TemplateOptions } from '@hcworkspace/livecount/models/model';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { filter, firstValueFrom, map, Subject, take, takeUntil } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '@hcworkspace/livecount/models/feature';
import { AddModelDialogService } from '../../services/add-model-dialog.service';
import { DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';

@Component({
  selector: 'mep-manage-models',
  templateUrl: './manage-models.component.html',
  styleUrls: ['./manage-models.component.scss'],
  providers: [AddModelDialogService],
  standalone: false,
})
export class ManageModelsComponent implements OnDestroy {
  @Input() isAddNewVersion = false; 
  @Input() modelName: string; 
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
  };
  selectedTemplate?: Template;
  public readonly isTemplateFlagEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.LC_AddModelTemplate
  );
  public isInitialStateChanged$ = this.addModelDialogService.isInitialStateChanged$;
  public saveAsTemplateName = '';
  public templateOptions = TemplateOptions;
  private unsubscribe$ = new Subject<void>();
  templateEdited: boolean = false;
  isModelSelected = false;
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

  onModelSelected(modelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  }): void {
    this.isModelSelected = modelDetails.allFilesPromises.length > 0;

    if (this.isModelSelected) {
      // Update model details
      this.selectedModelDetails = modelDetails;
    }
  }

  onItemTypesSelected(itemTypes: ItemType[]): void {
    this.selectedItemTypes = [...itemTypes];
    
  }

  async onAddModel(): Promise<void> {
    // For Add New Version mode: just close the dialog (actual functionality will be implemented later)
    if (this.isAddNewVersion) {
      this.emitClose();
      return;
    }

    // For Add Model mode: process the model as usual
    this.processModel();
    this.emitClose();
  }
  

  public cancelAddModel(): void {
    this.modelsFacade.CancelAddModel();
    this.emitClose();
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
      // modelProperties: selectedData.selectedProperties,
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
                selectedItemTypes: this.selectedItemTypes.map((item) => (typeof item === 'string' ? item : item.id)), // Use component's selected item types
                activeProperties: [],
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

  private emitClose() {
    this.close.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
