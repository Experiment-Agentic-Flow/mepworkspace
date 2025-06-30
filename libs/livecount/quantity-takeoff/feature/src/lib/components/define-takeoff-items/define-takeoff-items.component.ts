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
  selectedGroupingPropertyIds: string[] = [];
  selectedModelInfo: { id: string; name: string };
  selectedModelActiveProperties: PsetDefinition[] = [];
  initialGroupingPropertyIds: string[];

  constructor(
    private modelsApi: ModelsApi,
    private gridConfig: TakeoffItemGridConfig
  ) {}

  ngOnInit(): void {
    this.modelsApi.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      if (models.length > 0) {
        this.selectedGroupingPropertyIds = models[0].groupingDefinition ?? [];
        this.initialGroupingPropertyIds = [...this.selectedGroupingPropertyIds];
        this.selectedModelInfo = { id: models[0].id, name: models[0].name };
      }
    });
  }

  openDefineTakeoffItemsModal() {
    const activePropertiesWithGeneratedIds =
      this.gridConfig.getActive3DPropertiesList()?.map((info) => ({
        ...info,
        activeProperties:
          info.activeProperties?.map((prop) => ({
            ...prop,
            id: prop.id ? prop.id : `${prop.propertyName},${prop.pSetName}`,
          })),
      }));
    this.selectedModelActiveProperties =
      activePropertiesWithGeneratedIds.find((info) => info.jobModelId === this.selectedModelInfo?.id)
        ?.activeProperties || [];
    this.showDefineTakeoffItemsModal = true;
  }

  closeDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = false;
  }

  onTagRemoval(id: string) {
    this.selectedGroupingPropertyIds = this.selectedGroupingPropertyIds.filter((item) => String(item) !== String(id));
  }

  onClickApplyButton() {
    const isChanged = this.initialGroupingPropertyIds.length !== this.selectedGroupingPropertyIds.length || this.initialGroupingPropertyIds.some((val, idx) => val !== this.selectedGroupingPropertyIds[idx]);

    if (!isChanged) {
      // No changes, do not update
      this.closeDefineTakeoffItemsModal();
      return;
    }
    const modelUpdateRequest: Update3DModelRequest = {
      id: this.selectedModelInfo.id,
      fieldName: 'groupingDefinition',
      updatedValue: this.selectedGroupingPropertyIds,
    };
    this.modelsApi.updateModels([modelUpdateRequest]);
    this.groupingDefinitionUpdated.emit();
    this.closeDefineTakeoffItemsModal();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
