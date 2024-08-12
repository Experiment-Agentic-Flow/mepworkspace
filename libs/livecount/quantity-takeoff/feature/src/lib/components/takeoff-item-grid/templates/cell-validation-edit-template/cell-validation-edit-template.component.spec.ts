import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CellValidationEditTemplateComponent } from './cell-validation-edit-template.component';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { Component, Directive, Input, Pipe, PipeTransform } from '@angular/core';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxDataGridModule, DxNumberBoxComponent, DxTooltipModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { validateDevExtremeLicense } from 'devextreme-license-validator';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
validateDevExtremeLicense();
@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-cell-validation-edit-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-cell-validation-edit-template>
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

describe('CellValidationEditTemplateComponent', () => {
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
        DxTooltipModule,
        TranslocoLocaleModule,
      ],
      declarations: [
        CellValidationEditTemplateComponent,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        SvgIconComponentStub,
        MockComponent(DxNumberBoxComponent),
      ],
      providers: [
        provideTranslocoLocale(),
      ],
    }).compileComponents();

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
        cellTemplate: 'cellValidationEditTemplate',
      },
    ];

    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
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
        cellTemplate: 'cellValidationEditTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const takeoffQuantityAnnotationIconTooltip = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIconTooltip'
    ) as HTMLElement;

    expect(takeoffQuantityAnnotationIconTooltip).toBeDefined();
  }));

  it('should set read-only-cell ngClass when isReadOnly is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const cellLookupData = { cellText: 3, isReadOnly: true };
    fixture.componentInstance.extensionMethods = <QuantityTakeoffGridExtensionMethods>{
      takeoffQuantityCellLookupData: () => cellLookupData,
    };
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationEditTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const cellTemplate = fixture.debugElement.nativeElement.querySelector(
      '.takeoff-quantity-edit-template'
    ) as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('class').value).toContain('read-only-cell');
  }));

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
        },
      },
    ];
    component.columns = [
      {
        dataField: 'netVolume.value',
        name: 'netVolume',
        cellTemplate: 'cellValidationEditTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.innerText).toEqual('266.53');
  }));

  it('onDataChange() should  call setValue()', () => {
    const fixture = TestBed.createComponent(CellValidationEditTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const cellInfo: any = { value: ['1', '2', '3'], data: { sizes: ['1', '2', '3'] }, setValue: () => {} };
    const setSpy = spyOn(cellInfo, 'setValue');
    component.onDataChange({ value: 2 }, cellInfo);

    expect(setSpy).toHaveBeenCalled();
  });
});
