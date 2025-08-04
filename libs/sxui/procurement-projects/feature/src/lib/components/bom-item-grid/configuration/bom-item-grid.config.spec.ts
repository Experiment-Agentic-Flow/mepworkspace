import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { ReplaySubject } from 'rxjs';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';
import { BomItemGridConfig } from './bom-item-grid.config';

describe('BomItemGridConfig', () => {
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    userIdSubject = new ReplaySubject(1);

    const bomGridColumnDefinitionStub = MockService(BomGridColumnDefinition, {
      componentId: {
        dataField: 'componentId',
      },
      manufacturerName: {
        dataField: 'manufacturerName',
      },
      catalogNumber: {
        dataField: 'catalogNumber',
      },
      description: {
        dataField: 'description',
      },
      costCode: {
        dataField: 'costCode',
      },
      commodity: {
        dataField: 'productType',
      },
      sourcePrice: {
        dataField: 'sourcePrice',
      },
      priceQuantity: {
        dataField: 'priceQuantity',
      },
      supplier: {
        dataField: 'supplierName',
      },
      supplierPrice: {
        dataField: 'supplierPrice',
      },
      lastUpdated: {
        dataField: 'lastUpdatedDate',
      },
      requiredQuantity: {
        dataField: 'requiredQuantity',
      },
      orderedQuantity: {
        dataField: 'orderedQuantity',
      },
      outstandingQuantity: {
        dataField: 'outstandingQuantity',
      },
      order: {
        dataField: 'order',
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        BomItemGridConfig,
        { provide: BomGridColumnDefinition, useFactory: () => bomGridColumnDefinitionStub }
      ],
    });
  });

  it('should provide the right columns to BOM grid', () => {
    const dataFields = [
      'componentId',
      'manufacturerName',
      'catalogNumber',
      'description',
      'productType',
      'costCode',
      'sourcePrice',
      'priceQuantity',
      'supplierName',
      'supplierPrice',
      'lastUpdatedDate',
      'requiredQuantity',
      'orderedQuantity',
      'outstandingQuantity',
      'order',
    ];
    const config = TestBed.inject(BomItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  describe('getGridOptions', () => {
    it('should return the grid options', () => {
      const gridConfig = TestBed.inject(BomItemGridConfig);
      const gridOptions = gridConfig.getGridOptions();

      expect(gridOptions).toEqual(gridConfig.options);
    });
  });
});
