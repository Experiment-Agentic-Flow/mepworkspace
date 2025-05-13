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

  it('should initialize models$ and set selectedModelName on ngOnInit', (done) => {
    mockModelsFacade.models$ = of([{ name: 'Model1' } as Model3D, { name: 'Model2' } as Model3D]);

    component.ngOnInit();
    mockModelsFacade.models$.subscribe((models) => {
      expect(models.length).toBe(2);
      expect(component.selectedModelName).toBe('Model1');
      done();
    });
  });

  describe('processActivePropertiesList', () => {
      it('should populate defaultSelectedProperties and active3DProperties correctly', () => {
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

        const expectedDefaultSelectedProperties = [
          `${ProductPsetProperties.ProductName},${AdditionalPsets.Product}`,
        ];

        const expectedActive3DProperties = [
          {
            id: `${ProductPsetProperties.ProductName},${AdditionalPsets.Product}`,
            propertyName: 'Product Name',
            pSetName: 'Product',
            propertyType: 5,
          },
        ];

        // Act
        component['processActivePropertiesList']();

        // Assert
        expect(component.defaultSelectedProperties).toEqual(expectedDefaultSelectedProperties);
        expect(component.active3DProperties).toEqual(expectedActive3DProperties);
      });

      it('should not modify properties if activePropertiesList is empty', () => {
        // Arrange
        component.activePropertiesList = [];

        // Act
        component['processActivePropertiesList']();

        // Assert
        expect(component.defaultSelectedProperties).toEqual([]);
        expect(component.active3DProperties).toEqual([]);
      });

      it('should handle undefined activePropertiesList', () => {
        // Arrange
        component.activePropertiesList = undefined;

        // Act
        component['processActivePropertiesList']();

        // Assert
        expect(component.defaultSelectedProperties).toEqual([]);
        expect(component.active3DProperties).toEqual([]);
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

  it('should set selectedModelName to the 0th model name if models length is > 0', (done) => {
    mockModelsFacade.models$ = of([
      { name: 'Element test 1.ifc' } as Model3D,
      { name: 'Tekla One Slab.ifc' } as Model3D,
    ]);

    component.ngOnInit();
    mockModelsFacade.models$.subscribe((models) => {
      if (models.length > 0) {
        expect(component.selectedModelName).toBe(models[0].name);
        expect(component.selectedModelName).toBe('Element test 1.ifc');
      }
      done();
    });
  });

  it('should update selectedModelName when onModelSelect is called', () => {
    const model = { name: 'Test Model.ifc' } as Model3D;
    component.onModelSelect(model);
    expect(component.selectedModelName).toBe('Test Model.ifc');
  });

  it('should clean up subscriptions on ngOnDestroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
