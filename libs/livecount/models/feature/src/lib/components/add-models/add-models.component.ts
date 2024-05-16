import { Component, EventEmitter, Output } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails } from '@hcworkspace/livecount/models/model';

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

  constructor(private modelsFacade: ModelsFacade) {}

  toggleAddModelModal() {
    this.isSelectModelModalVisible = !this.isSelectModelModalVisible;
    this.close.emit();
  }

  toggleSelectItemTypesModal() {
    this.isSelectItemTypesModalVisible = !this.isSelectItemTypesModalVisible;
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
    let modelId: any;
    Promise.all(this.selectedModelDetails.allFilesPromises).then((files) => {
      if (files.length > 0) {
        files.forEach((file) => {
          const fileReader = new FileReader();
          fileReader.readAsDataURL(file.blob);
          fileReader.onloadend = () => {
            modelId = file.connectFileId;
            this.modelsFacade.loadModelProperties([modelId]);
          };
        });
      }
    });
  }

  addModel(selectedProperties: string[]) {
    this.toggleSelectItemTypesModal();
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
                itemTypes: this.selectedItemTypes,
                modelProperties: selectedProperties,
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

  continueToAddProperties(selectedItemTypes: string[]) {
    this.toggleSelectItemTypesModal();
    this.toggleSelectPropertiesModal();
    this.selectedItemTypes = selectedItemTypes;
  }
  toggleSelectPropertiesModal() {
    this.isSelectPropertiesModalVisible = !this.isSelectPropertiesModalVisible;
    this.close.emit();
  }
}
