import { Component, DestroyRef, inject, Output, EventEmitter, Input, ChangeDetectionStrategy } from '@angular/core';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Model3D, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-define-takeoff-items',
  templateUrl: './define-takeoff-items.component.html',
  styleUrls: ['./define-takeoff-items.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DefineTakeoffItemsComponent {
  private readonly destroyRef = inject(DestroyRef);
  modelPropertyStructureMap = new Map<string, ModelPropertyStructure>();
  showDefineTakeoffItemsModal = false;
  models$: Observable<Model3D[]>;
  @Output() groupingDefinitionUpdated = new EventEmitter();
  @Input() disabled = false;

  constructor(private modelsApi: ModelsApi) {}

  ngOnInit(): void {
    this.modelsApi.models$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((models) => {
      // Process each model and store in the map
      models.forEach((model) => {
        const groupingDefinition = model.groupingDefinition ?? [];
        const activeProperties = model.activeProperties || [];

        this.modelPropertyStructureMap.set(model.id, {
          id: model.id,
          name: model.activeVersion.name,
          groupingPropertyIds: [...groupingDefinition],
          activeProperties: activeProperties.map((prop) => ({
            ...prop,
            id: `${prop.propertyName},${prop.pSetName}_${model.id}`,
          })),
          initialGroupingPropertyIds: [...groupingDefinition],
        });
      });
    });
  }

  get hasEmptyGroupingProperties(): boolean {
    return Array.from(this.modelPropertyStructureMap.values()).some((model) => model.groupingPropertyIds.length === 0);
  }

  get hasGroupingDefinitionsChanged(): boolean {
    if (this.hasEmptyGroupingProperties) {
      return false;
    }

    const modelPropertyStructures = Array.from(this.modelPropertyStructureMap.values());

    // Check if there are actual changes from initial state
    return modelPropertyStructures.some(
      (model) =>
        model.groupingPropertyIds.length !== model.initialGroupingPropertyIds.length ||
        model.groupingPropertyIds.some((val, idx) => val !== model.initialGroupingPropertyIds[idx])
    );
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
    if (!this.hasGroupingDefinitionsChanged) {
      this.closeDefineTakeoffItemsModal();
      return;
    }
    this.saveGroupingDefinitions();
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
}
interface ModelPropertyStructure {
  id: string;
  name: string;
  groupingPropertyIds: string[];
  activeProperties: PsetDefinition[];
  initialGroupingPropertyIds: string[];
}
