import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefineTakeoffItemsComponent } from './define-takeoff-items.component';
import { of } from 'rxjs';
import { AdditionalPsets, Model3D, ProductPsetProperties } from '@hcworkspace/livecount/models/model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TakeoffItemGridConfig } from '../takeoff-item-grid/configuration/takeoff-item-grid-config';
import { ModelsApi } from '@hcworkspace/livecount/models/api';

describe('DefineTakeoffItemsComponent', () => {
  let component: DefineTakeoffItemsComponent;
  let fixture: ComponentFixture<DefineTakeoffItemsComponent>;
  let mockModelsApi: Partial<jest.Mocked<ModelsApi>>;
  let gridConfig: Partial<jest.Mocked<TakeoffItemGridConfig>>;

  beforeEach(async () => {
    mockModelsApi = {
      models$: of([{ name: 'Model1', id: '12345', groupingDefinition:['A', 'B'] } as Model3D, { name: 'Model2', id: '67890', groupingDefinition:['A'] } as Model3D]),
      updateModels: jest.fn(),
    } as Partial<jest.Mocked<ModelsApi>>;

    gridConfig = {
      getActive3DPropertiesList: jest.fn().mockReturnValue([
        {
          jobModelId: '12345',
          activeProperties: [
            { id: 'Product Name,Product', propertyName: ProductPsetProperties.ProductName, pSetName: AdditionalPsets.Product },
            { id: 'Product Description,Product', propertyName: ProductPsetProperties.ProductDescription, pSetName: AdditionalPsets.Product },
          ],
        },
      ]),
    } as Partial<jest.Mocked<TakeoffItemGridConfig>>;

    await TestBed.configureTestingModule({
      declarations: [DefineTakeoffItemsComponent],
      providers: [{ provide: ModelsApi, useValue: mockModelsApi },
                { provide: TakeoffItemGridConfig, useValue: gridConfig }
      ],
      schemas: [NO_ERRORS_SCHEMA], // Added to handle unknown properties like 'translocoRead'
    }).compileComponents();

    fixture = TestBed.createComponent(DefineTakeoffItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize models$ and set defaultModelInfo and selectedProperties on ngOnInit', (done) => {
    component.ngOnInit();

    mockModelsApi.models$.subscribe((models) => {
      expect(models.length).toBe(2);
      expect(component.defaultModelInfo.name).toBe('Model1');
      expect(component.defaultModelInfo.id).toBe('12345');
      expect(component.currentGroupingPropertyIds).toEqual(['A', 'B']);
      done();
    });
  });

  it('should set currentGroupingPropertyIds, initialGroupingPropertyIds, and defaultModelInfo on ngOnInit', (done) => {
    component.ngOnInit();

    setTimeout(() => {
      expect(component.currentGroupingPropertyIds).toEqual(['A', 'B']);
      expect(component.initialGroupingPropertyIds).toEqual(['A', 'B']);
      expect(component.defaultModelInfo).toEqual({ id: '12345', name: 'Model1' });
      done();
    }, 0);
  });

  describe('openDefineTakeoffItemsModal', () => {
    it('should set defaultModelActiveProperties and showDefineTakeoffItemsModal to true', () => {
      component.defaultModelInfo = { id: '12345', name: 'Test Model' };

      // Act
      component.openDefineTakeoffItemsModal();

      // Assert
      expect(component.defaultModelActiveProperties).toEqual([
        { id: 'Product Name,Product', propertyName: 'Product Name', pSetName: 'Product' },
        { id: 'Product Description,Product', propertyName: 'Product Description', pSetName: 'Product' },
      ]);
      expect(component.showDefineTakeoffItemsModal).toBe(true);
    });

    it('should set defaultModelActiveProperties to empty array if no match found', () => {
      component.defaultModelInfo = { id: 'not-found', name: 'No Model' };

      component.openDefineTakeoffItemsModal();

      expect(component.defaultModelActiveProperties).toEqual([]);
      expect(component.showDefineTakeoffItemsModal).toBe(true);
    });

    describe('openDefineTakeoffItemsModal', () => {
      it('should generate composite id if id is missing', () => {
        // Arrange
        const mockActiveProperties = [
          { propertyName: 'Prop1', pSetName: 'Set1' }, // no id
          { propertyName: 'Prop2', pSetName: 'Set2' },
        ];
        component.defaultModelInfo = { id: 'model-123', name: 'Test Model' };
        (component['gridConfig'].getActive3DPropertiesList as jest.Mock).mockReturnValue([
          {
            jobModelId: 'model-123',
            activeProperties: mockActiveProperties,
          },
        ]);

        // Act
        component.openDefineTakeoffItemsModal();

        // Assert
        expect(component.defaultModelActiveProperties).toEqual([
          { id: 'Prop1,Set1', propertyName: 'Prop1', pSetName: 'Set1' },
          { id: 'Prop2,Set2', propertyName: 'Prop2', pSetName: 'Set2' },
        ]);
        expect(component.showDefineTakeoffItemsModal).toBe(true);
      });
    });
  });

  it('should close the define takeoff items modal', () => {
    component.closeDefineTakeoffItemsModal();
    expect(component.showDefineTakeoffItemsModal).toBe(false);
  });

  it('should clean up subscriptions on ngOnDestroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should remove tag from selectedProperties on onTagRemoval', () => {
    component.currentGroupingPropertyIds = ['tag1', 'tag2', 'tag3'];
    const tagToRemove = 'tag2';

    component.onTagRemoval(tagToRemove);

    expect(component.currentGroupingPropertyIds).toEqual(['tag1', 'tag3']);
  });

  describe('onClickApplyButton', () => {
    it('should call updateModels with correct parameters on onClickApplyButton and emit groupingDefinitionUpdated', () => {
      component.defaultModelInfo = { id: '12345', name: 'Test Model' };
      component.currentGroupingPropertyIds = ['tag1', 'tag2'];

      const update3DModelRequest = [{
        id: '12345',
        fieldName: 'groupingDefinition',
        updatedValue: component.currentGroupingPropertyIds,
      }];

      const updateModelSpy = jest.spyOn((component as any).modelsApi, 'updateModels');
      const groupingDefinitionUpdatedSpy = jest.spyOn(component.groupingDefinitionUpdated, 'emit');

      component.onClickApplyButton();

      expect(updateModelSpy).toHaveBeenCalledWith(update3DModelRequest);
      expect(groupingDefinitionUpdatedSpy).toHaveBeenCalled();
    });

    it('should not call updateModels if no changes are made', () => {
      component.initialGroupingPropertyIds = ['tag1', 'tag2'];
      component.currentGroupingPropertyIds = ['tag1', 'tag2'];

      const updateModelSpy = jest.spyOn((component as any).modelsApi, 'updateModels');

      component.onClickApplyButton();

      expect(updateModelSpy).not.toHaveBeenCalled();
      expect(component.showDefineTakeoffItemsModal).toBe(false);
    });
  });

});
