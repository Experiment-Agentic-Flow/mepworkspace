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

@Injectable()
export class AddModelDialogService implements OnDestroy {
  unsubscribe$ = new Subject<void>();
  public readonly itemTypes: ItemType[] = this.quantityTakeoffService.getItemTypes();

  private readonly allModelProperties = new BehaviorSubject<PropertyInfo[]>([]);
  private readonly selectedTemplate = new BehaviorSubject<Template | undefined>(undefined);
  private readonly selectedItemTypes = new BehaviorSubject<ItemType[]>(this.itemTypes);
  private readonly selectedModelProperties = new BehaviorSubject<PropertyInfo[]>([]);
  private readonly selectedQuantityFieldMappings = new BehaviorSubject<SelectedQuantityFieldMapping[]>([]);
  private readonly selectedToiBuilderProperties = new BehaviorSubject<string[]>([]);
  private readonly templateEdited = new Subject<boolean>();

  public readonly allModelProperties$ = this.allModelProperties.asObservable();
  public readonly selectedTemplate$ = this.selectedTemplate.asObservable();
  public readonly selectedItemTypes$ = this.selectedItemTypes.asObservable();
  public readonly selectedModelProperties$ = this.selectedModelProperties.asObservable();
  public readonly selectedQuantityFieldMappings$ = this.selectedQuantityFieldMappings.asObservable();
  public readonly selectedToiBuilderProperties$ = this.selectedToiBuilderProperties.asObservable();
  public readonly templateEdited$ = this.templateEdited.asObservable();
  public readonly isInitialStateChanged$: Observable<boolean>;

  constructor(
    private quantityTakeoffService: QuantityTakeoffService,
    private stateService: StateService
  ) {
    this.isInitialStateChanged$ = combineLatest([
      this.selectedItemTypes,
      this.selectedModelProperties,
      this.selectedQuantityFieldMappings,
      this.selectedToiBuilderProperties,
    ]).pipe(
      map(
        ([itemTypes, properties, quantityMappings, toiBuilderProperties]) =>
          itemTypes.length !== this.itemTypes.length ||
          properties.length !== 0 ||
          quantityMappings.length !== 0 ||
          toiBuilderProperties.length !== 0
      )
    );
    
    this.initialize();
  }

  initialize() {
    this.stateService.model3DProperties$
      .pipe(
        takeUntil(this.unsubscribe$)
      )
      .subscribe((properties) => {
        const allModelProperties = [
          ...(properties ?? []),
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
          this.processSelectedTemplate(template);
        }
      });
  }

  private processSelectedTemplate(template: Template) {
    this.templateEdited.next(false);
          const selectedItemTypes = this.itemTypes.filter((type) => template.itemTypes.includes(type.id));
          const allModelProperties = this.allModelProperties.getValue();
          const selectedModelProperties = allModelProperties.filter((property) => template.modelProperties.includes(property.id));
          const propertyIds = selectedModelProperties.map(x => x.id);
          const selectedQuantityFieldMappings = template.quantityMappings.map((mapping) => ({
            id: mapping.quantityName,
            name: MappingQuantities[mapping.quantityName],
            mappingFields: mapping.mappingFields.filter(field => propertyIds.includes(field))
          }));
          const selectedToiBuilderProperties = template.groupProperties.filter(field => propertyIds.includes(field));

          this.selectedItemTypes.next(selectedItemTypes);
          this.selectedModelProperties.next(selectedModelProperties);
          this.selectedQuantityFieldMappings.next(selectedQuantityFieldMappings);
          this.selectedToiBuilderProperties.next(selectedToiBuilderProperties);
  }

  getCurrentSelectedData() {
    const selectedItemTypes = this.selectedItemTypes.getValue();
    const selectedModelProperties = this.selectedModelProperties.getValue();
    const selectedQuantityFieldMappings = this.selectedQuantityFieldMappings.getValue();
    const selectedToiBuilderProperties = this.selectedToiBuilderProperties.getValue();
  
    return {
      selectedItemTypes: selectedItemTypes.map((itemType) => itemType.id),
      selectedProperties: selectedModelProperties.map((property) => property.id),
      mappedQuantities: selectedQuantityFieldMappings
        .filter((quantity) => quantity.mappingFields.length > 0)
        .map((quantity) => ({
          quantityName: quantity.id,
          mappingFields: quantity.mappingFields,
        })),
      selectedToiBuilderProperties,
    };
  }

  getCurrentSelectedData() {
    const selectedItemTypes = this.selectedItemTypes.getValue();
    const selectedModelProperties = this.selectedModelProperties.getValue();
    const selectedQuantityFieldMappings = this.selectedQuantityFieldMappings.getValue();
    const selectedToiBuilderProperties = this.selectedToiBuilderProperties.getValue();
  
    return {
      selectedItemTypes: selectedItemTypes.map((itemType) => itemType.id),
      selectedProperties: selectedModelProperties.map((property) => property.id),
      mappedQuantities: selectedQuantityFieldMappings
        .filter((quantity) => quantity.mappingFields.length > 0)
        .map((quantity) => ({
          quantityName: quantity.id,
          mappingFields: quantity.mappingFields,
        })),
      selectedToiBuilderProperties,
    };
  }

  setSelectedTemplate(template: Template) {
    this.selectedTemplate.next(template);
  }

  setSelectedItemTypes(itemTypes: ItemType[]) {
    if(this.selectedTemplate.getValue()) this.templateEdited.next(true);
    this.selectedItemTypes.next(itemTypes);
  }

  setSelectedProperties(selectedModelProperties: PropertyInfo[]) {
    if(this.selectedTemplate.getValue()) this.templateEdited.next(true);
    this.selectedModelProperties.next(selectedModelProperties);
    this.reconcileSelectedQuantityFieldMappings(selectedModelProperties);
    this.reconcileSelectedToiBuilderProperties(selectedModelProperties);
  }

  setSelectedQuantityFieldMappings(selectedQuantityFieldMappings: SelectedQuantityFieldMapping[]) {
    if(this.selectedTemplate.getValue()) this.templateEdited.next(true);
    this.selectedQuantityFieldMappings.next(selectedQuantityFieldMappings);
  }

  setSelectedToiBuilderProperties(selectedToiBuilderProperties: string[]) {
    if(this.selectedTemplate.getValue()) this.templateEdited.next(true);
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

  discardChangesToTemplate() {
    const template = this.selectedTemplate.getValue();
    if (template) {
      this.processSelectedTemplate(template);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}

export function getQuantityFields(): SelectedQuantityFieldMapping[] {
  return Object.keys(MappingQuantities).map((key) => {
    return { id: key as any, name: MappingQuantities[key], mappingFields: [] };
  });
}
