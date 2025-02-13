import {
  AdditionalPsets,
  PropertyInfo,
  SelectedQuantityFieldMapping,
  Template,
} from '@hcworkspace/livecount/models/model';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { BehaviorSubject, combineLatest, filter, map, Observable, Subject, takeUntil } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { getPropertiesForAdditionalPSet } from '@hcworkspace/livecount/models/data-access';
import { Injectable, OnDestroy } from '@angular/core';
import { MappingQuantities } from '../assets/default-data/mapping-quantities';
import { isEqual } from 'lodash-es';

@Injectable()
export class AddModelDialogService implements OnDestroy {
  unsubscribe$ = new Subject<void>();
  public readonly itemTypes: ItemType[] = this.quantityTakeoffService.getItemTypes();
  private isTemplateChange = false;

  private readonly allModelProperties = new BehaviorSubject<PropertyInfo[]>([]);
  private readonly selectedTemplate = new BehaviorSubject<Template | undefined>(undefined);
  private readonly selectedItemTypes = new BehaviorSubject<ItemType[]>(this.itemTypes);
  private readonly selectedModelProperties = new BehaviorSubject<PropertyInfo[]>([]);
  private readonly selectedQuantityFieldMappings = new BehaviorSubject<SelectedQuantityFieldMapping[]>([]);
  private readonly selectedToiBuilderProperties = new BehaviorSubject<string[]>([]);

  public readonly allModelProperties$ = this.allModelProperties.asObservable();
  public readonly selectedTemplate$ = this.selectedTemplate.asObservable();
  public readonly selectedItemTypes$ = this.selectedItemTypes.asObservable();
  public readonly selectedModelProperties$ = this.selectedModelProperties.asObservable();
  public readonly selectedQuantityFieldMappings$ = this.selectedQuantityFieldMappings.asObservable();
  public readonly selectedToiBuilderProperties$ = this.selectedToiBuilderProperties.asObservable();
  public readonly isInitialStateChanged$: Observable<boolean>;

  constructor(
    private quantityTakeoffService: QuantityTakeoffService,
    private stateService: StateService
  ) {
    this.isInitialStateChanged$ = combineLatest([
      this.selectedItemTypes,
      this.selectedModelProperties,
      this.selectedQuantityFieldMappings,
      this.selectedToiBuilderProperties
    ])
    .pipe(map(() => !this.checkIfInitialState()));
    
    this.initialize();
  }

  initialize() {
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
          this.isTemplateChange = true;
          const selectedItemTypes = this.itemTypes.filter((type) => template.itemTypes.includes(type.id));
          const selectedModelProperties = this.allModelProperties
            .getValue()
            .filter((property) => template.modelProperties.includes(property.id));
          const selectedQuantityFieldMappings = template.quantityMappings.map((mapping) => ({
            id: mapping.quantityName,
            name: MappingQuantities[mapping.quantityName],
            mappingFields: mapping.mappingFields,
          }));
          const selectedToiBuilderProperties = template.groupProperties;

          this.selectedItemTypes.next(selectedItemTypes);
          this.selectedModelProperties.next(selectedModelProperties);
          this.selectedQuantityFieldMappings.next(selectedQuantityFieldMappings);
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

    if (!this.isTemplateChange) {
      this.reconcileSelectedQuantityFieldMappings(selectedModelProperties);
      this.reconcileSelectedToiBuilderProperties(selectedModelProperties);
    }

    this.isTemplateChange = false;
  }

  setSelectedQuantityFieldMappings(selectedQuantityFieldMappings: SelectedQuantityFieldMapping[]) {
    this.selectedQuantityFieldMappings.next(selectedQuantityFieldMappings);
  }

  setSelectedToiBuilderProperties(selectedToiBuilderProperties: string[]) {
    this.selectedToiBuilderProperties.next(selectedToiBuilderProperties);
  }

  reconcileSelectedQuantityFieldMappings(selectedModelProperties: PropertyInfo[]) {
    const selectedQuantityFieldMappings = this.selectedQuantityFieldMappings.getValue().map((mapping) => ({
      ...mapping,
      mappingFields: mapping.mappingFields.filter((field) =>
        selectedModelProperties.some((property) => property.id === field)
      ),
    }));
    this.setSelectedQuantityFieldMappings(selectedQuantityFieldMappings);
  }

  reconcileSelectedToiBuilderProperties(selectedModelProperties: PropertyInfo[]) {
    const selectedToiBuilderProperties = this.selectedToiBuilderProperties
      .getValue()
      .filter((property) => selectedModelProperties.some((selectedProperty) => selectedProperty.id === property));
    this.setSelectedToiBuilderProperties(selectedToiBuilderProperties);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private checkIfInitialState(): boolean {
    return (
      this.selectedItemTypes.value.length === this.itemTypes.length &&
      this.selectedModelProperties.value.length === 0 &&
      this.selectedQuantityFieldMappings.value.length === 0 &&
      this.selectedToiBuilderProperties.value.length === 0
    );
  }
}

export function getQuantityFields(): SelectedQuantityFieldMapping[] {
  return Object.keys(MappingQuantities).map((key) => {
    return { id: key as any, name: MappingQuantities[key], mappingFields: [] };
  });
}
