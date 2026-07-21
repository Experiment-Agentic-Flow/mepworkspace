import { Component, provideZoneChangeDetection } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { PriceFileProcessingHeaderCustomCellTemplateComponent } from './price-file-processing-header-custom-cell-template';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      [dataField]="dataField"
      [caption]="caption"
      headerCellTemplate="headerCustomCellTemplate"
    ></dxi-data-grid-column>
    <mep-price-file-processing-header-custom-cell-template></mep-price-file-processing-header-custom-cell-template>
  </dx-data-grid>`,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      id: '01',
      processedOn: '2020-04-30T02:15:12.356Z',
      distributorBranch: 'Distributor Branch 1',
      fileName: 'file1.jpg',
      source: 'Manual',
      totalItems: 2,
      processedItems: 5,
      processedPercentage: 0,
      status: 'Failed',
    },
  ];

  dataField = '';
  caption = '';
}

describe('HeaderCustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'processedOn',
      caption: 'Processed On',
      expectField: 'processedOnHeader',
    },
    {
      dataField: 'distributorBranch',
      caption: 'Distributor Branch',
      expectField: 'distributorBranchHeader',
    },
    {
      dataField: 'fileName',
      caption: 'FileName',
      expectField: 'fileNameHeader',
    },
    {
      dataField: 'source',
      caption: 'Source',
      expectField: 'sourceHeader',
    },
    {
      dataField: 'totalItems',
      caption: 'Total Items',
      expectField: 'totalItemsHeader',
    },
    {
      dataField: 'processedItems',
      caption: 'Processed Items',
      expectField: 'processedItemsHeader',
    },
    {
      dataField: 'processedPercentage',
      caption: 'Processed Percentage',
      expectField: 'processedPercentageHeader',
    },
    {
      dataField: 'status',
      caption: 'Status',
      expectField: 'statusHeader',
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
      declarations: [PriceFileProcessingHeaderCustomCellTemplateComponent, WrapperComponent],
      providers: [provideZoneChangeDetection()],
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
