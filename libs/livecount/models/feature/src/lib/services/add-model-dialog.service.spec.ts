import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { AddModelDialogService, getQuantityFields } from './add-model-dialog.service';
import {
  AdditionalPsets,
  PropertyInfo,
  PropertyType,
  SelectedQuantityFieldMapping,
  Template,
} from '@hcworkspace/livecount/models/model';
import { getPropertiesForAdditionalPSet } from '@hcworkspace/livecount/models/data-access';
import { MappingQuantities } from '../assets/default-data/mapping-quantities';

describe('AddModelDialogService', () => {
  let service: AddModelDialogService;
  let stateService: jest.Mocked<StateService>;

  beforeEach(() => {
    const stateServiceMock = {
      model3DProperties$: new BehaviorSubject<PropertyInfo[]>([]),
    } as unknown as jest.Mocked<StateService>;

    TestBed.configureTestingModule({
      providers: [AddModelDialogService, { provide: StateService, useValue: stateServiceMock }],
    });

    service = TestBed.inject(AddModelDialogService);
    stateService = TestBed.inject(StateService) as jest.Mocked<StateService>;

    (service as any).allModelProperties$ = (service as any).allModelProperties.asObservable();
    (service as any).selectedTemplate$ = (service as any).selectedTemplate.asObservable();
    (service as any).selectedItemTypes$ = (service as any).selectedItemTypes.asObservable();
    (service as any).selectedModelProperties$ = (service as any).selectedModelProperties.asObservable();
    (service as any).selectedQuantityFieldMappings$ = (service as any).selectedQuantityFieldMappings.asObservable();
    (service as any).selectedToiBuilderProperties$ = (service as any).selectedToiBuilderProperties.asObservable();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize and set allModelProperties', () => {
    const properties: PropertyInfo[] = [
      { id: 'Length,Other', name: 'Length', setName: 'Other', type: PropertyType.IntValue },
      { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
    ];
    const additionalProperties = [
      ...getPropertiesForAdditionalPSet(AdditionalPsets.ReferenceObject),
      ...getPropertiesForAdditionalPSet(AdditionalPsets.PresentationLayers),
      ...getPropertiesForAdditionalPSet(AdditionalPsets.Product),
    ];
    const expectedProperties = [...properties, ...additionalProperties].sort((a, b) => a.id.localeCompare(b.id));

    (stateService.model3DProperties$ as BehaviorSubject<PropertyInfo[]>).next(properties);

    expect((service as any).allModelProperties.getValue()).toEqual(expectedProperties);
  });

  it('should set selected template and update related properties and reconcile the grouping and mappings', () => {
    // Arrange
    let templateEditedSpy = jest.spyOn(service['templateEdited'], 'next');
    const template: Template = {
      id: '1',
      name: 'Template1',
      itemTypes: ['objectType'],
      modelProperties: ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'],
      quantityMappings: [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ],
      groupProperties: ['Assembly Code,Identity Data', 'Length,Other'],
    };

    const allModelProperties = [
      {
        id: 'Assembly Code,Identity Data',
        name: 'Assembly Code',
        setName: 'Identity Data',
        type: PropertyType.StringValue,
      },
      {
        id: 'Assembly Description,Identity Data',
        name: 'Assembly Description',
        setName: 'Identity Data',
        type: PropertyType.StringValue,
      },
      { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
    ];

    const expectedItemTypes = [{ id: 'objectType', name: 'objectType' }];
    const expectedSelectedModelProperties: PropertyInfo[] = [
      {
        id: 'Assembly Code,Identity Data',
        name: 'Assembly Code',
        setName: 'Identity Data',
        type: PropertyType.StringValue,
      },
      { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
    ];
    (service as any).allModelProperties.next(allModelProperties);

    // Act
    service.setSelectedTemplate(template);

    // Assert
    expect(templateEditedSpy).toHaveBeenCalledWith(false);
    expect((service as any).selectedItemTypes.getValue()).toEqual(expectedItemTypes);
    expect((service as any).selectedModelProperties.getValue()).toEqual(expectedSelectedModelProperties);
    expect((service as any).selectedQuantityFieldMappings.getValue()).toEqual([
      {
        id: 'length',
        name: MappingQuantities.length,
        mappingFields: [],
      },
      {
        id: 'width',
        name: MappingQuantities.width,
        mappingFields: ['Width,Other'],
      },
    ]);
    expect((service as any).selectedToiBuilderProperties.getValue()).toEqual(['Assembly Code,Identity Data']);
  });

  it('should set Selected Item Types', () => {
    const itemTypes = [{ id: 'slab', name: 'slab' }];
    service.setSelectedItemTypes(itemTypes);
    expect((service as any).selectedItemTypes.getValue()).toEqual(itemTypes);
  });

  it('should set Selected Model Properties and reconcile', () => {
    // Arrange
    const selectedModelProperties: PropertyInfo[] = [
      {
        id: 'Assembly Code,Identity Data',
        name: 'Assembly Code',
        setName: 'Identity Data',
        type: PropertyType.StringValue,
      },
    ];

    const reconcileSelectedQuantityFieldMappingsSpy = jest.spyOn(service, 'reconcileSelectedQuantityFieldMappings');
    const reconcileSelectedToiBuilderPropertiesSpy = jest.spyOn(service, 'reconcileSelectedToiBuilderProperties');

    // Act
    service.setSelectedProperties(selectedModelProperties);

    // Assert
    expect((service as any).selectedModelProperties.getValue()).toEqual(selectedModelProperties);
    expect(reconcileSelectedQuantityFieldMappingsSpy).toHaveBeenCalledWith(selectedModelProperties);
    expect(reconcileSelectedToiBuilderPropertiesSpy).toHaveBeenCalledWith(selectedModelProperties);
  });

  it('should set Selected Model Properties', () => {
    const selectedModelProperties: PropertyInfo[] = [
      {
        id: 'Assembly Code,Identity Data',
        name: 'Assembly Code',
        setName: 'Identity Data',
        type: PropertyType.StringValue,
      },
    ];
    service.setSelectedProperties(selectedModelProperties);
    expect((service as any).selectedModelProperties.getValue()).toEqual(selectedModelProperties);
  });

  it('should set Selected Quantity Field Mappings', () => {
    const selectedQuantityFieldMappings: SelectedQuantityFieldMapping[] = [
      { id: 'length', name: 'length' as MappingQuantities, mappingFields: ['Length,Other'] },
    ];
    service.setSelectedQuantityFieldMappings(selectedQuantityFieldMappings);
    expect((service as any).selectedQuantityFieldMappings.getValue()).toEqual(selectedQuantityFieldMappings);
  });

  it('should set selected ToiBuilder properties', () => {
    // Arrange
    const selectedToiBuilderProperties: string[] = ['Assembly Code,Identity Data'];

    // Act
    service.setSelectedToiBuilderProperties(selectedToiBuilderProperties);

    // Assert
    expect((service as any).selectedToiBuilderProperties.getValue()).toEqual(selectedToiBuilderProperties);
  });

  it('should reconcile selected quantity field mappings', () => {
    // Arrange
    const selectedModelProperties: PropertyInfo[] = [
      { id: 'Length,Other', name: 'length', setName: 'Other', type: PropertyType.IntValue },
    ];
    const selectedQuantityFieldMappings: SelectedQuantityFieldMapping[] = [
      { id: 'length', name: 'length' as MappingQuantities, mappingFields: ['Length,Other', 'Width,Other'] },
    ];

    // Act
    service.setSelectedQuantityFieldMappings(selectedQuantityFieldMappings);
    service.reconcileSelectedQuantityFieldMappings(selectedModelProperties);

    // Assert
    expect((service as any).selectedQuantityFieldMappings.getValue()).toEqual([
      { id: 'length', name: 'length' as MappingQuantities, mappingFields: ['Length,Other'] },
    ]);
  });

  it('should reconcile selected ToiBuilder properties', () => {
    // Arrange
    const selectedModelProperties: PropertyInfo[] = [
      { id: 'Length,Other', name: 'Length', setName: 'Other', type: PropertyType.IntValue },
    ];
    const selectedToiBuilderProperties: string[] = ['Length,Other', 'Width,Other'];

    // Act
    service.setSelectedToiBuilderProperties(selectedToiBuilderProperties);
    service.reconcileSelectedToiBuilderProperties(selectedModelProperties);

    // Assert
    expect((service as any).selectedToiBuilderProperties.getValue()).toEqual(['Length,Other']);
  });

  it('should complete unsubscribe$ on destroy', () => {
    const completeSpy = jest.spyOn(service.unsubscribe$, 'complete');
    service.ngOnDestroy();
    expect(completeSpy).toHaveBeenCalled();
  });

  describe('getQuantityFields', () => {
    it('should return an array of QuantityField objects', () => {
      const expectedQuantityFields: SelectedQuantityFieldMapping[] = [
        { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] },
        { id: 'width', name: 'Width' as MappingQuantities, mappingFields: [] },
        { id: 'height', name: 'Height' as MappingQuantities, mappingFields: [] },
        { id: 'netVolume', name: 'Net Volume' as MappingQuantities, mappingFields: [] },
        { id: 'grossVolume', name: 'Gross Volume' as MappingQuantities, mappingFields: [] },
        { id: 'bottomSurfaceArea', name: 'Bottom Surface Area' as MappingQuantities, mappingFields: [] },
        { id: 'topSurfaceArea', name: 'Top Surface Area' as MappingQuantities, mappingFields: [] },
        { id: 'endsSurfaceArea', name: 'Ends Surface Area' as MappingQuantities, mappingFields: [] },
        {
          id: 'referenceSideOpeningSurfaceArea',
          name: 'Reference Side Surface Area' as MappingQuantities,
          mappingFields: [],
        },
        {
          id: 'oppositeReferenceSideOpeningSurfaceArea',
          name: 'Opposite Reference Side Surface Area' as MappingQuantities,
          mappingFields: [],
        },
        { id: 'perimeter', name: 'Perimeter' as MappingQuantities, mappingFields: [] },
        { id: 'edgePerimeter', name: 'Edge Perimeter' as MappingQuantities, mappingFields: [] },
        { id: 'edgeSurfaceArea', name: 'Edge Surface Area' as MappingQuantities, mappingFields: [] },
        { id: 'holeCount', name: 'Hole Count' as MappingQuantities, mappingFields: [] },
        { id: 'holePerimeter', name: 'Hole Perimeter' as MappingQuantities, mappingFields: [] },
        { id: 'holeSurfaceArea', name: 'Hole Surface Area' as MappingQuantities, mappingFields: [] },
        {
          id: 'referenceSideSurfaceArea',
          name: 'Reference Side Opening Surface Area' as MappingQuantities,
          mappingFields: [],
        },
        {
          id: 'oppositeReferenceSideSurfaceArea',
          name: 'Opposite Reference Opening Side Surface Area' as MappingQuantities,
          mappingFields: [],
        },
        { id: 'verticalSurfaceArea', name: 'Vertical Surface Area' as MappingQuantities, mappingFields: [] },
        { id: 'elementSurfaceArea', name: 'Element Surface Area' as MappingQuantities, mappingFields: [] },
        { id: 'floorSurfaceArea', name: 'Floor Surface Area' as MappingQuantities, mappingFields: [] },
        { id: 'treadSurfaceArea', name: 'Tread Surface Area' as MappingQuantities, mappingFields: [] },
        { id: 'sideSurfaceArea', name: 'Side Surface Area' as MappingQuantities, mappingFields: [] },
      ];

      // Act
      const actualQuantities = getQuantityFields();

      // Assert
      expect(actualQuantities).toEqual(expectedQuantityFields);
    });
  });

  describe('isInitialStateChanged$', () => {
    it('should return false initially', async () => {
      const value = await firstValueFrom(service.isInitialStateChanged$);

      expect(value).toBeFalse();
    });

    it('should return true when itemTypes have changed', async () => {
      service[`selectedItemTypes`].next([]);

      const value = await firstValueFrom(service.isInitialStateChanged$);

      expect(value).toBeTrue();
    });

    it('should return true when there are properties selected', async () => {
      service[`selectedModelProperties`].next([
        { id: 'id1', name: 'name', setName: 'setName', type: PropertyType.StringValue } as PropertyInfo,
      ]);

      const value = await firstValueFrom(service.isInitialStateChanged$);

      expect(value).toBeTrue();
    });

    it('should return true when there are quantity mappings selected', async () => {
      service[`selectedQuantityFieldMappings`].next([
        { id: 'bottomSurfaceArea', mappingFields: [], name: MappingQuantities.bottomSurfaceArea },
      ]);

      const value = await firstValueFrom(service.isInitialStateChanged$);

      expect(value).toBeTrue();
    });

    it('should return true when there are toi builder properties selected', async () => {
      service[`selectedToiBuilderProperties`].next(['Length']);

      const value = await firstValueFrom(service.isInitialStateChanged$);

      expect(value).toBeTrue();
    });
  });

  describe('templateEdited$', () => {
    let templateEditedSpy: jest.SpyInstance;
    const template: Template = {
      id: '1',
      name: 'Template1',
      itemTypes: ['objectType'],
      modelProperties: ['Assembly Code,Identity Data', 'Length,Other', 'Width,Other'],
      quantityMappings: [
        { quantityName: 'length', mappingFields: ['Length,Other'] },
        { quantityName: 'width', mappingFields: ['Width,Other'] },
      ],
      groupProperties: ['Assembly Code,Identity Data', 'Length,Other'],
    };

    beforeEach(() => {
      templateEditedSpy = jest.spyOn(service['templateEdited'], 'next');
    });

    afterEach(() => {
      templateEditedSpy.mockClear();
    });

    describe('when template is selected', () => {
      beforeEach(() => {
        service.setSelectedTemplate(template);
      });

      it('should emit templateEdited as true when item types are edited', () => {
        service.setSelectedItemTypes([]);
        expect(templateEditedSpy).toHaveBeenCalledWith(true);
      });

      it('should emit templateEdited as true when properties are edited', () => {
        service.setSelectedProperties([]);
        expect(templateEditedSpy).toHaveBeenCalledWith(true);
      });

      it('should emit templateEdited as true when quantity field mappings are edited', () => {
        service.setSelectedQuantityFieldMappings([]);
        expect(templateEditedSpy).toHaveBeenCalledWith(true);
      });

      it('should emit templateEdited as true when toi builder is edited', () => {
        service.setSelectedToiBuilderProperties([]);
        expect(templateEditedSpy).toHaveBeenCalledWith(true);
      });
    });

    describe('when template is not selected', () => {
      beforeEach(() => {
        service.setSelectedTemplate(null);
      });

      it('should not emit templateEdited if item types are edited', () => {
        service.setSelectedItemTypes([]);
        expect(templateEditedSpy).not.toHaveBeenCalled();
      });

      it('should not emit templateEdited if properties are edited', () => {
        service.setSelectedProperties([]);
        expect(templateEditedSpy).not.toHaveBeenCalled();
      });

      it('should not emit templateEdited if quantity field mappings are edited', () => {
        service.setSelectedQuantityFieldMappings([]);
        expect(templateEditedSpy).not.toHaveBeenCalled();
      });

      it('should not emit templateEdited if toi builder is edited', () => {
        service.setSelectedToiBuilderProperties([]);
        expect(templateEditedSpy).not.toHaveBeenCalled();
      });
    });

    describe('getCurrentSelectedData', () => {
      it('should return current selected data', () => {
        // Arrange
        const selectedItemTypes = [{ id: 'wall', name: 'Wall' }];
        const selectedModelProperties = [
          {
            id: 'Assembly Code,Identity Data',
            name: 'Assembly Code',
            setName: 'Identity Data',
            type: PropertyType.StringValue,
          },
          {
            id: 'NetSurfaceArea,Trimble Connect Quantity Data',
            name: 'NetSurfaceArea',
            setName: 'Trimble Connect Quantity Data',
            type: PropertyType.IntValue,
          },
          {
            id: 'NetVolume,Trimble Connect Quantity Data',
            name: 'NetVolume',
            setName: 'Trimble Connect Quantity Data',
            type: PropertyType.IntValue,
          },
        ];
        const quantityFieldMappings = [
          {
            id: 'netVolume' as keyof typeof MappingQuantities,
            name: 'NetVolume' as MappingQuantities,
            mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
          },
          {
            id: 'bottomSurfaceArea' as keyof typeof MappingQuantities,
            name: 'BottomSurfaceArea' as MappingQuantities,
            mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'],
          },
        ];
        const toiBuilderProperties = ['Assembly Code,Identity Data'];

        // Act
        service.setSelectedItemTypes(selectedItemTypes);
        service.setSelectedProperties(selectedModelProperties);
        service.setSelectedQuantityFieldMappings(quantityFieldMappings);
        service.setSelectedToiBuilderProperties(toiBuilderProperties);

        const result = service.getCurrentSelectedData();

        // Assert
        expect(result).toEqual({
          selectedItemTypes: ['wall'],
          selectedProperties: [
            'Assembly Code,Identity Data',
            'NetSurfaceArea,Trimble Connect Quantity Data',
            'NetVolume,Trimble Connect Quantity Data',
          ],
          mappedQuantities: [
            { quantityName: 'netVolume', mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'] },
            { quantityName: 'bottomSurfaceArea', mappingFields: ['NetSurfaceArea,Trimble Connect Quantity Data'] },
          ],
          selectedToiBuilderProperties: ['Assembly Code,Identity Data'],
        });
      });
    });
  });

  describe('resetToInitialState', () => {
    let templateEditedSpy: jest.SpyInstance;

    beforeEach(() => {
      templateEditedSpy = jest.spyOn(service['templateEdited'], 'next');
    });

    it('should reset to initial state based on the selected template', fakeAsync(() => {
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
        groupProperties: ['Assembly Code,Identity Data', 'Length,Other'],
      };

      const allModelProperties = [
        {
          id: 'Assembly Code,Identity Data',
          name: 'Assembly Code',
          setName: 'Identity Data',
          type: PropertyType.StringValue,
        },
        {
          id: 'Assembly Description,Identity Data',
          name: 'Assembly Description',
          setName: 'Identity Data',
          type: PropertyType.StringValue,
        },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
      ];

      const expectedItemTypes = [{ id: 'objectType', name: 'objectType' }];
      const expectedSelectedModelProperties: PropertyInfo[] = [
        {
          id: 'Assembly Code,Identity Data',
          name: 'Assembly Code',
          setName: 'Identity Data',
          type: PropertyType.StringValue,
        },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: PropertyType.IntValue },
      ];
      (service as any).allModelProperties.next(allModelProperties);
      service.setSelectedTemplate(template);
      tick();

      // Act
      service.setSelectedItemTypes([
        { id: 'objectType', name: 'objectType' },
        { id: 'slab', name: 'slab' },
      ]);
      service.discardChangesToTemplate();

      // Assert
      expect(templateEditedSpy).toHaveBeenCalledWith(false);
      expect((service as any).selectedItemTypes.getValue()).toEqual(expectedItemTypes);
      expect((service as any).selectedModelProperties.getValue()).toEqual(expectedSelectedModelProperties);
      expect((service as any).selectedQuantityFieldMappings.getValue()).toEqual([
        {
          id: 'length',
          name: MappingQuantities.length,
          mappingFields: [],
        },
        {
          id: 'width',
          name: MappingQuantities.width,
          mappingFields: ['Width,Other'],
        },
      ]);
      expect((service as any).selectedToiBuilderProperties.getValue()).toEqual(['Assembly Code,Identity Data']);
    }));
  });
});
