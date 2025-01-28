import { ChangeDetectionStrategy, Component, EventEmitter, OnDestroy, OnInit, Output, Signal } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails, QuantityMappingDetail, Template } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { filter, firstValueFrom, map, Observable, Subject, take, takeUntil } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '@hcworkspace/livecount/models/feature';
import { AddModelDialogService } from '../../services/add-model-dialog.service';
import { DialogService } from '@ngneat/dialog';
import { SaveTemplateComponent } from '../save-template/save-template.component';

@Component({
  selector: 'mep-add-models',
  templateUrl: './add-models.component.html',
  styleUrls: ['./add-models.component.scss'],
  providers: [AddModelDialogService],
})
export class AddModelsComponent implements OnInit, OnDestroy {
  @Output() close = new EventEmitter();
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
  selectedItemTypes: string[] = [];
  selectedProperties: string[] = [];
  selectedToiBuilderProperties: string[] = [];
  mappedQuantities: QuantityMappingDetail[] = [];
  selectedTemplate: Template;
  templates$ = this.modelsFacade.templates$;
  public currentStep: AddModelSteps = AddModelSteps.ModelSelection;
  public addModelSteps = AddModelSteps;
  public readonly isTemplateFlagEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.LC_AddModelTemplate
  );
  private unsubscribe$ = new Subject<void>();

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

  public ngOnInit(): void {
    this.modelsFacade.getAllTemplates();
    this.addModelDialogService.resetState();

    this.addModelDialogService.selectedItemTypes$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedItemTypes) => {
      this.selectedItemTypes = selectedItemTypes.map((itemType) => itemType.id);
    });

    this.addModelDialogService.selectedModelProperties$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedModelProperties) => {
        this.selectedProperties = selectedModelProperties.map((property) => property.id);
      });

    this.addModelDialogService.mappedQuantities$.pipe(takeUntil(this.unsubscribe$)).subscribe((mappedQuantities) => {
      this.mappedQuantities = mappedQuantities;
    });

    this.addModelDialogService.selectedToiBuilderProperties$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedToiBuilderProperties) => {
        this.selectedToiBuilderProperties = selectedToiBuilderProperties;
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
    this.selectedModelDetails = selectedModelDetails;
    this.moveToNextStep();
  }

  continueToAddProperties() {
    this.moveToNextStep();
  }

  continueToMapQuantities() {
    this.moveToNextStep();
  }

  continueToAddToiBuilderProperties() {
    this.moveToNextStep();
  }

  async addModel(): Promise<void> {
    this.emitClose();
    await this.checkAndSaveTemplate();
    this.processModel();
  }

  private async checkAndSaveTemplate(): Promise<void> {
    if (!this.selectedTemplate && this.isTemplateFlagEnabled()) {
      const template = await firstValueFrom(this.showSaveTemplatePrompt());
      if (template) {
        this.modelsFacade.saveTemplate(template);
      }
    }
  }

  private showSaveTemplatePrompt(): Observable<Template | null> {
    return this.dialog.open(SaveTemplateComponent, { width: '550px' }).afterClosed$.pipe(
      map((templateName) => {
        return !templateName
          ? null
          : {
              id: null,
              name: templateName,
              itemTypes: this.selectedItemTypes,
              modelProperties: this.selectedProperties,
              quantityMappings: this.mappedQuantities,
              groupProperties: this.selectedToiBuilderProperties,
            };
      })
    );
  }

  processModel(): void {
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
                groupProperties: this.selectedToiBuilderProperties,
                itemTypes: this.selectedItemTypes,
                modelProperties: this.selectedProperties,
                quantityMappings: this.mappedQuantities,
                isMetricJob: this.isMetricJob,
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

  onTemplateChange(event: Template) {
    this.addModelDialogService.setSelectedTemplate(event);
  }

  public emitClose() {
    this.close.emit();
  }

  public moveToPreviousStep(): void {
    this.currentStep -= 1;
  }

  private moveToNextStep(): void {
    if (this.currentStep !== AddModelSteps.TOIBuilder) {
      this.currentStep += 1;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
