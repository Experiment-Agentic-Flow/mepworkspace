import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Guid } from 'guid-typescript';
import { AddModelDetails } from '@hcworkspace/livecount/models/model';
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
    fileName: string;
    connectFileId: string;
    versionId: string;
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
    fileName: string;
    connectFileId: string;
    versionId: string;
  }): void {
    this.isModelSelected = !!modelDetails.connectFileId;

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
   * - **Add New Version Mode**: Resolves the selected file and dispatches an `addModelVersion` action.
   *   The effect will handle thumbnail fetching.
   */
  onConfirm(): void {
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

  processModelVersion(): void {
    this.modelsFacade.addModelVersion({
      modelId: this.modelId,
      connectFileId: this.selectedModelDetails.connectFileId,
      versionId: this.selectedModelDetails.versionId,
      name: this.selectedModelDetails.fileName,
      thumbnailPath: '',
    });
  }

  processModel(): void {
    const model: AddModelDetails = {
      id: Guid.create().toString(),
      connectFileId: this.selectedModelDetails.connectFileId,
      versionId: this.selectedModelDetails.versionId,
      name: this.selectedModelDetails.fileName,
      thumbnailPath: '',
      status: '0',
      createdDate: new Date().toUTCString(),
      groupingDefinition: [],
      selectedItemTypes: this.selectedItemTypes.map((item) => (typeof item === 'string' ? item : item.id)),
      activeProperties: [],
    };
    this.modelsFacade.addModel(model);
  }

  private emitClose() {
    this.close.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
