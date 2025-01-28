import { TestBed } from '@angular/core/testing';
import { AddModelDialogService, getQuantityFields } from './add-model-dialog.service';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { StateService } from '../application-services/state.service';
import { BehaviorSubject } from 'rxjs';
import { AdditionalPsets, PropertyInfo, QuantityField, QuantityMappingDetail, Template } from '@hcworkspace/livecount/models/model';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { getPropertiesForAdditionalPSet } from '@hcworkspace/livecount/models/data-access';
import { MappingQuantities } from '../assets/default-data/mapping-quantities';

describe('AddModelDialogService', () => {
  let service: AddModelDialogService;
  let quantityTakeoffService: jest.Mocked<QuantityTakeoffService>;
  let stateService: jest.Mocked<StateService>;

  beforeEach(() => {
    const quantityTakeoffServiceMock = {
      getItemTypes: jest.fn()
    } as unknown as jest.Mocked<QuantityTakeoffService>;

    const stateServiceMock = {
      model3DProperties$: new BehaviorSubject<PropertyInfo[]>([])
    } as unknown as jest.Mocked<StateService>;

    TestBed.configureTestingModule({
      providers: [
        AddModelDialogService,
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
        { provide: StateService, useValue: stateServiceMock }
      ]
    });

    service = TestBed.inject(AddModelDialogService);
    quantityTakeoffService = TestBed.inject(QuantityTakeoffService) as jest.Mocked<QuantityTakeoffService>;
    stateService = TestBed.inject(StateService) as jest.Mocked<StateService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize item types and model properties', () => {
    const itemTypes: ItemType[] = [{ id: '1', name: 'Type1' }];
    const properties: PropertyInfo[] = [{ id: 'prop1', name: 'Property1', setName: 'Set1', type: 'string' }];
    quantityTakeoffService.getItemTypes.mockReturnValue(itemTypes);
    (stateService.model3DProperties$ as BehaviorSubject<PropertyInfo[]>).next(properties);

    service.initialize();

    expect(service.allItemTypes.getValue()).toEqual(itemTypes);
    expect(service.allModelProperties.getValue()).toEqual([
      ...properties,
      ...getPropertiesForAdditionalPSet(AdditionalPsets.ReferenceObject),
      ...getPropertiesForAdditionalPSet(AdditionalPsets.PresentationLayers),
      ...getPropertiesForAdditionalPSet(AdditionalPsets.Product)
    ].sort((a, b) => a.id.localeCompare(b.id)));
  });

  it('should set selected template and update related properties', () => {
    // Arrange
    const template: Template = {
      id: 'template1',
      name: 'Template1',
      itemTypes: ['1'],
      modelProperties: ['prop1'],
      quantityMappings: [],
      groupProperties: []
    };
    const itemTypes: ItemType[] = [{ id: '1', name: 'Type1' }];
    const properties: PropertyInfo[] = [{ id: 'prop1', name: 'Property1', setName: 'Set1', type: 'string' }];
    service.allItemTypes.next(itemTypes);
    service.allModelProperties.next(properties);

    // Act
    service.setSelectedTemplate(template);

    // Assert
    expect(service.selectedTemplate.getValue()).toEqual(template);
    expect(service.selectedItemTypes.getValue()).toEqual(itemTypes);
    expect(service.selectedModelProperties.getValue()).toEqual(properties);
    expect(service.mappedQuantities.getValue()).toEqual(template.quantityMappings);
    expect(service.selectedToiBuilderProperties.getValue()).toEqual(template.groupProperties);
  });

  it('should set selected item types', () => {
    // Arrange
    const itemTypes: ItemType[] = [{ id: '1', name: 'Type1' }];

    // Act
    service.setSelectedItemTypes(itemTypes);

    // Assert
    expect(service.selectedItemTypes.getValue()).toEqual(itemTypes);
  });

  it('should set selected properties', () => {
    // Arrange
    const properties: PropertyInfo[] = [{ id: 'prop1', name: 'Property1', setName: 'Set1', type: 'string' }];

    // Act
    service.setSelectedProperties(properties);

    // Assert
    expect(service.selectedModelProperties.getValue()).toEqual(properties);
  });

  it('should set mapped quantities', () => {
    // Arrange
    const mappedQuantities: QuantityMappingDetail[] = [{ quantityName: MappingQuantities.netVolume, mappingFields: ['field1'] }];

    // Act
    service.setMappedQuantities(mappedQuantities);

    // Assert
    expect(service.mappedQuantities.getValue()).toEqual(mappedQuantities);
  });

  it('should set selected ToiBuilder properties', () => {
    // Arrange
    const selectedToiBuilderProperties: string[] = ['prop1'];

    // Act
    service.setSelectedToiBuilderProperties(selectedToiBuilderProperties);

    // Assert
    expect(service.selectedToiBuilderProperties.getValue()).toEqual(selectedToiBuilderProperties);
  });

  it('should reset state', () => {
    // Arrange
    service.setSelectedTemplate({
      id: 'template1',
      name: 'Template1',
      itemTypes: ['1'],
      modelProperties: ['prop1'],
      quantityMappings: [],
      groupProperties: []
    });
    service.setSelectedItemTypes([{ id: '1', name: 'Type1' }]);
    service.setSelectedProperties([{ id: 'prop1', name: 'Property1', setName: 'Set1', type: 'string' }]);
    service.setMappedQuantities([{ quantityName: MappingQuantities.netVolume, mappingFields: ['field1'] }]);
    service.setSelectedToiBuilderProperties(['prop1']);

    // Act
    service.resetState();

    // Assert
    expect(service.selectedTemplate.getValue()).toBeUndefined();
    expect(service.selectedItemTypes.getValue()).toEqual([]);
    expect(service.selectedModelProperties.getValue()).toEqual([]);
    expect(service.mappedQuantities.getValue()).toEqual([]);
    expect(service.selectedToiBuilderProperties.getValue()).toEqual([]);
  });

  it('should complete unsubscribe$ on destroy', () => {
    // Arrange
    jest.spyOn(service.unsubscribe$, 'next');
    jest.spyOn(service.unsubscribe$, 'complete');

    // Act
    service.ngOnDestroy();

    // Assert
    expect(service.unsubscribe$.next).toHaveBeenCalled();
    expect(service.unsubscribe$.complete).toHaveBeenCalled();
  });

  

  describe('getQuantityFields', () => {
    it('should return an array of QuantityField objects', () => {
      // Arrange
      jest.mock('@hcworkspace/livecount/models/data-access', () => ({
        MappingQuantities: {
          length: 'Length',
          width: 'Width'
        }
      }));
      const expectedFields: QuantityField[] = [
        { id: 'length', name: 'Length' },
        { id: 'width', name: 'Width' }
      ];
  
      // Act
      const result = getQuantityFields();
  
      // Assert
      expect(result).toEqual(expectedFields);
    });
  });
});