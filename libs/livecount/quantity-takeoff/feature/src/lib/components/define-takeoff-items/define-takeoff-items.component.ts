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
  modelPropertyStructureMap = new Map<string, ModelPropertyStructure>();
  showDefineTakeoffItemsModal = false;
  models$: Observable<Model3D[]>;
  @Output() groupingDefinitionUpdated = new EventEmitter();

  constructor(
    private modelsApi: ModelsApi,
    private gridConfig: TakeoffItemGridConfig
  ) {}

  ngOnInit(): void {
    const activePropertiesList = this.gridConfig.getActive3DPropertiesList();
    this.modelsApi.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      // Process each model and store in the map
      models.forEach((model) => {
        const groupingDefinition = model.groupingDefinition ?? [];
        // Find active properties for this model
        const modelProperties =
          activePropertiesList?.find((info) => info.jobModelId === model.id)?.activeProperties || [];

        this.modelPropertyStructureMap.set(model.id, {
          id: model.id,
          name: model.name,
          groupingPropertyIds: [...groupingDefinition],
          activeProperties: modelProperties.map((prop) => ({
            ...prop,
            id: `${prop.propertyName},${prop.pSetName}`,
          })),
          initialGroupingPropertyIds: [...groupingDefinition],
        });
      });
    });
  }

  openDefineTakeoffItemsModal(): void {
    this.showDefineTakeoffItemsModal = true;
  }

  closeDefineTakeoffItemsModal(): void {
    this.showDefineTakeoffItemsModal = false;
  }

  onTagRemoval(modelId: string, propertyId: string): void {
    const modelPropertyStructure = this.modelPropertyStructureMap.get(modelId);
    if (modelPropertyStructure) {
      modelPropertyStructure.groupingPropertyIds = modelPropertyStructure.groupingPropertyIds.filter(
        (id) => String(id) !== String(propertyId)
      );
      this.modelPropertyStructureMap.set(modelId, modelPropertyStructure);
    }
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
  hasGroupingDefinitionsChanged(): boolean {
    const modelPropertyStructures = Array.from(this.modelPropertyStructureMap.values());

    const hasEmptyGroupingProperties = modelPropertyStructures.some((model) => model.groupingPropertyIds.length === 0);
    if (hasEmptyGroupingProperties) {
      return false;
    }

    // Check if there are actual changes from initial state
    return modelPropertyStructures.some(
      (model) =>
        model.groupingPropertyIds.length !== model.initialGroupingPropertyIds.length ||
        model.groupingPropertyIds.some((val, idx) => val !== model.initialGroupingPropertyIds[idx])
    );
  }

  /**
   * Saves the updated grouping definitions for all models
   */
  private saveGroupingDefinitions(): void {
    // Create update requests for all models
    const modelUpdateRequest: Update3DModelRequest[] = Array.from(this.modelPropertyStructureMap.entries()).map(
      ([modelId, model]) => ({
        id: modelId,
        fieldName: 'groupingDefinition',
        updatedValue: model.groupingPropertyIds,
      })
    );

    // Send update requests to API
    this.modelsApi.updateModels(modelUpdateRequest);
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
interface ModelPropertyStructure {
  id: string;
  name: string;
  groupingPropertyIds: string[];
  activeProperties: PsetDefinition[];
  initialGroupingPropertyIds: string[];
}
