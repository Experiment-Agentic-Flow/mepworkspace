import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CellValidationComponent } from './cell-validation.component';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Component } from '@angular/core';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-cell-validation
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-cell-validation>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}
@Component({ selector: 'svg-icon', template: '' })
class SvgIconComponentStub {}

describe('CellValidationComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(async () => {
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
      declarations: [CellValidationComponent, DxTemplateTestDoubleDirective, WrapperComponent, SvgIconComponentStub],
      providers: [
        provideTranslocoLocale(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationTemplate',
      },
    ];

    const cellLookupData = { isReadOnly: true, showAnnotationIcon: true };
    fixture.componentInstance.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      takeoffQuantityCellLookupData: () => cellLookupData,
    };

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const annotationIcon = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIcon'
    ) as HTMLDivElement;

    expect(annotationIcon).toBeDefined();
  }));

  it('should not display the annotation icon when showAnnotationIcon is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: false };
    fixture.componentInstance.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      takeoffQuantityCellLookupData: () => cellLookupData,
    };
    const component = fixture.componentInstance;
    const dataSourceRow = {};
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

    const annotationIcon = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIcon'
    ) as HTMLDivElement;

    expect(annotationIcon).toBeNull();
  }));

  it('should display tooltip on the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    fixture.componentInstance.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      takeoffQuantityCellLookupData: () => cellLookupData,
    };
    const component = fixture.componentInstance;
    const dataSourceRow = {};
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
    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.innerText).toEqual('266.53');
  }));
});
