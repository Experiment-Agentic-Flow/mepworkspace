import { Component, Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxTooltipModule } from 'devextreme-angular';
import { CountLengthCellTemplateComponent } from './count-length-cell-template.component';
import { TakeoffAuditTrailGridExtensionMethods } from '../../takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-extension-methods';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-count-length-cell-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-count-length-cell-template>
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

describe('CountLengthCellTemplateComponent', () => {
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
        CountLengthCellTemplateComponent,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        TranslocoDecimalStub,
        SvgIconComponentStub,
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

  it('should set title with value from extensionMethods.lengthAndCountCellLookupData when no annotation icon present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: '5', isReadOnly: false, showAnnotationIcon: false };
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
        cellTemplate: 'countLengthTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('count');
    expect(cellTemplate.attributes.getNamedItem('title').value).toEqual('5');
  }));

  it('should set no title when annotation icon present', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { showAnnotationIcon: true };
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
        cellTemplate: 'countLengthTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('title').value).toEqual('');
  }));

  it('should not display the title when extensionMethods.lengthAndCountCellLookupData returns null', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: null, isReadOnly: false };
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
        cellTemplate: 'countLengthTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0'); //rowIndex
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('count');
    expect(cellTemplate.attributes.getNamedItem('title').value).toEqual('');
  }));

  it('should set `read-only-cell` ngClass when isReadOnly is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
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
        cellTemplate: 'countLengthTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.count-length-template') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('class').value).toContain('read-only-cell');
  }));

  it('should display the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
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
        cellTemplate: 'countLengthTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const annotationIcon = fixture.debugElement.nativeElement.querySelector('#annotationIcon') as HTMLDivElement;

    expect(annotationIcon).toBeDefined();
  }));

  it('should display tooltip on the annotation icon when showAnnotationIcon is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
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
        cellTemplate: 'countLengthTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const annotationIconTooltip = fixture.debugElement.nativeElement.querySelector(
      '#annotationIconTooltip'
    ) as HTMLElement;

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
        cellTemplate: 'countLengthTemplate',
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
        cellTemplate: 'countLengthTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const annotationIconTooltip = fixture.debugElement.nativeElement.querySelector(
      '#annotationIconTooltip'
    ) as HTMLElement;

    expect(annotationIconTooltip).toBeNull();
  }));

  it('should display the cellText when showAnnotationIcon is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count',
        name: 'count',
        cellTemplate: 'countLengthTemplate',
      },
    ];

    const cellLookupData = { cellText: 3, isReadOnly: true, showAnnotationIcon: true };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const cellText = fixture.debugElement.nativeElement.querySelector('.text-truncate') as HTMLDivElement;

    expect(cellText.innerHTML.trim()).toEqual('3');
  }));

  it('should display the cellText when showAnnotationIcon is false', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = {};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count',
        name: 'count',
        cellTemplate: 'countLengthTemplate',
      },
    ];

    const cellLookupData = { cellText: 12, isReadOnly: true, showAnnotationIcon: false };
    fixture.componentInstance.extensionMethods = <TakeoffAuditTrailGridExtensionMethods>{
      lengthAndCountCellLookupData: () => cellLookupData,
    };

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const cellText = fixture.debugElement.nativeElement.querySelector('#unlinkedCellText') as HTMLElement;
    expect(cellText.innerHTML.trim()).toEqual('12');
  }));
});
