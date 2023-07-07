import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';

describe('TakeoffItemGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffItemGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure takeoff item grid columns', () => {
    const cases = [
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          name: 'itemDescription',
          dataType: "string",
          alignment: 'left',
          allowEditing: true,
          //allowSorting: true,
          allowFiltering: true,
          allowFixing: true,
         // width: '30%',
          validationRules: [{ type: 'required', message: 'caption' }],
          asyncValidationFunctions: [''],
          asyncValidationRuleData: [
            {
              data: { id: '1-1', itemDescription: 'Item 1' },
              value: 'Item 1',
            },
          ],
          asyncValidationRuleParams: [['id', 'itemDescription', 'Item 1']],
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
          name: 'itemType',
          dataType: "string",
         // width: '30%',
         // allowSorting: true,
          allowFiltering: true,
          allowFixing: true,
          customCellTemplate: {
            templateName: 'itemTypeLookupTemplate',
            component: ItemTypeCellTemplateComponent,
          },
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          switch (key) {
            case 'validationRules':
              const rules = definitions[testData.propertyName].validationRules.filter((rule) => rule.type !== 'async');
              expect(rules).toEqual(testData.expected.validationRules);
              break;

            case 'asyncValidationFunctions':
              const asyncRules = definitions[testData.propertyName].validationRules.filter(
                (rule) => rule.type === 'async'
              );
              asyncRules.forEach((asyncRule) => {
                const ruleData = testData.expected.asyncValidationRuleData[0];

                asyncRule.validationCallback(ruleData);
              });
              break;

            case 'asyncValidationRuleData':
            case 'asyncValidationRuleParams':
              break;

            default:
              expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });
    });
  });

  describe('grid columns', () => {
    let columnDefinition: TakeoffItemGridColumnDefinition;

    beforeEach(() => {
      columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    });

    it('should display the item description column', () => {
      expect(columnDefinition.itemDescription.visible).toBeTruthy();
    });

    it('should display the item type column', () => {
      expect(columnDefinition.itemType.visible).toBeTruthy();
    });
  });
});
