import { Component, EventEmitter, Output, ViewChild, OnInit } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails, PropertyInfo, QuantityMappingDetail } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { filter, take } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { MapQuantitiesComponent } from './map-quantities/map-quantities.component';
import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties/select-toi-builder-properties.component';
import { AddModelSteps } from '../../assets/default-data/add-model-steps';
import { SelectModelPropertiesGridComponent } from './select-model-properties-grid/select-model-properties-grid.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-add-models',
  templateUrl: './add-models.component.html',
  styleUrls: ['./add-models.component.scss'],
})
export class AddModelsComponent implements OnInit{
  @Output() close = new EventEmitter();
  @ViewChild(SelectModelPropertiesGridComponent) private propertiesSelectionComponent: SelectModelPropertiesGridComponent;
  @ViewChild(MapQuantitiesComponent) private quantityMappingComponent: MapQuantitiesComponent;
  @ViewChild(SelectToiBuilderPropertiesComponent) private toiBuilderComponent: SelectToiBuilderPropertiesComponent;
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
  selectedProperties: PropertyInfo[] = [];
  selectedToiBuilderProperties: string[] = [];
  mappedQuantities: QuantityMappingDetail[] = [];
  public currentStep: AddModelSteps = AddModelSteps.ModelSelection;
  public addModelSteps = AddModelSteps;
  isAddModelTemplate: boolean = false;
  constructor(
    private modelsFacade: ModelsFacade,
    private estimatesApi: EstimatesApi,
    private featureFlagsApi: FeatureFlagsApi,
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

  ngOnInit(): void {
      this.featureFlagsApi.featureFlagData$.subscribe((featureFlagData) => {
        this.isAddModelTemplate = featureFlagData?.LC_AddModelTemplate;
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

  continueToAddProperties(selectedItemTypes: string[]) {
    this.selectedItemTypes = selectedItemTypes;
    this.moveToNextStep();
  }

  continueToMapQuantities(selectedProperties: PropertyInfo[]) {
    this.selectedProperties = selectedProperties;
    this.moveToNextStep();
  }

  continueToAddToiBuilderProperties(mappedQuantities: QuantityMappingDetail[]) {
    this.mappedQuantities = mappedQuantities;
    this.moveToNextStep();
  }

  addModel(selectedToiBuilderProperties: string[]) {
    this.selectedToiBuilderProperties = selectedToiBuilderProperties;
    this.emitClose();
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
                modelProperties: this.selectedProperties.map((property) => property.id),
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

  public emitClose() {
    this.close.emit();
  }

  public moveToPreviousStep(): void {
    if(this.currentStep > AddModelSteps.ItemTypeSelection) {
      switch (this.currentStep) {
        case AddModelSteps.TOIBuilder:
          this.selectedToiBuilderProperties = [];
          this.toiBuilderComponent?.reset();
          break;
        case AddModelSteps.QuantityMappings:
          this.mappedQuantities = [];
          this.quantityMappingComponent?.reset();
          break;
        case AddModelSteps.PropertiesSelection:
          this.selectedProperties = [];
          this.propertiesSelectionComponent?.reset();
          break;
        default:
          break;
      }

      this.currentStep -= 1;
    }
  }

  private moveToNextStep(): void {
    if(this.currentStep !== AddModelSteps.TOIBuilder) {
      this.currentStep += 1;
    }
  }
}
