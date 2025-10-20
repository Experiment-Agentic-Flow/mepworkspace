import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ConnectFileItem,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale } from '@jsverse/transloco-locale';
import { MockDirective, MockService } from 'ng-mocks';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { CellValidationComponent } from './cell-validation.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import dxDataGrid from 'devextreme/ui/data_grid';
import { DxTemplateDirective } from 'devextreme-angular';

describe('CellValidationComponent', () => {
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade;
  let fixture: ComponentFixture<CellValidationComponent>;
  let component: CellValidationComponent;

  beforeEach(async () => {
    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade);
    spyOnAllFunctions(quantityTakeoffManagerFacade);
    quantityTakeoffItemQuantitiesFacade = MockService(QuantityTakeoffItemQuantitiesFacade);
    jest.spyOn(quantityTakeoffItemQuantitiesFacade, 'setActiveQuantity');
    jest.spyOn(quantityTakeoffItemQuantitiesFacade, 'removeCommittedAnnotationGroup');

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [CellValidationComponent, MockDirective(DxTemplateDirective)],
      providers: [
        provideTranslocoLocale(),
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacade },
        { provide: QuantityTakeoffItemQuantitiesFacade, useValue: quantityTakeoffItemQuantitiesFacade },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CellValidationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('isAnnotationLinkIconVisible', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should return true when property type is Number', () => {
      // Arrange
      const cellMock = {
        column: { name: 'count' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.Number),
      };

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(true);
      expect(component.extensionMethods.getQuantityCellPropertyType).toHaveBeenCalledWith(cellMock);
    });

    it('should return true when property type is LengthMeasure', () => {
      // Arrange
      const cellMock = {
        column: { name: 'length' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.LengthMeasure),
      };

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(true);
    });

    it('should return true when property type is AreaMeasure', () => {
      // Arrange
      const cellMock = {
        column: { name: 'area' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.AreaMeasure),
      };

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false when property type is not supported (StringValue)', () => {
      // Arrange
      const cellMock = {
        column: { name: 'description' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.StringValue),
      };

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when property type is undefined', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(undefined),
      };

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when property type is null', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(null),
      };

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when extensionMethods is undefined', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
      };
      component.extensionMethods = undefined;

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when getQuantityCellPropertyType method is undefined', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{};

      // Act
      const result = component.isAnnotationLinkIconVisible(cellMock);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('onRestoreButtonClick', () => {
    let mockGrid: jest.Mocked<dxDataGrid>;

    beforeEach(() => {
      createComponent();
      mockGrid = {
        closeEditCell: jest.fn(),
      } as unknown as jest.Mocked<dxDataGrid>;
    });

    it('should dispatch reset property action with correct parameters', () => {
      // Arrange
      const cellData = {
        component: mockGrid,
        column: { name: 'count' },
        data: {
          id: 'item-123',
          count: { value: 15, originalValue: 10 },
        } as ConnectFileItem,
      };

      // Act
      component.onRestoreButtonClick(cellData);

      // Assert
      expect(quantityTakeoffManagerFacade.resetProperty).toHaveBeenCalledWith({
        fieldName: 'count',
        takeoffData: cellData.data,
      });
    });

    it('should close edit cell after resetting property', (done) => {
      // Arrange
      const cellData = {
        component: mockGrid,
        column: { name: 'area' },
        data: {
          id: 'item-456',
          itemType: 'SomeType',
          origin: 'SomeOrigin',
          area: { value: 100, originalValue: 80 },
        } as ConnectFileItem,
      };

      // Act
      component.onRestoreButtonClick(cellData);

      // Assert - closeEditCell is called in requestAnimationFrame
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('onAnnotationLinkIconClick', () => {
    let mockGrid: jest.Mocked<dxDataGrid>;

    beforeEach(() => {
      createComponent();
      mockGrid = {
        closeEditCell: jest.fn(),
      } as unknown as jest.Mocked<dxDataGrid>;
    });

    it('should set active quantity as count when property type is Number', (done) => {
      // Arrange
      const cellMock = {
        column: { name: 'count' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.Number),
      };

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith(
        'count',
        QuantityAnnotationType.count
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });

    it('should set active quantity as length when property type is LengthMeasure', (done) => {
      // Arrange
      const cellMock = {
        column: { name: 'length' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.LengthMeasure),
      };

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith(
        'length',
        QuantityAnnotationType.length
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });

    it('should set active quantity as area when property type is AreaMeasure', (done) => {
      // Arrange
      const cellMock = {
        column: { name: 'area' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.AreaMeasure),
      };

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith(
        'area',
        QuantityAnnotationType.area
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });

    it('should default to count annotation type for unsupported property types', (done) => {
      // Arrange
      const cellMock = {
        column: { name: 'customField' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.IntValue),
      };

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith(
        'customField',
        QuantityAnnotationType.count
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });

    it('should not set active quantity when property type is undefined', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(undefined),
      };

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).not.toHaveBeenCalled();
      expect(mockGrid.closeEditCell).not.toHaveBeenCalled();
    });

    it('should not set active quantity when property type is null', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(null),
      };

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).not.toHaveBeenCalled();
      expect(mockGrid.closeEditCell).not.toHaveBeenCalled();
    });

    it('should not set active quantity when extensionMethods is undefined', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = undefined;

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).not.toHaveBeenCalled();
      expect(mockGrid.closeEditCell).not.toHaveBeenCalled();
    });

    it('should not set active quantity when getQuantityCellPropertyType method is undefined', () => {
      // Arrange
      const cellMock = {
        column: { name: 'test' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{};

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).not.toHaveBeenCalled();
      expect(mockGrid.closeEditCell).not.toHaveBeenCalled();
    });
  });

  describe('onCancelAnnotationClick', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should remove committed annotation group when cell has annotation', () => {
      // Arrange
      const annotationGroupId = 'annotation-group-123';
      const cellMock = {
        column: { name: 'count' },
        data: {
          count: {
            hasAnnotation: true,
            quantityTakeoffId: annotationGroupId,
            value: 10,
          },
        },
      };

      // Act
      component.onCancelAnnotationClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).toHaveBeenCalledWith(
        annotationGroupId
      );
    });

    it('should not remove annotation group when cell has no annotation', () => {
      // Arrange
      const cellMock = {
        column: { name: 'count' },
        data: {
          count: {
            hasAnnotation: false,
            value: 10,
          },
        },
      };

      // Act
      component.onCancelAnnotationClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).not.toHaveBeenCalled();
    });

    it('should not remove annotation group when hasAnnotation is undefined', () => {
      // Arrange
      const cellMock = {
        column: { name: 'count' },
        data: {
          count: {
            value: 10,
          },
        },
      };

      // Act
      component.onCancelAnnotationClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).not.toHaveBeenCalled();
    });

    it('should not remove annotation group when annotation ID is missing', () => {
      // Arrange
      const cellMock = {
        column: { name: 'count' },
        data: {
          count: {
            hasAnnotation: true,
            quantityTakeoffId: null,
            value: 10,
          },
        },
      };

      // Act
      component.onCancelAnnotationClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).not.toHaveBeenCalled();
    });
  });
});
