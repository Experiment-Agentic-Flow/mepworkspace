import { TestBed } from '@angular/core/testing';
import {
  PriceLaborUnitCellTemplateComponent,
  SizeCellTemplateComponent,
  SizeEditCellTemplateComponent,
} from '@hcworkspace/hcui/estimate-takeoff/ui';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';

describe('CustomItemGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      isEditCustomItemsEnabled$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [CustomItemGridColumnDefinition, { provide: StateService, useFactory: () => stateServiceStub }],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: { dataField: 'catalogNumber', alignment: 'left' },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          validationRules: [
            {
              type: 'required',
              message: 'caption',
            },
          ],
        },
      },
      { propertyName: 'material', expected: { dataField: 'material', alignment: 'left' } },
      { propertyName: 'itemType', expected: { dataField: 'itemType', alignment: 'left' } },
      {
        propertyName: 'size',
        expected: {
          dataField: 'sizes',
          alignment: 'left',
          minWidth: 170,
          customCellTemplate: {
            templateName: 'sizeCellTemplate',
            component: SizeCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: 'sizeEditCellTemplate',
            component: SizeEditCellTemplateComponent,
          },
        },
      },
      { propertyName: 'manufacturer', expected: { dataField: 'manufacturer', alignment: 'left' } },
      {
        propertyName: 'price',
        expected: {
          dataField: 'unitPrice',
          alignment: 'right',
          headerCellTemplate: 'currencyHeaderCell',
          cellTemplate: 'precisionTwoCell',
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              max: 99999.0,
              message: 'caption',
            },
          ],
        },
      },
      {
        propertyName: 'labor',
        expected: {
          dataField: 'labor',
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          validationRules: [
            {
              type: 'range',
              min: 0.0,
              message: 'caption',
            },
          ],
        },
      },
      {
        propertyName: 'priceLaborUnit',
        expected: {
          dataField: 'priceLaborUnit',
          alignment: 'right',
          customCellTemplate: {
            templateName: 'priceLaborUnitTemplate',
            component: PriceLaborUnitCellTemplateComponent,
          },
          validationRules: [
            {
              type: 'range',
              min: 1,
              message: 'caption',
            },
          ],
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(CustomItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Column Allow Editing', () => {
    const cases = [
      'catalogNumber',
      'itemDescription',
      'material',
      'itemType',
      'manufacturer',
      'price',
      'labor',
      'priceLaborUnit',
      'size',
    ];
    cases.forEach((testData) => {
      it(`should enable allow editing ${testData} column based on feature flag`, () => {
        const allowEditingSubject = new Subject<boolean>();
        const stateService = TestBed.inject(StateService);
        stateService.isEditCustomItemsEnabled$ = allowEditingSubject.asObservable();

        const definitions = TestBed.inject(CustomItemGridColumnDefinition);
        allowEditingSubject.next(true);

        expect(definitions[testData].allowEditing).toBeTruthy();
      });
    });
  });
});
