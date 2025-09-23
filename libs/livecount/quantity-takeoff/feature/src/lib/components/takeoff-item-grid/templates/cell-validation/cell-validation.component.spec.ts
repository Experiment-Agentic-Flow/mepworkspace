import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxNumberBoxComponent, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { CellValidationComponent } from './cell-validation.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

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
  let cellValidationComponent: CellValidationComponent;
  let cellValidationFixture: ComponentFixture<CellValidationComponent>;
  beforeEach(async () => {
    quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade);
    spyOnAllFunctions(quantityTakeoffManagerFacade);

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
      shouldDisplayAnnotationLinkIcon: () => false,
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
      shouldDisplayAnnotationLinkIcon: () => false,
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
      shouldDisplayAnnotationLinkIcon: () => false,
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
    let cellData: { column: { name: string }; data: { id: string; count: any } } = {
      column: {
        name: 'count',
      },
      data: {
        id: '1',
        count: { originalValue: '10' },
      },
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
});
