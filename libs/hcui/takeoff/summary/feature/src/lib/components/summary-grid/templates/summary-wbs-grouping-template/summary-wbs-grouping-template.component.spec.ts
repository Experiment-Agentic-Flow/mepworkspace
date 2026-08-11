import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { SummaryWbsGroupingTemplateComponent } from './summary-wbs-grouping-template.component';

import { validateDevExtremeLicense } from 'devextreme-validator';
validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-summary-wbs-grouping-template [extensionMethods]="extensionMethods" [isGroupingApplied]="isGroupingApplied">
    </mep-summary-wbs-grouping-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}

describe('SummaryWbsGroupingTemplateComponent', () => {
  beforeEach(async () => {
    jest.resetAllMocks();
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
      ],
      declarations: [SummaryWbsGroupingTemplateComponent, WrapperComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should return displayValue of the groupingInfo', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const rowData = { workBreakdown3: 'test' };
    component.dataSource = [rowData];
    component.columns = [
      {
        dataField: 'workBreakdown3',
        cellTemplate: 'summaryWbsGroupTemplate',
      },
    ];

    const cellLookupData = { column: { dataField: 'workBreakdown3' }, displayValue: 'test', key: '1', color: '#00000' };
    fixture.componentInstance.extensionMethods = <MEPExtensionMethods>{
      loadCellLookupData: () => cellLookupData,
    };

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('#summaryWbsGrouping');
    expect(cellTemplate.textContent.trim()).toEqual('test');
  }));

  it('should set the color from cellLookupData ', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const rowData = { workBreakdown3: 'test' };
    const component = fixture.componentInstance;
    component.dataSource = [rowData];
    component.columns = [
      {
        dataField: 'workBreakdown3',
        cellTemplate: 'summaryWbsGroupTemplate',
      },
    ];

    const cellLookupData = { column: { dataField: 'workBreakdown3' }, workBreakdown3: 'test', color: 'green' };
    fixture.componentInstance.extensionMethods = <MEPExtensionMethods>{
      loadCellLookupData: () => cellLookupData,
    };

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector(
      'span[id="summaryWbsGroupingBgColor"]'
    ) as HTMLSpanElement;

    expect(cellTemplate.style.background).toEqual('green');
  }));
});
