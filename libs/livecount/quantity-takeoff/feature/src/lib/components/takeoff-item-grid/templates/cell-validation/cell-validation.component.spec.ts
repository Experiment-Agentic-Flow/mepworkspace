import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ConnectFileItem, QuantityTakeoffItemQuantitiesFacade, QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType, QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxNumberBoxComponent, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { CellValidationComponent } from './cell-validation.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { PropertyType } from '@hcworkspace/livecount/models/model';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-cell-validation
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-cell-validation>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}
@Component({
    selector: 'svg-icon', template: '',
    standalone: false
})
class SvgIconComponentStub {}

describe('CellValidationComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
  let quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade;
  let cellValidationComponent: CellValidationComponent;
  let cellValidationFixture: ComponentFixture<CellValidationComponent>;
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
        DxDataGridModule,
        TranslocoLocaleModule,
        DxTooltipModule,
      ],
      declarations: [
        CellValidationComponent,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        SvgIconComponentStub,
        MockComponent(DxNumberBoxComponent)
    ],
      providers: [
        provideTranslocoLocale(),
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacade },
        { provide: QuantityTakeoffItemQuantitiesFacade, useValue: quantityTakeoffItemQuantitiesFacade }
      ],
    }).compileComponents();
  });

  function createComponent() {
    cellValidationFixture = TestBed.createComponent(CellValidationComponent);
    cellValidationComponent = cellValidationFixture.componentInstance;
    cellValidationFixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;

    component.extensionMethods = {
      shouldDisplayAnnotationLinkIcon: jest.fn(),
    } as QuantityTakeoffGridExtensionMethods;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the annotation icon when hasAnnotation is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = { count: { isReadOnly: false, value: 10, hasAnnotation: true } };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const annotationIcon = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIcon'
    ) as HTMLDivElement;

    expect(annotationIcon).toBeDefined();
  }));

  it('should not display the annotation icon when hasAnnotation is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    const component = fixture.componentInstance;
    const dataSourceRow = { count: { isReadOnly: false, value: 10, hasAnnotation: false } };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];
    // Initialize the extension methods
    component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      shouldDisplayAnnotationLinkIcon: jest.fn(),
    };

    fixture.detectChanges();
    tick(100);

    const annotationIcon = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIcon'
    ) as HTMLDivElement;

    expect(annotationIcon).toBeNull();
  }));

  it('should display tooltip on the annotation icon when hasAnnotation is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    const component = fixture.componentInstance;
    const dataSourceRow = { count: { isReadOnly: false, value: 10, hasAnnotation: true } };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const takeoffQuantityAnnotationIconTooltip = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIconTooltip'
    ) as HTMLElement;

    expect(takeoffQuantityAnnotationIconTooltip).toBeDefined();
  }));

  it('should show quantity cell text with two decimal places', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const cellLookupData = { cellText: 266.528, isReadOnly: true, showAnnotationIcon: false };
    fixture.componentInstance.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      takeoffQuantityCellLookupData: () => cellLookupData,
    };
    component.dataSource = [
      {
        netVolume: { value: 266.528 },
      },
    ];
    component.columns = [
      {
        dataField: 'netVolume.value',
        name: 'netVolume',
        cellTemplate: 'cellValidationTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    fixture.detectChanges();
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper span') as HTMLSpanElement;
    expect(cellTemplate.innerHTML).toEqual('266.53');
  }));

  it('should display the restore icon when isManuallyEdited is true and origin is set to 3D Model', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      origin: OriginType.model3D,
      count: { isReadOnly: false, value: 10, hasAnnotation: false, isManuallyEdited: true },
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const restoreIconContainer = fixture.debugElement.nativeElement.querySelector(
      '#restoreIconContainer'
    ) as HTMLDivElement;

    expect(restoreIconContainer).toBeDefined();
  }));

  it('should display the restore icon when isManuallyEdited is true and origin is set to Varies', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      origin: OriginType.varies,
      count: { isReadOnly: false, value: 10, hasAnnotation: false, isManuallyEdited: true },
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const restoreIconContainer = fixture.debugElement.nativeElement.querySelector(
      '#restoreIconContainer'
    ) as HTMLDivElement;

    expect(restoreIconContainer).toBeDefined();
  }));

  it('should not display the restore icon when isManuallyEdited is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      origin: OriginType.varies,
      count: { isReadOnly: false, value: 10, hasAnnotation: false, isManuallyEdited: false },
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];
    // Initialize the extension methods
    component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      shouldDisplayAnnotationLinkIcon: () => undefined,
    };
    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const restoreIconContainer = fixture.debugElement.nativeElement.querySelector(
      '#restoreIconContainer'
    ) as HTMLDivElement;

    expect(restoreIconContainer).toBeNull();
  }));

  it('should not display the restore icon when origin is set to Manual', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {
      origin: OriginType.manual,
      count: { isReadOnly: false, value: 10, hasAnnotation: false, isManuallyEdited: true },
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];

    // Initialize the extension methods
    component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      shouldDisplayAnnotationLinkIcon: () => undefined,
    };

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const restoreIconContainer = fixture.debugElement.nativeElement.querySelector(
      '#restoreIconContainer'
    ) as HTMLDivElement;

    expect(restoreIconContainer).toBeNull();
  }));

  it('should display tooltip while hovering over the restore icon when isManuallyEdited is true and origin is set to 3D Model or Varies', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    const component = fixture.componentInstance;
    const dataSourceRow = {
      origin: OriginType.model3D,
      count: { isReadOnly: false, value: 10, hasAnnotation: false, isManuallyEdited: true },
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const restoreIconTooltip = fixture.debugElement.nativeElement.querySelector('#restoreButtonTooltip') as HTMLElement;

    expect(restoreIconTooltip).toBeDefined();
  }));

  it('should display tooltip while hovering over the updated value when isManuallyEdited is true and origin is set to 3D Model or Varies', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);

    const component = fixture.componentInstance;
    const dataSourceRow = {
      origin: OriginType.varies,
      count: { isReadOnly: false, value: 10, hasAnnotation: false, isManuallyEdited: true },
    };
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const updatedValueTooltip = fixture.debugElement.nativeElement.querySelector(
      '#manualQuantityValueTooltip'
    ) as HTMLElement;

    expect(updatedValueTooltip).toBeDefined();
  }));

  it('should call restoreQuantity', () => {
    createComponent();
    let cellData: { column: { name: string }; data: ConnectFileItem } = {
      column: {
        name: 'count',
      },
      data: {
        id: '1',
        count: { originalValue: '10' },
      } as ConnectFileItem,
    };
    cellValidationComponent.onRestoreButtonClick(cellData);
    expect(quantityTakeoffManagerFacade.resetProperty).toHaveBeenCalled();
  });

  it('should show quantity cell text with two decimal places', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 266.528, isReadOnly: true, showAnnotationIcon: false };
    fixture.componentInstance.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      takeoffQuantityCellLookupData: () => cellLookupData,
    };
    const component = fixture.componentInstance;
    component.dataSource = [
      {
        netVolume: {
          value: 266.528,
          isReadOnly: true,
          showAnnotationIcon: false
        },
      },
    ];
    component.columns = [
      {
        dataField: 'netVolume.value',
        name: 'netVolume',
        cellTemplate: 'cellValidationTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper span') as HTMLSpanElement;
    expect(cellTemplate.innerHTML).toEqual('266.53');
  }));

    describe('onAnnotationLinkIconClick', () => {
    it('should not set active quantity when property type is undefined', () => {
      // Arrange
      const cellMock = { 
        column: { name: 'testColumn' }, 
        data: {} 
      };
       component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
         shouldDisplayAnnotationLinkIcon: () => undefined,
       };
      
      // Act
      cellValidationComponent.onAnnotationLinkIconClick(cellMock);
      
      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).not.toHaveBeenCalled();
    });
    
    it('should not set active quantity when property type is null', () => {
      // Arrange
      const cellMock = { 
        column: { name: 'testColumn' }, 
        data: {} 
      };
      component.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
         shouldDisplayAnnotationLinkIcon: () => null,
       };
      
      // Act
      cellValidationComponent.onAnnotationLinkIconClick(cellMock);
      
      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).not.toHaveBeenCalled();
    });

    it('should set active quantity with count annotation type when property type is Number', () => {
      // Arrange
      createComponent();

      const cellMock = {
        column: { name: 'countColumn' },
        data: {},
      };

      cellValidationComponent.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        shouldDisplayAnnotationLinkIcon: () => PropertyType.Number,
      };

      // Act
      cellValidationComponent.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith('countColumn', QuantityAnnotationType.count);
    });
    
    it('should set active quantity with length annotation type when property type is LengthMeasure', () => {
      // Arrange
      createComponent();
      const cellMock = {
        column: { name: 'lengthColumn' },
        data: {},
      };

      cellValidationComponent.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
        shouldDisplayAnnotationLinkIcon: () => PropertyType.LengthMeasure,
      };

      // Act
      cellValidationComponent.onAnnotationLinkIconClick(cellMock);

      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity).toHaveBeenCalledWith('lengthColumn', QuantityAnnotationType.length);
    });
    
    it('should set active quantity with area annotation type when property type is AreaMeasure', () => {
      // Arrange
      createComponent();
      const cellMock = { 
        column: { name: 'areaColumn' }, 
        data: {} 
      };
      cellValidationComponent.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
         shouldDisplayAnnotationLinkIcon: () => PropertyType.AreaMeasure,
       };
      
      // Act
      cellValidationComponent.onAnnotationLinkIconClick(cellMock);
      
      // Assert
      expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity)
        .toHaveBeenCalledWith('areaColumn', QuantityAnnotationType.area);
    });

    it('should default to count annotation type for unknown property types', () => {
  // Arrange
  createComponent();
  
  const cellMock = { 
    column: { name: 'unknownColumn' }, 
    data: {} 
  };
  
  // Set up the extensionMethods with an unknown property type (not matching any case)
  cellValidationComponent.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
    shouldDisplayAnnotationLinkIcon: () => PropertyType.StringValue,
  };
  
  // Act
  cellValidationComponent.onAnnotationLinkIconClick(cellMock);
  
  // Assert
  expect(quantityTakeoffItemQuantitiesFacade.setActiveQuantity)
    .toHaveBeenCalledWith('unknownColumn', 'count');
});
  });

  describe('onCancelAnnotationClick', () => {
  beforeEach(() => {
    createComponent();
  });

  it('should call removeCommittedAnnotationGroup when annotation exists', () => {
    // Arrange
    const cellWithAnnotation = {
      column: { name: 'count' },
      data: {
        count: {
          hasAnnotation: true,
          quantityTakeoffId: 'test-annotation-id-123'
        }
      }
    };

    // Act
    cellValidationComponent.onCancelAnnotationClick(cellWithAnnotation);

    // Assert
    expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup)
      .toHaveBeenCalledWith('test-annotation-id-123');
  });

  it('should not call removeCommittedAnnotationGroup when cell has no annotation', () => {
    // Arrange
    const cellWithoutAnnotation = {
      column: { name: 'count' },
      data: {
        count: {
          hasAnnotation: false,
          quantityTakeoffId: null
        }
      }
    };

    // Act
    cellValidationComponent.onCancelAnnotationClick(cellWithoutAnnotation);

    // Assert
    expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup)
      .not.toHaveBeenCalled();
  });

  it('should not call removeCommittedAnnotationGroup when hasAnnotation is true but quantityTakeoffId is missing', () => {
    // Arrange
    const cellWithMissingId = {
      column: { name: 'count' },
      data: {
        count: {
          hasAnnotation: true,
          // quantityTakeoffId is undefined
        }
      }
    };

    // Act
    cellValidationComponent.onCancelAnnotationClick(cellWithMissingId);

    // Assert
    expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup)
      .not.toHaveBeenCalled();
  });

  it('should not throw error when cell data structure is incomplete', () => {
    // Arrange
    const incompleteCell = {
      column: { name: 'count' },
      // data is missing
    };

    // Act & Assert
    expect(() => {
      cellValidationComponent.onCancelAnnotationClick(incompleteCell);
    }).not.toThrow();
    
    expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup)
      .not.toHaveBeenCalled();
  });
});
});
