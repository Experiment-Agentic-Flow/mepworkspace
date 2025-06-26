import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefineTakeoffItemsComponent } from './define-takeoff-items.component';
import { of } from 'rxjs';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { AdditionalPsets, Model3D, ProductPsetProperties } from '@hcworkspace/livecount/models/model';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('DefineTakeoffItemsComponent', () => {
  let component: DefineTakeoffItemsComponent;
  let fixture: ComponentFixture<DefineTakeoffItemsComponent>;
  let mockModelsFacade: Partial<jest.Mocked<ModelsFacade>>;

  beforeEach(async () => {
    mockModelsFacade = {
      models$: of([{ name: 'Model1' } as Model3D, { name: 'Model2' } as Model3D]),
    } as Partial<jest.Mocked<ModelsFacade>>;

    await TestBed.configureTestingModule({
      declarations: [DefineTakeoffItemsComponent],
      providers: [{ provide: ModelsFacade, useValue: mockModelsFacade }],
      schemas: [NO_ERRORS_SCHEMA], // Added to handle unknown properties like 'translocoRead'
    }).compileComponents();

    fixture = TestBed.createComponent(DefineTakeoffItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize models$ and set selectedModelInfo on ngOnInit', (done) => {
    mockModelsFacade.models$ = of([{ name: 'Model1', id: '12345' } as Model3D, { name: 'Model2', id: '67890' } as Model3D]);

    component.ngOnInit();
    mockModelsFacade.models$.subscribe((models) => {
      expect(models.length).toBe(2);
      expect(component.selectedModelInfo.name).toBe('Model1');
      expect(component.selectedModelInfo.id).toBe('12345');
      done();
    });
  });

  describe('initializeSelectedProperties', () => {
      it('should populate SelectedProperties from active properties list', () => {
        // Arrange
        const mockResponse = [{
            jobModelId: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
            activeProperties: [{
              pSetName: 'Product',
              propertyName: 'Product Name',
              propertyType: 5,
              id: 'Product Name,Product',
            }],
          }];
        component.activePropertiesList = mockResponse;

        const expectedSelectedProperties = [
          `${ProductPsetProperties.ProductName},${AdditionalPsets.Product}`,
        ];

        // Act
        component['initializeSelectedProperties']();

        // Assert
        expect(component.selectedProperties).toEqual(expectedSelectedProperties);
      });

      it('should not modify properties if activePropertiesList is empty', () => {
        // Arrange
        component.activePropertiesList = [];

        // Act
        component['initializeSelectedProperties']();

        // Assert
        expect(component.selectedProperties).toEqual([]);
      });

      it('should handle undefined activePropertiesList', () => {
        // Arrange
        component.activePropertiesList = undefined;

        // Act
        component['initializeSelectedProperties']();

        // Assert
        expect(component.selectedProperties).toEqual([]);
      });
  });

  describe('getActiveProperties', () => {
    it('should return the active properties for the selected model', () => {
      const mockResponse = [
        {
          jobModelId: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
          activeProperties: [{
              pSetName: 'Product',
              propertyName: 'Product Name',
              propertyType: 5,
              id: 'Product Name,Product',
            }],
        },
        {
          jobModelId: 'e5309a46-9ce4-a645-31f5-d77ae8be128c',
          activeProperties: [{
              pSetName: 'Product',
              propertyName: 'Product Description',
              propertyType: 5,
              id: 'Product Description,Product',
            }],
        },
      ];
      component.selectedModelInfo = { id: 'e5309a46-9ce4-a645-31f5-d77ae8be128b', name: 'Model1' };
      component.activePropertiesList = mockResponse;

      const result = component.getActiveProperties();

      expect(result).toEqual(mockResponse[0]);
    });

    it('should return null if no matching model is found', () => {
      const mockResponse = [
        {
          jobModelId: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
          activeProperties: [],
        },
      ];
      component.activePropertiesList = mockResponse;
      component.selectedModelInfo = { id: 'non-existent-id', name: 'Model1' };

      const result = component.getActiveProperties();

      expect(result).toBeNull();
    });
  });

  it('should open the define takeoff items modal', () => {
    component.openDefineTakeoffItemsModal();
    expect(component.showDefineTakeoffItemsModal).toBe(true);
  });

  it('should close the define takeoff items modal', () => {
    component.closeDefineTakeoffItemsModal();
    expect(component.showDefineTakeoffItemsModal).toBe(false);
  });

  it('should set selectedModel to the 0th model name if models length is > 0', (done) => {
    mockModelsFacade.models$ = of([
      { name: 'Element test 1.ifc', id: '12345' } as Model3D,
      { name: 'Tekla One Slab.ifc', id: '67890' } as Model3D,
    ]);

    component.ngOnInit();
    mockModelsFacade.models$.subscribe((models) => {
      if (models.length > 0) {
        expect(component.selectedModelInfo.name).toBe(models[0].name);
        expect(component.selectedModelInfo.name).toBe('Element test 1.ifc');
        expect(component.selectedModelInfo.id).toBe(models[0].id);
        expect(component.selectedModelInfo.id).toBe('12345');
      }
      done();
    });
  });

  it('should clean up subscriptions on ngOnDestroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should check if an option is selected', () => {
    component.selectedProperties = ['tag1', 'tag2'];
    expect(component.isOptionSelected('tag1')).toBe(true);
    expect(component.isOptionSelected('tag3')).toBe(false);
  });

  it('should remove tag from selectedProperties on onTagRemoval', () => {
    component.selectedProperties = ['tag1', 'tag2', 'tag3'];
    const tagToRemove = 'tag2';

    component.onTagRemoval(tagToRemove);

    expect(component.selectedProperties).toEqual(['tag1', 'tag3']);
  });

  describe('propertySelected', () => {
    it('should add new selections to selectedProperties on propertySelected', () => {
    component.selectedProperties = ['tag1'];
    const newSelection = { value: ['tag2', 'tag3'] };

    component.propertySelected(newSelection);

    expect(component.selectedProperties).toEqual(['tag1', 'tag2', 'tag3']);
  });

  it('should not add already selected options in propertySelected', () => {
    component.selectedProperties = ['tag1', 'tag2'];
    const newSelection = { value: ['tag2', 'tag3'] };

    component.propertySelected(newSelection);

    expect(component.selectedProperties).toEqual(['tag1', 'tag2', 'tag3']);
  });
  });

  describe('onClickApplyButton', () => {
      it('should not apply if selectedModelInfo or selectedProperties are not set', () => {
    component.selectedModelInfo = null;
    component.selectedProperties = [];

    const result = component.onClickApplyButton();

    expect(result).toBeUndefined();
  });

  it('should call updateModel with correct parameters on onClickApplyButton', () => {
    component.selectedModelInfo = { id: '12345', name: 'Test Model' };
    component.selectedProperties = ['tag1', 'tag2'];

    const update3DModelRequest = {
      id: '12345',
      fieldName: 'groupingDefinition',
      updatedValue: JSON.stringify(component.selectedProperties),
    };

    const updateModelSpy = jest.spyOn((component as any).modelsApi, 'updateModel');

    component.onClickApplyButton();

    expect(updateModelSpy).toHaveBeenCalledWith(update3DModelRequest);
  });
  });
});
