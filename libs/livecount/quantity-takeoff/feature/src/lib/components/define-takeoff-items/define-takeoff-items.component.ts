import { Component, Output, EventEmitter } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Model3D, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { TakeoffItemGridConfig } from '../takeoff-item-grid/configuration/takeoff-item-grid-config';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
@Component({
  selector: 'mep-define-takeoff-items',
  templateUrl: './define-takeoff-items.component.html',
  styleUrls: ['./define-takeoff-items.component.scss'],
  standalone: false,
})
export class DefineTakeoffItemsComponent {
  private unsubscribe$ = new Subject<void>();
  showDefineTakeoffItemsModal = false;
  models$: Observable<Model3D[]>;
  @Output() groupingDefinitionUpdated = new EventEmitter();
  currentGroupingPropertyIds: string[] = [];
  defaultModelInfo: { id: string; name: string };
  defaultModelActiveProperties: PsetDefinition[] = [];
  initialGroupingPropertyIds: string[];

  constructor(
    private modelsApi: ModelsApi,
    private gridConfig: TakeoffItemGridConfig
  ) {}

  ngOnInit(): void {
    this.modelsApi.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      if (models.length > 0) {
        this.currentGroupingPropertyIds = models[0].groupingDefinition ?? [];
        this.initialGroupingPropertyIds = [...this.currentGroupingPropertyIds];
        this.defaultModelInfo = { id: models[0].id, name: models[0].name };
      }
    });
  }

  openDefineTakeoffItemsModal() {
    const modelId = this.defaultModelInfo?.id;
    this.gridConfig.getActive3DPropertiesList()?.map((info) => {
      const processedInfo = {
        ...info,
        activeProperties: info.activeProperties?.map((prop) => ({
          ...prop,
          id: `${prop.propertyName},${prop.pSetName}`,
        })),
      };

      // Extract active model properties during the mapping
      if (info.jobModelId === modelId) {
        this.defaultModelActiveProperties = processedInfo.activeProperties || [];
      }
    });
    this.showDefineTakeoffItemsModal = true;
  }

  closeDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = false;
  }

  onTagRemoval(id: string) {
    this.currentGroupingPropertyIds = this.currentGroupingPropertyIds.filter((item) => String(item) !== String(id));
  }

  /**
   * Handles the apply button click by checking for changes and submitting updates if needed
   */
  onClickApplyButton(): void {
    if (!this.hasGroupingDefinitionsChanged()) {
      this.closeDefineTakeoffItemsModal();
      return;
    }
    this.saveGroupingDefinitions();
  }

  /**
   * Determines if the grouping definitions have changed from their initial state
   * @returns True if changes were made, false otherwise
   */
  private hasGroupingDefinitionsChanged(): boolean {
    return (
      this.initialGroupingPropertyIds.length !== this.currentGroupingPropertyIds.length ||
      this.initialGroupingPropertyIds.some((val, idx) => val !== this.currentGroupingPropertyIds[idx])
    );
  }

  /**
   * Saves the updated grouping definitions to the model
   */
  private saveGroupingDefinitions(): void {
    const modelUpdateRequest: Update3DModelRequest = {
      id: this.defaultModelInfo.id, // Assuming you renamed modelSelectionInfo to activeModelContext
      fieldName: 'groupingDefinition',
      updatedValue: this.currentGroupingPropertyIds,
    };

    this.modelsApi.updateModels([modelUpdateRequest]);
    this.notifyChangesAndCloseModal();
  }

  /**
   * Notifies listeners of changes and closes the modal
   */
  private notifyChangesAndCloseModal(): void {
    this.groupingDefinitionUpdated.emit();
    this.closeDefineTakeoffItemsModal();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
