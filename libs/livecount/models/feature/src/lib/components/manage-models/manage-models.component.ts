import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails, AddModelVersionDetails } from '@hcworkspace/livecount/models/model';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { filter, Subject, take } from 'rxjs';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { DxPopupModule } from 'devextreme-angular';
import { TranslocoDirective } from '@jsverse/transloco';
import { SelectModelItemTypesComponent } from './select-item-types/select-model-item-types.component';
import { ModelFileVersionSelectorComponent } from './model-file-version-selector/model-file-version-selector.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-manage-models',
  standalone: true,
  templateUrl: './manage-models.component.html',
  styleUrls: ['./manage-models.component.scss'],
  imports: [
    CommonModule,
    DxPopupModule,
    TranslocoDirective,
    SelectModelItemTypesComponent,
    ModelFileVersionSelectorComponent,
  ],
})
export class ManageModelsComponent implements OnDestroy {
  @Input() isAddNewVersion = false;
  @Input() modelName: string;
  @Input() modelId: string;
  @Output() close = new EventEmitter();
  selectedItemTypes: ItemType[] = [];
  isMetricJob: boolean = false;
  selectedEstimateName = '';
  selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
      versionId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  };
  isModelSelected = false;
  private unsubscribe$ = new Subject<void>();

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
        this.selectedEstimateName = selectedEstimate.name;
      });
  }

  onModelSelected(modelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
      versionId: string;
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

  /**
   * Handles the confirmation action for adding a model or a new version of an existing model.
   *
   * - **Add Model Mode**: Processes and adds the selected model with item types.
   * - **Add New Version Mode**: Resolves the selected file, converts its thumbnail to base64,
   *   and dispatches an `addModelVersion` action through the facade.
   */
  async onConfirm(): Promise<void> {
    if (this.isAddNewVersion) {
      this.processModelVersion();
    } else {
      this.processModel();
    }
    this.emitClose();
  }

  public cancelAddModel(): void {
    this.modelsFacade.cancelAddModel();
    this.emitClose();
  }

  async processModelVersion(): Promise<void> {
    Promise.all(this.selectedModelDetails.allFilesPromises)
      .then((files) => {
        if (files.length > 0) {
          const file = files[0];
          const fileReader = new FileReader();
          fileReader.readAsDataURL(file.blob);
          fileReader.onloadend = () => {
            const base64data = fileReader.result as string;
            const details: AddModelVersionDetails = {
              modelId: this.modelId,
              connectFileId: file.connectFileId,
              versionId: file.versionId,
              name: file.fileName,
              thumbnailPath: base64data,
            };
            this.modelsFacade.addModelVersion(details);
          };
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }

  async processModel(): Promise<void> {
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
                versionId: file.versionId,
                name: file.fileName,
                thumbnailPath: base64data,
                status: '0',
                createdDate: new Date().toUTCString(),
                estimateId: this.selectedModelDetails.selectedEstimateId,
                customerId: this.selectedModelDetails.selectedCustomerId,
                groupingDefinition: [],
                selectedItemTypes: this.selectedItemTypes.map((item) => (typeof item === 'string' ? item : item.id)),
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
