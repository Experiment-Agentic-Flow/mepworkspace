import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PriceFileProcessingCustomCellTemplateComponent } from './price-file-processing-custom-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" cellTemplate="customCellTemplate"></dxi-column>
    <mep-price-file-processing-custom-cell-template></mep-price-file-processing-custom-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      id: "01",
      processedOn: "2020-04-30T02:15:12.356Z",
      distributorBranch: "Distributor Branch 1",
      fileName: "file1.jpg",
      source: "Manual",
      totalItems: 2,
      processedItems:5,
      processedPercentage: 0,
      status: "Failed"
  },
  ];
  dataField = '';
  caption = '';
}

describe('CustomTemplateComponent', () => {
  const columnMockData = [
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
      declarations: [PriceFileProcessingCustomCellTemplateComponent, WrapperComponent],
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
