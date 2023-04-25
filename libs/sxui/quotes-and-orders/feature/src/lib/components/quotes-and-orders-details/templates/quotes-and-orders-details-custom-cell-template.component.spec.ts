import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { QuotesAndOrdersDetailsCustomCellTemplateComponent } from './quotes-and-orders-details-custom-cell-template.component';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" cellTemplate="customCellTemplate"></dxi-column>
    <mep-quotes-and-orders-details-custom-cell-template></mep-quotes-and-orders-details-custom-cell-template>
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
      requestPrice: 100,
      responseQty: 10,
      responseUom: 'M',
      responsePrice: 110,
      availableDate: '01/11/2023',
      distributorUpc: '12341',
    },
  ];
  dataField = '';
  caption = '';
}

describe('CustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'manufacturer',
      caption: 'Manufacturer',
      expectedText: 'Ideal industries -1',
      expectedRow: '0',
      expectField: 'manufacturer',
    },
    {
      dataField: 'catalogNumber',
      caption: 'Catalog Number',
      expectedText: '30-651',
      expectedRow: '0',
      expectField: 'catalogNumber',
    },
    {
      dataField: 'upc',
      caption: 'UPC',
      expectedText: '30212121651',
      expectedRow: '0',
      expectField: 'upc',
    },
    {
      dataField: 'description',
      caption: 'Description',
      expectedText: 'Yel Wing Nut-1',
      expectedRow: '0',
      expectField: 'description',
    },
    {
      dataField: 'requestQty',
      caption: 'Qty',
      expectedText: '10',
      expectedRow: '0',
      expectField: 'requestQty',
    },
    {
      dataField: 'requestUom',
      caption: 'UOM',
      expectedText: 'M',
      expectedRow: '0',
      expectField: 'requestUom',
    },
    {
      dataField: 'requestPrice',
      caption: 'Price',
      expectedText: '$100',
      expectedRow: '0',
      expectField: 'requestPrice',
    },
    {
      dataField: 'responseQty',
      caption: 'Qty',
      expectedText: '10',
      expectedRow: '0',
      expectField: 'responseQty',
    },
    {
      dataField: 'responseUom',
      caption: 'UOM',
      expectedText: 'M',
      expectedRow: '0',
      expectField: 'responseUom',
    },
    {
      dataField: 'responsePrice',
      caption: 'Price',
      expectedText: '$110',
      expectedRow: '0',
      expectField: 'responsePrice',
    },
    {
      dataField: 'distributorUpc',
      caption: 'UPC',
      expectedText: '12341',
      expectedRow: '0',
      expectField: 'distributorUpc',
    },
  ];

  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxDataGridModule, DxTemplateModule],
      declarations: [QuotesAndOrdersDetailsCustomCellTemplateComponent, WrapperComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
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

describe('QuotesAndOrdersDetailsCustomCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };

  const cellMockData = [
    {
      dataField: 'requestPrice',
      text: '100',
      expectedText: '$100',
    },
    {
      dataField: 'responseUom',
      text: 'M',
      expectedText: 'M',
    },
    {
      dataField: 'responsePrice',
      text: '110',
      expectedText: '$110',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [QuotesAndOrdersDetailsCustomCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('getCellValue', () => {
    cellMockData.forEach((testData) => {
      it(`should call the method getCellValue`, () => {
        const fixture = TestBed.createComponent(QuotesAndOrdersDetailsCustomCellTemplateComponent);
        const component = fixture.componentInstance;
        const result = component.getCellValue(testData.dataField, testData.text);
        expect(result).toEqual(testData.expectedText);
      });
    });
  });
});
