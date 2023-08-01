import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { QuotesAndOrdersDetailsHeaderCustomCellTemplateComponent } from './quotes-and-orders-details-header-custom-cell-template';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" headerCellTemplate="headerCustomCellTemplate"></dxi-column>
    <mep-quotes-and-orders-details-header-custom-cell-template></mep-quotes-and-orders-details-header-custom-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      manufacturer: 'Ideal industries -1',
      catalogNumber: '30-651',
      upc: '30212121651',
      description: 'Yel Wing Nut-1',
      requestQty: '10',
      requestUom: 'M',
      requestPrice: 100.79,
      responseQty: 10,
      responseUom: 'M',
      responsePrice: 110.79,
      availableDate: '01/11/2023',
      distributorUpc: '12341',
    },
  ];

  dataField = '';
  caption = '';
}

describe('HeaderCustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'manufacturer',
      caption: 'Manufacturer',
      expectField: 'manufacturerHeader',
    },
    {
      dataField: 'catalogNumber',
      caption: 'Catalog Number',
      expectField: 'catalogNumberHeader',
    },
    {
      dataField: 'upc',
      caption: 'UPC',
      expectField: 'upcHeader',
    },
    {
      dataField: 'description',
      caption: 'Description',
      expectField: 'descriptionHeader',
    },
    {
      dataField: 'requestQty',
      caption: 'Qty',
      expectField: 'requestQtyHeader',
    },
    {
      dataField: 'requestUom',
      caption: 'UOM',
      expectField: 'requestUomHeader',
    },
    {
      dataField: 'requestPrice',
      caption: 'Price ($)',
      expectField: 'requestPriceHeader',
    },
    {
      dataField: 'responseQty',
      caption: 'Qty',
      expectField: 'responseQtyHeader',
    },
    {
      dataField: 'responseUom',
      caption: 'UOM',
      expectField: 'responseUomHeader',
    },
    {
      dataField: 'responsePrice',
      caption: 'Price ($)',
      expectField: 'responsePriceHeader',
    },
    {
      dataField: 'distributorUpc',
      caption: 'UPC',
      expectField: 'distributorUpcHeader',
    },
  ];
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [QuotesAndOrdersDetailsHeaderCustomCellTemplateComponent, WrapperComponent],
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
