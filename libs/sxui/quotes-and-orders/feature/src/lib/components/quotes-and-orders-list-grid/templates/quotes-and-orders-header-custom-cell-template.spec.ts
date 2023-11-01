import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { QuotesAndOrdersHeaderCustomCellTemplateComponent } from './quotes-and-orders-header-custom-cell-template';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" headerCellTemplate="headerCustomCellTemplate"></dxi-column>
    <mep-quotes-and-orders-header-custom-cell-template></mep-quotes-and-orders-header-custom-cell-template>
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

describe('HeaderCustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'requestId',
      caption: 'Request ID',
      expectField: 'requestIdHeader',
    },
    {
      dataField: 'requestType',
      caption: 'Request Type',
      expectField: 'requestTypeHeader',
    },
    {
      dataField: 'distributorBranch',
      caption: 'Distributor Branch',
      expectField: 'distributorBranchHeader',
    },
    {
      dataField: 'contractor',
      caption: 'Contractor',
      expectField: 'contractorHeader',
    },
    {
      dataField: 'needByDate',
      caption: 'Need By Date',
      expectField: 'needByDateHeader',
    },
    {
      dataField: 'shipTo',
      caption: 'Ship To',
      expectField: 'shipToHeader',
    },
    {
      dataField: 'lineCount',
      caption: 'Line Count',
      expectField: 'lineCountHeader',
    },
    {
      dataField: 'totalCost',
      caption: 'Total Cost ($)',
      expectField: 'totalCostHeader',
    },
    {
      dataField: 'submittedOn',
      caption: 'Submitted On',
      expectField: 'submittedOnHeader',
    },
    {
      dataField: 'submittedBy',
      caption: 'Submitted By',
      expectField: 'submittedByHeader',
    },
    {
      dataField: 'action',
      caption: 'Action',
      expectField: 'actionHeader',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [QuotesAndOrdersHeaderCustomCellTemplateComponent, WrapperComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display text and data-test-field value for ${testData.caption}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataField = testData.dataField;
      component.caption = testData.caption;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerText).toEqual(testData.caption);
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(testData.expectField);
    }));
  });
});
