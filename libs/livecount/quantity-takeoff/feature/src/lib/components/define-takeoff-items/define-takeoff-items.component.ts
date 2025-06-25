import { Component, ViewChild, TemplateRef, Input, ChangeDetectorRef } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Model3D, ActivePropertiesInfo, ProductPsetProperties, AdditionalPsets, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { TakeoffItemGridConfig } from '../takeoff-item-grid/configuration/takeoff-item-grid-config';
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
  @Input() activePropertiesList: ActivePropertiesInfo[] = [];
  selectedProperties: string[] = [];
  selectedModelInfo: { id: string; name: string };
  activePropertiesForSelectedModel: any[] = [];

  constructor(private modelsApi: ModelsApi, private cdr: ChangeDetectorRef, private gridConfig: TakeoffItemGridConfig) {}

  ngOnInit(): void {
    this.modelsApi.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      if (models.length > 0) {
        this.selectedModelInfo = { id: models[0].id, name: models[0].name };
      }
    });
    this.updateActivePropertiesForSelectedModel();
    this.initializeSelectedProperties();
  }

  updateActivePropertiesForSelectedModel(): void {
    const processedActive3DPropertiesList = this.gridConfig.getActive3DPropertiesList()?.map(info => ({
      ...info,
      activeProperties: info.activeProperties?.map(prop => ({
        ...prop,
        id: prop.id ? prop.id : `${prop.propertyName},${prop.pSetName}`
      })) || []
    })) || [];
    this.activePropertiesForSelectedModel = processedActive3DPropertiesList.find(
      info => info.jobModelId === this.selectedModelInfo?.id
    )?.activeProperties || [];
  }

  openDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = true;
  }

  closeDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = false;
  }

  private initializeSelectedProperties(): void {
    if (this.activePropertiesList?.length > 0) {
      this.activePropertiesList.forEach((modelPropertyInfo) => {
        this.selectedProperties.push(
          ...modelPropertyInfo['activeProperties']
            .filter((item) => item.id === `${ProductPsetProperties.ProductName},${AdditionalPsets.Product}`)
            .map((item) => item.id)
        );
      });
    }
  }

  onTagRemoval(id: string) {
    this.selectedProperties = this.selectedProperties.filter((item) => String(item) !== String(id));
    this.cdr.markForCheck();
  }

  isOptionSelected(optionId: string): boolean {
    return this.selectedProperties.includes(optionId);
  }

  propertySelected(event) {
    // Prevent adding already-selected options
    const newSelection = event.value.filter((id) => !this.selectedProperties.includes(id));
    this.selectedProperties = [...this.selectedProperties, ...newSelection];
  }

  onClickApplyButton() {
    if (!this.selectedModelInfo?.id || !this.selectedProperties?.length) {
      // Optionally handle error or validation
      return;
    }
    const modelUpdateRequest: Update3DModelRequest = {
      id: this.selectedModelInfo.id,
      fieldName: 'groupingDefinition',
      updatedValue: JSON.stringify(this.selectedProperties)
    };
    this.modelsApi.updateModels([modelUpdateRequest]);
    this.closeDefineTakeoffItemsModal();
    
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
