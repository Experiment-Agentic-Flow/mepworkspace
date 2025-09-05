import { Component, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxNumberBoxComponent, DxTooltipModule } from 'devextreme-angular';
import { CountLengthEditCellTemplateComponent } from './count-length-edit-cell-template.component';
import { MockComponent } from 'ng-mocks';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TakeoffAuditTrailGridExtensionMethods } from '../../takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-extension-methods';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { provideNgReflectAttributes } from '@angular/core';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-count-length-edit-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-count-length-edit-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

@Pipe({
  name: 'translocoDecimal',
  standalone: false
})
class TranslocoDecimalStub implements PipeTransform {
  transform(value: any, ...args: any[]) {
    return value;
  }
}

@Component({
    selector: 'svg-icon', template: '',
    standalone: false
})
class SvgIconComponentStub {}


describe('CountLengthEditCellTemplateComponent', () => {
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
          }
        }),
        DxDataGridModule, DxTooltipModule
      ],
      declarations: [
        CountLengthEditCellTemplateComponent,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        TranslocoDecimalStub,
        SvgIconComponentStub,
        MockComponent(DxNumberBoxComponent),
      ],
      providers: [
        provideNgReflectAttributes()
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
        dataField: 'length',
        name: 'length',
        cellTemplate: 'countLengthEditCellTemplate',
      },
    ];

    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const annotationIcon = fixture.debugElement.nativeElement.querySelector('#annotationIcon') as HTMLDivElement;

    expect(annotationIcon).toBeDefined();
  }));

  it('should display tooltip on the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'length',
        name: 'length',
        cellTemplate: 'countLengthEditCellTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const annotationIconTooltip = fixture.debugElement.nativeElement.querySelector('#annotationIconTooltip') as HTMLElement;

    expect(annotationIconTooltip).not.toBeNull();
  }));

  it('should not display the annotation icon when showAnnotationIcon is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: false };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };
    const component = fixture.componentInstance;
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count',
        name: 'count',
        cellTemplate: 'countLengthEditCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const annotationIcon = fixture.debugElement.nativeElement.querySelector('#annotationIcon') as HTMLDivElement;

    expect(annotationIcon).toBeNull();
  }));

  it('should not display tooltip when showAnnotationIcon is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: false };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };
    const component = fixture.componentInstance;
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'length',
        name: 'length',
        cellTemplate: 'countLengthEditCellTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const annotationIconTooltip = fixture.debugElement.nativeElement.querySelector('#annotationIconTooltip') as HTMLElement;

    expect(annotationIconTooltip).toBeNull();
  }));

  it('should set read-only-cell ngClass when isReadOnly is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const cellLookupData = { cellText: 3, isReadOnly: true };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'length',
        name: 'length',
        cellTemplate: 'countLengthEditCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const cellTemplate = fixture.debugElement.nativeElement.querySelector(
      '.count-length-edit-template'
    ) as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('class').value).toContain('read-only-cell');
  }));

  it('should display the cellText when isReadOnly is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'length',
        name: 'length',
        cellTemplate: 'countLengthEditCellTemplate',
      },
    ];

    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const cellText = fixture.debugElement.nativeElement.querySelector('.cell-text') as HTMLDivElement;
    expect(cellText.innerHTML.trim()).toEqual('3');
  }));

  it('should display the cellText when isReadOnly is fasle', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const cellLookupData = { cellText: 12, isReadOnly: false };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'length',
        name: 'length',
        cellTemplate: 'countLengthEditCellTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const cellText = fixture.debugElement.nativeElement.querySelector('#unlinedCellText') as HTMLInputElement;
    expect(cellText.attributes.getNamedItem('ng-reflect-value').value).toEqual('12');
  }));
});
