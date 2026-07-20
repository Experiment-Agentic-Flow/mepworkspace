import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefineTakeoffItemsComponent } from './define-takeoff-items.component';
import { of } from 'rxjs';
import { AdditionalPsets, Model3D, ProductPsetProperties } from '@hcworkspace/livecount/models/model';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('DefineTakeoffItemsComponent', () => {
  let component: DefineTakeoffItemsComponent;
  let fixture: ComponentFixture<DefineTakeoffItemsComponent>;
  let mockModelsApi: Partial<jest.Mocked<ModelsApi>>;

  // Mock active properties for testing
  const mockActiveProperties = [
    {
      id: 'Product Name,Product',
      propertyName: ProductPsetProperties.ProductName,
      pSetName: AdditionalPsets.Product,
      propertyType: PropertyType.MassMeasure,
    },
    {
      id: 'Product Description,Product',
      propertyName: ProductPsetProperties.ProductDescription,
      pSetName: AdditionalPsets.Product,
      propertyType: PropertyType.VolumeMeasure,
    },
  ];

  beforeEach(async () => {
    mockModelsApi = {
      models$: of([
        {
          id: '12345',
          estimateId: '',
          status: '',
          groupingDefinition: ['A', 'B'],
          selectedItemTypes: [],
          activeProperties: [...mockActiveProperties],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: '',
            name: 'Model1',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
        } as Model3D,
        {
          id: '67890',
          estimateId: '',
          status: '',
          groupingDefinition: ['A'],
          selectedItemTypes: [],
          activeProperties: [...mockActiveProperties],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: '',
            name: 'Model2',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
        } as Model3D,
      ]),
      updateModels: jest.fn(),
    } as Partial<jest.Mocked<ModelsApi>>;

    await TestBed.configureTestingModule({
      declarations: [DefineTakeoffItemsComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: ModelsApi, useValue: mockModelsApi }, provideZoneChangeDetection()],
      schemas: [NO_ERRORS_SCHEMA], // Added to handle unknown properties like 'translocoRead'
    }).compileComponents();

    fixture = TestBed.createComponent(DefineTakeoffItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize modelPropertyStructureMap with models and their active properties', (done) => {
      // Act
      component.ngOnInit();

      // Assert
      mockModelsApi.models$.subscribe((models) => {
        const modelMap = component.modelPropertyStructureMap;

        // Check map size
        expect(modelMap.size).toBe(2);

        // Check Model 1
        const model1 = modelMap.get('12345');
        expect(model1).toBeDefined();
        expect(model1.id).toBe('12345');
        expect(model1.name).toBe('Model1');
        expect(model1.groupingPropertyIds).toEqual(['A', 'B']);
        expect(model1.initialGroupingPropertyIds).toEqual(['A', 'B']);
        expect(model1.activeProperties).toBeDefined();
        expect(model1.activeProperties).toHaveLength(2);
        expect(model1.activeProperties[0].id).toBe('Product Name,Product_12345');

        // Check Model 2
        const model2 = modelMap.get('67890');
        expect(model2).toBeDefined();
        expect(model2.id).toBe('67890');
        expect(model2.name).toBe('Model2');
        expect(model2.groupingPropertyIds).toEqual(['A']);
        expect(model2.initialGroupingPropertyIds).toEqual(['A']);
        expect(model2.activeProperties).toBeDefined();
        expect(model2.activeProperties).toHaveLength(2);
        expect(model2.activeProperties[0].id).toBe('Product Name,Product_67890');

        done();
      });
    });

    it('should handle undefined groupingDefinition by defaulting to empty array', (done) => {
      // Setup - Create a model with undefined groupingDefinition to test default behavior
      (mockModelsApi.models$ as any) = of([
        {
          id: 'test123',
          estimateId: '',
          status: '',
          groupingDefinition: undefined,
          selectedItemTypes: [],
          activeProperties: [...mockActiveProperties],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: '',
            name: 'ModelWithoutDefinition',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
          },
          versions: [],
        } as Model3D,
      ]);

      // Act
      component.ngOnInit();

      // Assert
      mockModelsApi.models$.subscribe(() => {
        const model = component.modelPropertyStructureMap.get('test123');
        expect(model).toBeDefined();
        expect(model?.groupingPropertyIds).toEqual([]);
        expect(model?.initialGroupingPropertyIds).toEqual([]);
        done();
      });
    });
  });

  describe('DefineTakeoffItemsButtonTemplate behavior based on disabled state', () => {
    it('should prevent openDefineTakeoffItemsModal from being called when button is disabled', () => {
      // Arrange
      component.disabled = true;
      fixture.detectChanges();
      jest.spyOn(component, 'openDefineTakeoffItemsModal');

      // Act
      const button = fixture.debugElement.query(By.css('#defineTakeoffItemsButtonTemplate'));
      button.nativeElement.click();
      fixture.detectChanges();

      // Assert
      expect(button.nativeElement.disabled).toBeTrue();
      expect(component.openDefineTakeoffItemsModal).not.toHaveBeenCalled();
    });

    it('should allow openDefineTakeoffItemsModal to be called when button is enabled', () => {
      // Arrange
      component.disabled = false;
      fixture.detectChanges();
      jest.spyOn(component, 'openDefineTakeoffItemsModal');

      // Act
      const button = fixture.debugElement.query(By.css('#defineTakeoffItemsButtonTemplate'));
      button.nativeElement.click();
      fixture.detectChanges();

      // Assert
      expect(button.nativeElement.disabled).toBeFalse();
      expect(component.openDefineTakeoffItemsModal).toHaveBeenCalled();
    });
  });

  describe('openDefineTakeoffItemsModal', () => {
    it('should display the modal when triggered', () => {
      // Act
      component.openDefineTakeoffItemsModal();

      // Assert
      expect(component.showDefineTakeoffItemsModal).toBe(true);
    });
  });
  it('should close the define takeoff items modal', () => {
    // Act
    component.closeDefineTakeoffItemsModal();

    // Assert
    expect(component.showDefineTakeoffItemsModal).toBe(false);
  });

  it('should clean up subscriptions on ngOnDestroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  describe('onTagRemoval', () => {
    beforeEach(() => {
      component.modelPropertyStructureMap.set('model1', {
        id: 'model1',
        name: 'Model 1',
        groupingPropertyIds: ['prop1', 'prop2', 'prop3'],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop1', 'prop2', 'prop3'],
      });
    });

    it('should remove property from the specified model', () => {
      // Act
      component.onTagRemoval('model1', 'prop2');

      // Assert
      const updatedModel = component.modelPropertyStructureMap.get('model1');
      expect(updatedModel?.groupingPropertyIds).toEqual(['prop1', 'prop3']);
    });

    it('should handle non-existent model gracefully', () => {
      // Act - this should not throw an error
      component.onTagRemoval('nonexistentModel', 'prop1');

      // Assert - original data should remain unchanged
      const existingModel = component.modelPropertyStructureMap.get('model1');
      expect(existingModel?.groupingPropertyIds).toEqual(['prop1', 'prop2', 'prop3']);
    });

    it('should handle non-existent property ID gracefully', () => {
      // Act
      component.onTagRemoval('model1', 'nonexistentProp');

      // Assert - all properties should remain
      const updatedModel = component.modelPropertyStructureMap.get('model1');
      expect(updatedModel?.groupingPropertyIds).toEqual(['prop1', 'prop2', 'prop3']);
    });

    it('should correctly handle string comparison for property IDs', () => {
      // Setup - add a model with numeric-like string IDs
      component.modelPropertyStructureMap.set('model2', {
        id: 'model2',
        name: 'Model 2',
        groupingPropertyIds: ['1', '2', '3'],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['1', '2', '3'],
      });

      // Act
      component.onTagRemoval('model2', '2');

      // Assert
      const updatedModel = component.modelPropertyStructureMap.get('model2');
      expect(updatedModel?.groupingPropertyIds).toEqual(['1', '3']);
    });

    it('should handle empty groupingPropertyIds array', () => {
      // Setup - model with no properties
      component.modelPropertyStructureMap.set('emptyModel', {
        id: 'emptyModel',
        name: 'Empty Model',
        groupingPropertyIds: [],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: [],
      });

      // Act - attempt to remove from empty array
      component.onTagRemoval('emptyModel', 'anyProp');

      // Assert
      const model = component.modelPropertyStructureMap.get('emptyModel');
      expect(model?.groupingPropertyIds).toEqual([]);
    });

    it('should maintain order of remaining properties after removal', () => {
      // Setup
      const orderedProps = ['first', 'second', 'third', 'fourth'];
      component.modelPropertyStructureMap.set('orderedModel', {
        id: 'orderedModel',
        name: 'Ordered Model',
        groupingPropertyIds: [...orderedProps],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: [...orderedProps],
      });

      // Act - remove a middle property
      component.onTagRemoval('orderedModel', 'second');

      // Assert - order should be maintained
      const model = component.modelPropertyStructureMap.get('orderedModel');
      expect(model?.groupingPropertyIds).toEqual(['first', 'third', 'fourth']);
    });
  });

  describe('onClickApplyButton and saveGroupingDefinitions', () => {
    beforeEach(() => {
      // Clear the map and reset spies
      component.modelPropertyStructureMap.clear();
      jest.clearAllMocks();
    });

    it('should save changes for multiple models when changes exist', () => {
      // Setup test data
      const testModels = [
        {
          id: 'model1',
          name: 'Model 1',
          groupingPropertyIds: ['prop1', 'prop2'],
          activeProperties: [],
          initialGroupingPropertyIds: ['prop1', 'prop3'], // Different from current
        },
        {
          id: 'model2',
          name: 'Model 2',
          groupingPropertyIds: ['prop4', 'prop5'],
          activeProperties: [...mockActiveProperties],
          initialGroupingPropertyIds: ['prop4'], // Different length
        },
      ];

      // Add models to the map
      testModels.forEach((model) => component.modelPropertyStructureMap.set(model.id, model));

      // Create expected update request
      const expectedUpdateRequests = [
        {
          id: 'model1',
          fieldName: 'groupingDefinition',
          updatedValue: ['prop1', 'prop2'],
        },
        {
          id: 'model2',
          fieldName: 'groupingDefinition',
          updatedValue: ['prop4', 'prop5'],
        },
      ];

      // Setup spies
      const updateModelSpy = jest.spyOn(component['modelsApi'], 'updateModels');
      const groupingDefinitionUpdatedSpy = jest.spyOn(component.groupingDefinitionUpdated, 'emit');

      // Execute
      component.onClickApplyButton();

      // Verify
      expect(updateModelSpy).toHaveBeenCalledWith(expectedUpdateRequests);
      expect(groupingDefinitionUpdatedSpy).toHaveBeenCalled();
      expect(component.showDefineTakeoffItemsModal).toBe(false);
    });

    it('should close modal without saving when no changes exist', () => {
      // Setup test data with no changes
      const testModels = [
        {
          id: 'model1',
          name: 'Model 1',
          groupingPropertyIds: ['prop1', 'prop2'],
          activeProperties: [...mockActiveProperties],
          initialGroupingPropertyIds: ['prop1', 'prop2'], // Same as current
        },
      ];

      testModels.forEach((model) => component.modelPropertyStructureMap.set(model.id, model));

      const updateModelSpy = jest.spyOn(component['modelsApi'], 'updateModels');

      // Execute
      component.onClickApplyButton();

      // Verify
      expect(updateModelSpy).not.toHaveBeenCalled();
      expect(component.showDefineTakeoffItemsModal).toBe(false);
    });

    it('should handle empty model map', () => {
      // Map is already cleared in beforeEach
      const updateModelSpy = jest.spyOn(component['modelsApi'], 'updateModels');

      // Execute
      component.onClickApplyButton();

      // Verify
      expect(updateModelSpy).not.toHaveBeenCalled();
      expect(component.showDefineTakeoffItemsModal).toBe(false);
    });

    it('should send update requests for all models', () => {
      // Setup three models with different states
      const testModels = [
        {
          id: 'unchanged',
          name: 'Unchanged Model',
          groupingPropertyIds: ['prop1'],
          activeProperties: [...mockActiveProperties],
          initialGroupingPropertyIds: ['prop1'],
        },
        {
          id: 'changed',
          name: 'Changed Model',
          groupingPropertyIds: ['prop2', 'prop3'],
          activeProperties: [...mockActiveProperties],
          initialGroupingPropertyIds: ['prop2'],
        },
        {
          id: 'multipleChanges',
          name: 'Multiple Changes Model',
          groupingPropertyIds: ['new1', 'new2', 'new3'],
          activeProperties: [...mockActiveProperties],
          initialGroupingPropertyIds: ['old1', 'old2'],
        },
      ];

      testModels.forEach((model) => component.modelPropertyStructureMap.set(model.id, model));

      const expectedUpdateRequests = [
        {
          id: 'unchanged',
          fieldName: 'groupingDefinition',
          updatedValue: ['prop1'],
        },
        {
          id: 'changed',
          fieldName: 'groupingDefinition',
          updatedValue: ['prop2', 'prop3'],
        },
        {
          id: 'multipleChanges',
          fieldName: 'groupingDefinition',
          updatedValue: ['new1', 'new2', 'new3'],
        },
      ];

      const updateModelSpy = jest.spyOn(component['modelsApi'], 'updateModels');

      // Execute
      component.onClickApplyButton();

      // Verify - should send all models in the update request
      expect(updateModelSpy).toHaveBeenCalledWith(expectedUpdateRequests);
    });
  });

  describe('hasGroupingDefinitionsChanged', () => {
    beforeEach(() => {
      // Reset the map before each test
      component.modelPropertyStructureMap.clear();
    });

    it('should return false when no models have changes', () => {
      // Setup - models with no changes
      component.modelPropertyStructureMap.set('model1', {
        id: 'model1',
        name: 'Model 1',
        groupingPropertyIds: ['prop1', 'prop2'],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop1', 'prop2'],
      });

      // Assert
      expect(component.hasGroupingDefinitionsChanged).toBeFalse();
    });

    it('should return false if any model has empty groupingPropertyIds', () => {
      // Setup - one model with properties, one without
      component.modelPropertyStructureMap.set('model1', {
        id: 'model1',
        name: 'Model 1',
        groupingPropertyIds: ['prop1', 'prop2'],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop1', 'prop3'],
      });
      component.modelPropertyStructureMap.set('model2', {
        id: 'model2',
        name: 'Model 2',
        groupingPropertyIds: [],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop4'],
      });

      // Assert - should return false because model2 has empty properties
      expect(component.hasGroupingDefinitionsChanged).toBeFalse();
    });

    it('should return true when properties have changed and no empty arrays', () => {
      // Setup - all models have properties and there are changes
      component.modelPropertyStructureMap.set('model1', {
        id: 'model1',
        name: 'Model 1',
        groupingPropertyIds: ['prop1', 'prop3'],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop1', 'prop2'],
      });
      component.modelPropertyStructureMap.set('model2', {
        id: 'model2',
        name: 'Model 2',
        groupingPropertyIds: ['prop4'],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop4'],
      });

      // Assert
      expect(component.hasGroupingDefinitionsChanged).toBeTrue();
    });

    it('should handle empty model map', () => {
      // Map is already cleared in beforeEach
      expect(component.hasGroupingDefinitionsChanged).toBeFalse();
    });

    it('should return false when any model has empty properties regardless of other changes', () => {
      // Setup - multiple models with changes, but one has empty properties
      component.modelPropertyStructureMap.set('model1', {
        id: 'model1',
        name: 'Model 1',
        groupingPropertyIds: [],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop1', 'prop2'],
      });
      component.modelPropertyStructureMap.set('model2', {
        id: 'model2',
        name: 'Model 2',
        groupingPropertyIds: ['prop3', 'prop4'],
        activeProperties: [...mockActiveProperties],
        initialGroupingPropertyIds: ['prop3'],
      });

      // Assert - should be false because model1 has empty properties
      expect(component.hasGroupingDefinitionsChanged).toBeFalse();
    });
  });
});
