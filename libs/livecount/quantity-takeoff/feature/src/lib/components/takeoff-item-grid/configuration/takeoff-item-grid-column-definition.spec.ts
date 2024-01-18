import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import { customItemTypeGroupingTemplateComponent } from '../templates/custom-group-template/custom-item-type-group-template.component';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';

describe('TakeoffItemGridColumnDefinition', () => {
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      getAllDocumentNames: () => {},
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
        TakeoffItemGridColumnDefinition,
        { provide: StateService, useFactory: () => stateService },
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
          dataType: 'string',
          alignment: 'left',
          allowEditing: true,
          allowFiltering: true,
          allowFixing: true,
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
          dataType: 'string',
          allowFiltering: true,
          allowFixing: true,
          allowEditing: true,
          allowGrouping: true,
          customEditCellTemplate: {
            templateName: 'itemTypeLookupTemplate',
            component: ItemTypeCellTemplateComponent,
          },
          customGroupCellTemplate: {
            templateName: 'customItemTypeGroupCellTemplate',
            component: customItemTypeGroupingTemplateComponent,
          },
        },
      },
      {
        propertyName: 'documentName',
        expected: {
          dataField: 'instanceId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: true,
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

    it('should display the document name column', () => {
      expect(columnDefinition.documentName.visible).toBeTruthy();
    });

    it('should return the translated value for the item type', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Curtain Wall';
      };
      const result = columnDefinition.itemTypeDisplayValue({ value: 'curtainWall' });

      expect(result).toEqual('Curtain Wall');
    });

    it('should not throw error, instead should return empty string, if the value for the item type n is undefined or numeric', () => {
      const result = columnDefinition.itemTypeDisplayValue({ value: 1 });
      expect(result).toEqual('');
    });

    it('should return the document name', () => {
      stateService.getAllDocumentNames = () => {
        return [{ id: '1-1', name: 'Document 1' }];
      };
      const result = columnDefinition.getDocumentName({
        instanceId: '1-1',
      });
      expect(result).toEqual('Document 1');
    });

    it('should return the document name filter expression with multiple file id', () => {
      stateService.getAllDocumentNames = () => {
        return [
          { id: '1-1', name: 'Document 1' },
          { id: '1-2', name: 'Document 1 2' },
        ];
      };
      const result = columnDefinition.documentNameFilterExpression('Document 1');
      expect(result).toEqual([['instanceId', '=', '1-1'], 'or', ['instanceId', '=', '1-2']]);
    });
  });
});
