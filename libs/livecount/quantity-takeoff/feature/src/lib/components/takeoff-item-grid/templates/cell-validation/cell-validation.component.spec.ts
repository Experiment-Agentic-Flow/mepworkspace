import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ConnectFileItem,
  QuantityTakeoffManagerFacade,
  CustomPropertiesFacade,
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
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { QuantityTakeoffGridsNewRowManagementService } from '../../../../services/quantity-takeoff-grids-new-row-management.service';
import { PropertyType as ModelPropertyType } from '@hcworkspace/livecount/models/model';

describe('CellValidationComponent', () => {
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let quantityTakeoffGridsNewRowManagementService: QuantityTakeoffGridsNewRowManagementService;
  let drawingsApi: DrawingsApi;
  let fixture: ComponentFixture<CellValidationComponent>;
  let component: CellValidationComponent;

  beforeEach(async () => {
    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade);
    spyOnAllFunctions(quantityTakeoffManagerFacade);
    quantityTakeoffGridsNewRowManagementService = MockService(QuantityTakeoffGridsNewRowManagementService);
    spyOnAllFunctions(quantityTakeoffGridsNewRowManagementService);
    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing: signal({
        id: 'drawing-123',
        connectFileId: 'file-456',
        name: 'Sample Drawing',
        scale: {
          id: 'scale-456',
        } as Scale,
      } as Drawing),
    });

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
        { provide: QuantityTakeoffGridsNewRowManagementService, useValue: quantityTakeoffGridsNewRowManagementService },
        { provide: DrawingsApi, useFactory: () => drawingsApi },
        {
          provide: CustomPropertiesFacade,
          useValue: MockService(CustomPropertiesFacade, { customProperties: signal([]) }),
        },
        provideZoneChangeDetection(),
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

  describe('shouldShowAnnotationLinkIcon', () => {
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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

      // Assert
      expect(result).toBe(true);
    });

    it('should return true when property type is Count', () => {
      // Arrange
      const cellMock = {
        column: { name: 'cp-count' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.Count),
      };

      // Act
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

      // Assert
      expect(result).toBe(true);
    });

    it('should return true when drawing has valid scale', () => {
      // Arrange
      const cellMock = {
        column: { name: 'count' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.Number),
      };

      // Act
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false when drawing has no scale', () => {
      // Arrange
      const cellMock = {
        column: { name: 'count' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.Number),
      };

      // Update only scale property while preserving existing properties
      drawingsApi.selectedDrawing.set({
        ...drawingsApi.selectedDrawing(),
        scale: null,
      } as Drawing);

      // Act
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when drawing is not selected', () => {
      // Arrange
      const cellMock = {
        column: { name: 'description' },
        data: {},
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.StringValue),
      };
      drawingsApi.selectedDrawing = signal(undefined);

      // Act
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

      // Assert
      expect(result).toBe(false);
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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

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
      const result = component.shouldShowAnnotationLinkIcon(cellMock);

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

    it('should link annotation to count field when property type is Number', (done) => {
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
      expect(quantityTakeoffGridsNewRowManagementService.linkAnnotationToField).toHaveBeenCalledWith(
        'count',
        QuantityAnnotationType.count
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });

    it('should link annotation to length field when property type is LengthMeasure', (done) => {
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
      expect(quantityTakeoffGridsNewRowManagementService.linkAnnotationToField).toHaveBeenCalledWith(
        'length',
        QuantityAnnotationType.length
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });

    it('should link annotation to area field when property type is AreaMeasure', (done) => {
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
      expect(quantityTakeoffGridsNewRowManagementService.linkAnnotationToField).toHaveBeenCalledWith(
        'area',
        QuantityAnnotationType.area
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });

    it('should link annotation to count field when property type is Count', (done) => {
      // Arrange
      const cellMock = {
        column: { name: 'cp-count' },
        data: {},
        component: mockGrid,
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        getQuantityCellPropertyType: jest.fn().mockReturnValue(PropertyType.Count),
      };

      // Act
      component.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffGridsNewRowManagementService.linkAnnotationToField).toHaveBeenCalledWith(
        'cp-count',
        QuantityAnnotationType.count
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
      expect(quantityTakeoffGridsNewRowManagementService.linkAnnotationToField).toHaveBeenCalledWith(
        'customField',
        QuantityAnnotationType.count
      );
      requestAnimationFrame(() => {
        expect(mockGrid.closeEditCell).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('onCancelAnnotationClick', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should remove linked annotation when cell has annotation', () => {
      // Arrange
      const annotationId = 'annotation-123';
      const cellMock = {
        column: { name: 'count' },
        data: {
          count: {
            hasAnnotation: true,
            annotationId,
            value: 10,
          },
        },
      };

      // Act
      component.onCancelAnnotationClick(cellMock);

      // Assert
      expect(quantityTakeoffGridsNewRowManagementService.removeLinkedAnnotationFromField).toHaveBeenCalledWith(
        'count',
        annotationId
      );
    });
  });

  describe('isCustomProperty', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should return true when column name matches a custom property ID', () => {
      // Arrange
      const customPropertiesFacade = TestBed.inject(CustomPropertiesFacade);
      (customPropertiesFacade.customProperties as any) = signal([
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: ModelPropertyType.LengthMeasure },
      ]);

      // Act & Assert
      expect(component.isCustomProperty('cp-001')).toBe(true);
    });

    it('should return false when column name does not match any custom property', () => {
      // Arrange
      const customPropertiesFacade = TestBed.inject(CustomPropertiesFacade);
      (customPropertiesFacade.customProperties as any) = signal([
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: ModelPropertyType.LengthMeasure },
      ]);

      // Act & Assert
      expect(component.isCustomProperty('some-3d-property')).toBe(false);
    });

    it('should return false when there are no custom properties', () => {
      // Act & Assert
      expect(component.isCustomProperty('cp-001')).toBe(false);
    });
  });
});
