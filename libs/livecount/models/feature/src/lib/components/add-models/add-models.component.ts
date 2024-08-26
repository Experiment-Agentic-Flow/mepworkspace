import { Component, EventEmitter, Output } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails, PropertyInfo, QuantityMappingDetail } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { filter, take } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';

@Component({
  selector: 'mep-add-models',
  templateUrl: './add-models.component.html',
  styleUrls: ['./add-models.component.scss'],
})
export class AddModelsComponent {
  @Output() close = new EventEmitter();

  isSelectModelModalVisible: boolean = true;
  isSelectItemTypesModalVisible = false;
  isSelectPropertiesModalVisible: boolean = false;
  isMapQuantitiesModalVisible: boolean = false;
  isSelectToiBuilderPropertiesModalVisible: boolean = false;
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
  constructor(
    private modelsFacade: ModelsFacade,
    private estimatesApi: EstimatesApi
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

  toggleAddModelModal() {
    this.isSelectModelModalVisible = !this.isSelectModelModalVisible;
    this.close.emit();
  }

  toggleSelectItemTypesModal() {
    this.isSelectItemTypesModalVisible = !this.isSelectItemTypesModalVisible;
    this.close.emit();
  }

  toggleSelectPropertiesModal() {
    this.isSelectPropertiesModalVisible = !this.isSelectPropertiesModalVisible;
    this.close.emit();
  }

  toggleSelectToiBuilderPropertiesModal() {
    this.isSelectToiBuilderPropertiesModalVisible = !this.isSelectToiBuilderPropertiesModalVisible;
    this.close.emit();
  }

  toggleMapQuantitiesModal() {
    this.isMapQuantitiesModalVisible = !this.isMapQuantitiesModalVisible;
    this.close.emit();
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
    this.toggleAddModelModal();
    this.toggleSelectItemTypesModal();
    this.selectedModelDetails = selectedModelDetails;
  }

  continueToAddProperties(selectedItemTypes: string[]) {
    this.toggleSelectItemTypesModal();
    this.toggleSelectPropertiesModal();
    this.selectedItemTypes = selectedItemTypes;
  }

  continueToMapQuantities(selectedProperties: PropertyInfo[]) {
    this.selectedProperties = selectedProperties;
    this.toggleSelectPropertiesModal();
    this.toggleMapQuantitiesModal();
  }

  continueToAddToiBuilderProperties(mappedQuantities: QuantityMappingDetail[]) {
    this.mappedQuantities = mappedQuantities;
    this.toggleMapQuantitiesModal();
    this.toggleSelectToiBuilderPropertiesModal();
  }

  addModel(selectedToiBuilderProperties: string[]) {
    this.selectedToiBuilderProperties = selectedToiBuilderProperties;
    this.toggleSelectToiBuilderPropertiesModal();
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
}
