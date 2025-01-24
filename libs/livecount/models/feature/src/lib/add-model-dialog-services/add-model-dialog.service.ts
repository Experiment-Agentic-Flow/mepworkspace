import { AdditionalPsets, PropertyInfo, QuantityMappingDetail, Template } from '@hcworkspace/livecount/models/model';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { BehaviorSubject, filter, Subject, takeUntil } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { getPropertiesForAdditionalPSet } from '@hcworkspace/livecount/models/data-access';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AddModelDialogService {
  unsubscribe$ = new Subject<void>();
  allItemTypes: ItemType[] = [];

  allModelProperties = new BehaviorSubject<PropertyInfo[]>([]);
  selectedTemplate = new BehaviorSubject<Template | undefined>(undefined);
  selectedItemTypes = new BehaviorSubject<ItemType[]>([]);
  selectedModelProperties = new BehaviorSubject<PropertyInfo[]>([]);
  mappedQuantities = new BehaviorSubject<QuantityMappingDetail[]>([]);
  selectedToiBuilderProperties = new BehaviorSubject<string[]>([]);

  allModelProperties$ = this.allModelProperties.asObservable();
  selectedTemplate$ = this.selectedTemplate.asObservable();
  selectedItemTypes$ = this.selectedItemTypes.asObservable();
  selectedModelProperties$ = this.selectedModelProperties.asObservable();
  mappedQuantities$ = this.mappedQuantities.asObservable();
  selectedToiBuilderProperties$ = this.selectedToiBuilderProperties.asObservable();

  constructor(
    private quantityTakeoffService: QuantityTakeoffService,
    private stateService: StateService
  ) {
    this.initialize();
  }

  initialize() {
    const itemTypes = this.quantityTakeoffService.getItemTypes();
    this.selectedItemTypes.next(itemTypes);

    this.stateService.model3DProperties$
      .pipe(
        filter((properties) => properties !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((properties) => {
        const allModelProperties = [
          ...properties,
          ...getPropertiesForAdditionalPSet(AdditionalPsets.ReferenceObject),
          ...getPropertiesForAdditionalPSet(AdditionalPsets.PresentationLayers),
          ...getPropertiesForAdditionalPSet(AdditionalPsets.Product),
        ].sort((a, b) => a.id.localeCompare(b.id));
        this.allModelProperties.next(allModelProperties);
      });

      this.selectedTemplate$
      .pipe(
        filter((template) => template !== undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((template) => {
        if (template) {
          const selectedItemTypes = this.allItemTypes.filter((type) => template.itemTypes.includes(type.id));
          const selectedModelProperties = this.allModelProperties.getValue().filter((property) => template.modelProperties.includes(property.id));
          const mappedQuantities = template.quantityMappings;
          const selectedToiBuilderProperties = template.groupProperties;

          this.selectedItemTypes.next(selectedItemTypes);
          this.selectedModelProperties.next(selectedModelProperties);
          this.mappedQuantities.next(mappedQuantities);
          this.selectedToiBuilderProperties.next(selectedToiBuilderProperties);
        }
      });
  }

  setSelectedTemplate(template: Template) {
    this.selectedTemplate.next(template);
  }

  setSelectedItemTypes(itemTypes: ItemType[]) {
    this.selectedItemTypes.next(itemTypes);
  }

  setSelectedProperties(selectedModelProperties: PropertyInfo[]) {
    this.selectedModelProperties.next(selectedModelProperties);
  }

  setMappedQuantities(mappedQuantities: QuantityMappingDetail[]) {
    this.mappedQuantities.next(mappedQuantities);
  }

  setSelectedToiBuilderProperties(selectedToiBuilderProperties: string[]) {
    this.selectedToiBuilderProperties.next(selectedToiBuilderProperties);
  }

  destroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
