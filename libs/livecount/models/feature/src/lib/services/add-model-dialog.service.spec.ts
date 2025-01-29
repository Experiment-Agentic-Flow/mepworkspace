import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { StateService } from '../application-services/state.service';
import { AddModelDialogService, getQuantityFields } from './add-model-dialog.service';
import { AdditionalPsets, PropertyInfo, QuantityField, QuantityMappingDetail, Template } from '@hcworkspace/livecount/models/model';
import { getPropertiesForAdditionalPSet } from '@hcworkspace/livecount/models/data-access';
import { MappingQuantities } from '../assets/default-data/mapping-quantities';

describe('AddModelDialogService', () => {
  let service: AddModelDialogService;
  let quantityTakeoffService: jest.Mocked<QuantityTakeoffService>;
  let stateService: jest.Mocked<StateService>;

  beforeEach(() => {
    const quantityTakeoffServiceMock = {
      getItemTypes: jest.fn()
    };

    const stateServiceMock = {
      model3DProperties$: new BehaviorSubject<PropertyInfo[]>([]),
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

    service.allItemTypes$ = service.allItemTypes.asObservable();
    service.allModelProperties$ = service.allModelProperties.asObservable();
    service.selectedTemplate$ = service.selectedTemplate.asObservable();
    service.selectedItemTypes$ = service.selectedItemTypes.asObservable();
    service.selectedModelProperties$ = service.selectedModelProperties.asObservable();
    service.mappedQuantities$ = service.mappedQuantities.asObservable();
    service.selectedToiBuilderProperties$ = service.selectedToiBuilderProperties.asObservable();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize item types on creation', () => {
    const itemTypes = [
      { id: 'other', name: 'Other' },
      { id: 'beam', name: 'Beam' },
    ];
    quantityTakeoffService.getItemTypes.mockReturnValue(itemTypes);

    service.initialize();

    expect(service.allItemTypes.getValue()).toEqual(itemTypes);
  });

  it('should update allModelProperties when model3DProperties$ emits', () => {
    const properties: PropertyInfo[] =[
      { id: 'Length,Other', name: 'Length', setName: 'Other', type: 'number' },
      { id: 'Width,Other', name: 'Width', setName: 'Other', type: 'number' },
    ];
    const additionalProperties = [
      ...getPropertiesForAdditionalPSet(AdditionalPsets.ReferenceObject),
      ...getPropertiesForAdditionalPSet(AdditionalPsets.PresentationLayers),
      ...getPropertiesForAdditionalPSet(AdditionalPsets.Product)
    ];
    const allProperties = [...properties, ...additionalProperties].sort((a, b) => a.id.localeCompare(b.id));

    (stateService.model3DProperties$ as BehaviorSubject<PropertyInfo[]>).next(properties);

    expect(service.allModelProperties.getValue()).toEqual(allProperties);
  });

  it('should update selected properties when selectedTemplate$ emits', () => {
    // Arrange
    const template: Template = {
      id: '1',
      name: 'Template1',
      itemTypes: ['objectType'],
      modelProperties: ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'],
      quantityMappings: [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ],
      groupProperties: ['Assembly Code,Identity Data'],
    };

    const allItemTypes = [
      { id: 'objectType', name: 'Object' },
      { id: 'slab', name: 'Slab' },
      { id: 'stair', name: 'Stair' },
      { id: 'surface', name: 'Surface' },
    ]

    const allModelProperties = [
      { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: 'string' },
      { id: 'Assembly Description,Identity Data', name: 'Assembly Description', setName: 'Identity Data', type: 'string' },
      { id: 'Length,Other', name: 'Length', setName: 'Other', type: 'number' },
      { id: 'Width,Other', name: 'Width', setName: 'Other', type: 'number' },
    ];

    const expectedItemTypes = [
      { id: 'objectType', name: 'Object' },
    ];
    const expectedSelectedModelProperties: PropertyInfo[] = [
      { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: 'string' },
      { id: 'Length,Other', name: 'Length', setName: 'Other', type: 'number' },
      { id: 'Width,Other', name: 'Width', setName: 'Other', type: 'number' },
    ]
    service.allItemTypes.next(allItemTypes);
    service.allModelProperties.next(allModelProperties);

    // Act
    service.setSelectedTemplate(template);

    // Assert
    expect(service.selectedItemTypes.getValue()).toEqual(expectedItemTypes);
    expect(service.selectedModelProperties.getValue()).toEqual(expectedSelectedModelProperties);
    expect(service.mappedQuantities.getValue()).toEqual(template.quantityMappings);
    expect(service.selectedToiBuilderProperties.getValue()).toEqual(template.groupProperties);
  });

  it('should set selected item types', () => {
    const itemTypes = [
      { id: 'slab', name: 'Slab' },
    ];
    service.setSelectedItemTypes(itemTypes);
    expect(service.selectedItemTypes.getValue()).toEqual(itemTypes);
  });

  it('should set selected properties', () => {
    const selectedModelProperties: PropertyInfo[] = [
      { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: 'string' },
    ];
    service.setSelectedProperties(selectedModelProperties);
    expect(service.selectedModelProperties.getValue()).toEqual(selectedModelProperties);
  });

  it('should set mapped quantities', () => {
    const mappedQuantities: QuantityMappingDetail[] = [
      { quantityName: 'length', mappingFields: ['Length, Other'] }
    ];
    service.setMappedQuantities(mappedQuantities);
    expect(service.mappedQuantities.getValue()).toEqual(mappedQuantities);
  });

  it('should set selected ToiBuilder properties', () => {
    const selectedToiBuilderProperties: string[] = ['Assembly Code,Identity Data'];
    service.setSelectedToiBuilderProperties(selectedToiBuilderProperties);
    expect(service.selectedToiBuilderProperties.getValue()).toEqual(selectedToiBuilderProperties);
  });

  it('should reset state', () => {
    service.resetState();

    expect(service.selectedTemplate.getValue()).toBeUndefined();
    expect(service.selectedItemTypes.getValue()).toEqual([]);
    expect(service.selectedModelProperties.getValue()).toEqual([]);
    expect(service.mappedQuantities.getValue()).toEqual([]);
    expect(service.selectedToiBuilderProperties.getValue()).toEqual([]);
  });

  it('should complete unsubscribe$ on destroy', () => {
    const completeSpy = jest.spyOn(service.unsubscribe$, 'complete');
    service.ngOnDestroy();
    expect(completeSpy).toHaveBeenCalled();
  });

  describe('getQuantityFields', () => {
    it('should return an array of QuantityField objects', () => {
      const expectedQuantityFields: QuantityField[] = [
        { id: 'length', name: 'Length' },
        { id: 'width', name: 'Width' },
        { id: 'height', name: 'Height' },
        { id: 'netVolume', name: 'Net Volume' },
        { id: 'grossVolume', name: 'Gross Volume' },
        { id: 'bottomSurfaceArea', name: 'Bottom Surface Area' },
        { id: 'topSurfaceArea', name: 'Top Surface Area' },
        { id: 'endsSurfaceArea', name: 'Ends Surface Area' },
        { id: 'referenceSideOpeningSurfaceArea', name: 'Reference Side Surface Area' },
        { id: 'oppositeReferenceSideOpeningSurfaceArea', name: 'Opposite Reference Side Surface Area' },
        { id: 'perimeter', name: 'Perimeter' },
        { id: 'edgePerimeter', name: 'Edge Perimeter' },
        { id: 'edgeSurfaceArea', name: 'Edge Surface Area' },
        { id: 'holeCount', name: 'Hole Count' },
        { id: 'holePerimeter', name: 'Hole Perimeter' },
        { id: 'holeSurfaceArea', name: 'Hole Surface Area' },
        { id: 'referenceSideSurfaceArea', name: 'Reference Side Opening Surface Area' },
        { id: 'oppositeReferenceSideSurfaceArea', name: 'Opposite Reference Opening Side Surface Area' },
        { id: 'verticalSurfaceArea', name: 'Vertical Surface Area' },
        { id: 'elementSurfaceArea', name: 'Element Surface Area' },
        { id: 'floorSurfaceArea', name: 'Floor Surface Area' },
        { id: 'treadSurfaceArea', name: 'Tread Surface Area' },
        { id: 'sideSurfaceArea', name: 'Side Surface Area' },
      ];

      // Act
      const actualQuantities = getQuantityFields();

      // Assert
      expect(actualQuantities).toEqual(expectedQuantityFields);
    });
  });
});
