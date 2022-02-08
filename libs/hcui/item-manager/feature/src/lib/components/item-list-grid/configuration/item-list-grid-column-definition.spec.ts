import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemListGridColumnDefinition } from './item-list-grid-column-definition';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemListQuantityIsCellTemplateComponent } from '../templates/item-list-quantity-is-cell-template.component';
import { MockService } from 'ng-mocks';
import { StateService } from '../../../application-services/state.service';
import { EMPTY, of } from 'rxjs';

describe('ItemListGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      priceAndLaborUnitFeatureEnabled$: EMPTY,
    });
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
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          allowEditing: false,
          sortIndex: 1,
          sortOrder: 'asc',
        },
      },
      {
        propertyName: 'sizeString',
        expected: {
          dataField: 'sizeString',
          allowEditing: false,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'material',
          allowEditing: false,
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          allowEditing: false,
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
          allowEditing: false,
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          allowEditing: false,
        },
      },
      {
        propertyName: 'pricePer',
        expected: {
          dataField: 'pricePer',
          allowEditing: false,
        },
      },
      {
        propertyName: 'priceUnit',
        expected: {
          dataField: 'priceQuantity',
          allowEditing: false,
          alignment: 'right',
        },
      },
      {
        propertyName: 'laborUnit',
        expected: {
          dataField: 'laborQuantity',
          allowEditing: false,
          alignment: 'right',
        },
      },
      {
        propertyName: 'quantityIs',
        expected: {
          dataField: 'quantityIs',
          customCellTemplate: {
            templateName: 'itemListQuantityIsTemplate',
            component: ItemListQuantityIsCellTemplateComponent,
          },
          allowEditing: false,
          width: 'auto',
        },
      },
      {
        propertyName: 'itemSource',
        expected: {
          dataField: 'itemSource',
          allowEditing: false,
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

  describe('Price and labor unit feature flag is enabled', () => {
    let columnDefinition: ItemListGridColumnDefinition;

    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.priceAndLaborUnitFeatureEnabled$ = of(true);
      columnDefinition = TestBed.inject(ItemListGridColumnDefinition);
    });

    it('should not display pricePer column', () => {
      expect(columnDefinition.pricePer.visible).toBeFalsy();
    });

    it('should display priceUnit column', () => {
      expect(columnDefinition.priceUnit.visible).toBeTruthy();
    });

    it('should display laborUnit column', () => {
      expect(columnDefinition.laborUnit.visible).toBeTruthy();
    });
  });

  describe('Price and labor unit feature flag is not enabled', () => {
    let columnDefinition: ItemListGridColumnDefinition;

    beforeEach(() => {
      const stateService = TestBed.inject(StateService);
      stateService.priceAndLaborUnitFeatureEnabled$ = of(false);
      columnDefinition = TestBed.inject(ItemListGridColumnDefinition);
    });

    it('should not display pricePer column', () => {
      expect(columnDefinition.pricePer.visible).toBeTruthy();
    });

    it('should display priceUnit column', () => {
      expect(columnDefinition.priceUnit.visible).toBeFalsy();
    });

    it('should display laborUnit column', () => {
      expect(columnDefinition.laborUnit.visible).toBeFalsy();
    });
  });
});
