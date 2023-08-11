import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { OrderTotalCostCellTemplateComponent } from './order-total-cost-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" cellTemplate="orderTotalCostCellTemplate"></dxi-column>
    <order-total-cost-cell-template></order-total-cost-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      po: 'SX 761',
      type: 'Order',
      supplier: 'Trimble Dev Testing - Distributor 3',
      projectName: 'Project 2023',
      needByDate: '2020-04-30T02:15:12.356Z',
      lastModified: '2020-04-30T02:15:12.356Z',
      totalOrderAmount: '15092',
      lineCount: '20',
      totalCost: '3463',
      totalOfItems: '5999',
      erpSyncStatus: '',
      status: 'Submitted'
    },
  ];
  dataField = '';
  caption = '';
}

describe('OrderTotalCostCellTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'totalCost',
      caption: 'Total Cost',
      expectedText: '3,463',
      expectedRow: '0',
      expectField: 'totalCost',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [OrderTotalCostCellTemplateComponent, WrapperComponent],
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
