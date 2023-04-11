import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { QuotesAndOrdersCustomCellTemplateComponent } from './quotes-and-orders-custom-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" cellTemplate="customCellTemplate"></dxi-column>
    <mep-quotes-and-orders-custom-cell-template></mep-quotes-and-orders-custom-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      requestId: 'SX 761',
      requestType: 'Order',
      distributorBranch: 'Distributor Branch 1',
      contractor: 'Trade Service Distributor-1',
      needByDate: '2020-04-30T02:15:12.356Z',
      shipTo: '15092 Avenue',
      lineCount: '20',
      totalCost: '$3463.75',
      submittedOn: '2020-05-30T02:15:12.356Z',
      submittedBy: 'Melisa Glundberg',
      status: 'Approved',
    },
  ];
  dataField = '';
  caption = '';
}

describe('CustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'requestId',
      caption: 'Request ID',
      expectedText: 'SX 761',
      expectedRow: '0',
      expectField: 'requestId',
    },
    {
      dataField: 'requestType',
      caption: 'Request Type',
      expectedText: 'Order',
      expectedRow: '0',
      expectField: 'requestType',
    },
    {
      dataField: 'distributorBranch',
      caption: 'Distributor Branch',
      expectedText: 'Distributor Branch 1',
      expectedRow: '0',
      expectField: 'distributorBranch',
    },
    {
      dataField: 'contractor',
      caption: 'Contractor',
      expectedText: 'Trade Service Distributor-1',
      expectedRow: '0',
      expectField: 'contractor',
    },
    {
      dataField: 'shipTo',
      caption: 'Ship To',
      expectedText: '15092 Avenue',
      expectedRow: '0',
      expectField: 'shipTo',
    },
    {
      dataField: 'lineCount',
      caption: 'Line Count',
      expectedText: '20',
      expectedRow: '0',
      expectField: 'lineCount',
    },
    {
      dataField: 'totalCost',
      caption: 'Total Cost',
      expectedText: '$3463.75',
      expectedRow: '0',
      expectField: 'totalCost',
    },
    {
      dataField: 'submittedBy',
      caption: 'Submitted By',
      expectedText: 'Melisa Glundberg',
      expectedRow: '0',
      expectField: 'submittedBy',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [QuotesAndOrdersCustomCellTemplateComponent, WrapperComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display text, data-test-row and data-test-field value for ${testData.caption}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataField = testData.dataField;
      component.caption = testData.caption;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerText).toEqual(testData.expectedText);
      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual(testData.expectedRow);
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(testData.expectField);
    }));
  });
});
