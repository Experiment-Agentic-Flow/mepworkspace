import { Component, ViewChild, TemplateRef, Input, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { distinctUntilChanged, Observable, Subject, takeUntil } from 'rxjs';
import { Model3D, ActivePropertiesInfo, ProductPsetProperties, AdditionalPsets, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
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
  @Input() activePropertiesList: ActivePropertiesInfo[] = [];
  @Output() groupingApplied = new EventEmitter();
  selectedProperties: string[] = [];
  selectedModelInfo: { id: string; name: string };
  activePropertiesForSelectedModel: PsetDefinition[] = [];
  originalSelectedProperties: string[];

  constructor(
    private modelsApi: ModelsApi,
    private cdr: ChangeDetectorRef,
    private gridConfig: TakeoffItemGridConfig
  ) {}

  ngOnInit(): void {
    this.modelsApi.models$
      .pipe(
      //   distinctUntilChanged((prev, curr) => {
      //   const isEqual = JSON.stringify(prev) === JSON.stringify(curr);
      //   console.log('distinctUntilChanged:', { prev, curr, isEqual });
      //   return isEqual;
      // }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((models) => {
        if (models.length > 0) {
          this.selectedProperties = models[0].groupingDefinition;
          this.originalSelectedProperties = [...this.selectedProperties];
          this.selectedModelInfo = { id: models[0].id, name: models[0].name };
        }
      });
  }

  openDefineTakeoffItemsModal() {
    const processedActive3DPropertiesList =
      this.gridConfig.getActive3DPropertiesList()?.map((info) => ({
        ...info,
        activeProperties:
          info.activeProperties?.map((prop) => ({
            ...prop,
            id: prop.id ? prop.id : `${prop.propertyName},${prop.pSetName}`,
          })) || [],
      })) || [];
    this.activePropertiesForSelectedModel =
      processedActive3DPropertiesList.find((info) => info.jobModelId === this.selectedModelInfo?.id)
        ?.activeProperties || [];
    this.showDefineTakeoffItemsModal = true;
  }

  closeDefineTakeoffItemsModal() {
    this.showDefineTakeoffItemsModal = false;
  }

  onTagRemoval(id: string) {
    this.selectedProperties = this.selectedProperties.filter((item) => String(item) !== String(id));
    this.cdr.detectChanges();
  }

  isOptionSelected(optionId: string): boolean {
    return this.selectedProperties.includes(optionId);
  }

  onClickApplyButton() {
    if (!this.selectedModelInfo?.id || !this.selectedProperties?.length) {
      // Optionally handle error or validation
      return;
    }
    const original = this.originalSelectedProperties ?? [];
    const current = this.selectedProperties ?? [];
    const isChanged = original.length !== current.length || original.some((val, idx) => val !== current[idx]);

    if (!isChanged) {
      // No changes, do not update
      this.closeDefineTakeoffItemsModal();
      return;
    }
    const modelUpdateRequest: Update3DModelRequest = {
      id: this.selectedModelInfo.id,
      fieldName: 'groupingDefinition',
      updatedValue: this.selectedProperties,
    };
    this.modelsApi.updateModels([modelUpdateRequest]);
    this.groupingApplied.emit();
    this.closeDefineTakeoffItemsModal();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
