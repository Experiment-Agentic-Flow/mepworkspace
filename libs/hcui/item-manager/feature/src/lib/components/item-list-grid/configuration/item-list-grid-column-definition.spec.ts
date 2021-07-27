import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemListGridColumnDefinition } from './item-list-grid-column-definition';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EMPTY } from 'rxjs';
import { StateService } from '../../../application-services/state.service';

describe('ItemListGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = {
      currencySymbol$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        ItemListGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure item list columns', () => {
    const cases = [
      {
        propertyName: 'id',
        expected: {
          dataField: 'id',
          sortOrder: 'asc',
          visible: false,
          allowSorting: true,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          allowEditing: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          allowEditing: false,
          sortIndex: 1,
          sortOrder: 'asc',
          allowGrouping: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'sizeString',
        expected: {
          dataField: 'sizeString',
          allowEditing: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'material',
          allowEditing: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          allowEditing: false,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          allowEditing: false,
          allowGrouping: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          allowEditing: false,
          allowGrouping: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'pricePer',
        expected: {
          dataField: 'pricePer',
          allowEditing: false,
          allowGrouping: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'quantityIs',
        expected: {
          dataField: 'quantityIs',
          allowEditing: false,
          allowGrouping: true,
          allowFiltering: true,
          width: 'auto'
        },
      },
      {
        propertyName: 'itemSource',
        expected: {
          dataField: 'itemSource',
          allowEditing: false,
          allowGrouping: true,
          allowFiltering: true,
          visible: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ItemListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
