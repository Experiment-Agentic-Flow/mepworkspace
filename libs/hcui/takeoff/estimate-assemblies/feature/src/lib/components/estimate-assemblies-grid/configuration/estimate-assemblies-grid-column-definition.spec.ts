import { TestBed } from '@angular/core/testing';
import { EstimateAssemblyValidationService } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { SizeCellTemplateComponent, SizeEditCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimateAssembliesGridColumnDefinition } from './estimate-assemblies-grid-column-definition';
import { Metadata } from '@hcworkspace/takeoff/estimate/model';

describe('EstimateAssembliesGridColumnDefinition', () => {
  const estimateAssemblyValidationService = MockService(EstimateAssemblyValidationService);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EstimateAssembliesGridColumnDefinition,
        { provide: EstimateAssemblyValidationService, useFactory: () => estimateAssemblyValidationService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          validationRules: [{ type: 'required', message: 'caption' }],
          asyncValidationFunctions: ['estimateAssemblyExists'],
          asyncValidationRuleData: [
            {
              data: { itemId: 'item-id', estimateId: 'estimate-id', itemDescription: 'new-value', sizeString: '14' },
              value: 'new-value',
            },

          ],
          asyncValidationRuleParams: [['item-id', 'estimate-id', 'new-value']],
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(EstimateAssembliesGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          switch (key) {
            case 'validationRules':
              const rules = definitions[testData.propertyName].validationRules.filter((rule) => rule.type !== 'async');

              expect(rules).toEqual(testData.expected.validationRules);

              break;

            case 'asyncValidationFunctions':
              const estimateAssemblyValidationService = TestBed.inject(EstimateAssemblyValidationService);
              const asyncRules = definitions[testData.propertyName].validationRules.filter(
                (rule) => rule.type === 'async'
              );
              let asyncRuleCount = 0;

              asyncRules.forEach((asyncRule) => {
                const functionName = testData.expected.asyncValidationFunctions[asyncRuleCount];
                const functionSpy = jasmine.createSpy(functionName).and.returnValue(of({}));
                estimateAssemblyValidationService[functionName] = functionSpy;

                const ruleData = testData.expected.asyncValidationRuleData[asyncRuleCount];

                const ruleParams = testData.expected.asyncValidationRuleParams[asyncRuleCount++];

                asyncRule.validationCallback(ruleData);

                expect(functionSpy).toHaveBeenCalledWith(...ruleParams);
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

  describe('configure estimate assembly', () => {
    const cases = [
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          validationRules: [{ type: 'required', message: 'caption' }],
          asyncValidationFunctions: ['estimateAssemblyExists'],
          asyncValidationRuleData: [
            {
              data: { itemId: 'item-id', estimateId: 'estimate-id', itemDescription: '', sizeString: '14' },
              value: '',
            },
          ],
          asyncValidationRuleParams: [['item-id', 'estimate-id', 'new-value']],
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should entry in case where ItemDescription is empty`, () => {
        const estimateAssemblyValidationService = TestBed.inject(EstimateAssemblyValidationService);

        const definitions = TestBed.inject(EstimateAssembliesGridColumnDefinition);
        const asyncRules = definitions[testData.propertyName].validationRules.filter((rule) => rule.type === 'async');
        let asyncRuleCount = 0;

        asyncRules.forEach((asyncRule) => {
          const functionName = testData.expected.asyncValidationFunctions[asyncRuleCount];
          const functionSpy = jasmine.createSpy(functionName).and.returnValue(of({}));
          estimateAssemblyValidationService[functionName] = functionSpy;

          const ruleData = testData.expected.asyncValidationRuleData[asyncRuleCount];

          asyncRule.validationCallback(ruleData);
          expect(functionSpy).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('columns', () => {
    let columnDefinition: EstimateAssembliesGridColumnDefinition;

    beforeEach(() => {
      columnDefinition = TestBed.inject(EstimateAssembliesGridColumnDefinition);
    });

    it('should display the description column', () => {
      expect(columnDefinition.itemDescription.visible).toBeTruthy();
    });

    it('should CalculateDisplayValue', () => {
      const metadata = { createdDate: new Date(), lastUpdatedDate: new Date() } as Metadata;
      const rowData = { metadata: metadata };

      let resolve = (<(rowdata: any) => any>columnDefinition.createdDate.calculateDisplayValue)(rowData);
      expect(resolve instanceof Date).toBeTruthy();
      
      resolve = (<(rowdata: any) => any>columnDefinition.lastUpdatedDate.calculateDisplayValue)(rowData);
      expect(resolve instanceof Date).toBeTruthy();    
    });
  });
});
