import { TestBed } from '@angular/core/testing';
import {
  MeasureTypeCellTemplateComponent,
  PriceLaborUnitCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoService } from '@ngneat/transloco';
import { TakeoffItemToReplaceGridColumnDefinition } from './takeoff-item-to-replace-grid-column-definition';

describe('TakeoffItemToReplaceGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffItemToReplaceGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  describe('configure Takeoff Item To Replace columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          alignment: 'left',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          width: 300,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizeString',
          cellTemplate: 'defaultCell',
          headerCellTemplate: 'defaultHeaderCell',
          alignment: 'left',
        },
      },
      {
        propertyName: 'itemIs',
        expected: {
          dataField: 'measureType',
          alignment: 'left',
          headerCellTemplate: 'defaultHeaderCell',
          customCellTemplate: {
            templateName: 'measureTypeTemplate',
            component: MeasureTypeCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          alignment: 'left',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'defaultCell',
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          alignment: 'left',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'defaultCell',
        },
      },
      {
        propertyName: 'price',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          headerCellTemplate: 'currencyHeaderCell',
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          headerCellTemplate: 'defaultHeaderCell',
          cellTemplate: 'precisionThreeCell',
        },
      },
      {
        propertyName: 'pricePerUnit',
        expected: {
          dataField: 'priceLaborUnit',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'priceLaborUnitTemplate',
            component: PriceLaborUnitCellTemplateComponent,
          },
          headerCellTemplate: 'defaultHeaderCell',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(TakeoffItemToReplaceGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
