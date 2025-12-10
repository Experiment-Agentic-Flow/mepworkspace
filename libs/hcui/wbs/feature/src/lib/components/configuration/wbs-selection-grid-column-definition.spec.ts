import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsSelectionGridColumnDefinition } from './wbs-selection-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { MockService } from 'ng-mocks';

describe('WbsSelectionGridColumnDefinition', () => {
  let hcuiEstimatesApi: HcuiEstimatesApi;

  beforeEach(() => {
    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      get estimateWbsTreeList$() {
        return of<WorkBreakdownTree[]>([]);
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [WbsSelectionGridColumnDefinition, { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi }],
    });
  });

  describe('configure wbs selection columns', () => {
    const cases = [
      {
        propertyName: 'nodeName',
        expected: {
          dataField: 'nodeName',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'categoryName',
        expected: {
          dataField: 'treeId',
          allowGrouping: true,
          groupIndex: 0,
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

        const definitions = TestBed.inject(WbsSelectionGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('getTreeName', () => {
    [
      { name: 'Work Breakdown', translateValue: 'Work Breakdown' },
      { name: 'WorkBreakdown2', translateValue: 'System' },
      { name: 'WorkBreakdown3', translateValue: 'Phase' },
      { name: 'WorkBreakdown4', translateValue: 'Area' },
    ].forEach((testCase) => {
      it(`getTreeName should return the tree name for the given treeId is called for ${testCase.name}`, () => {
        const workBreakdownTree: WorkBreakdownTree = {
          id: 'treeId',
          name: testCase.name,
          color: 'red',
        };

        const translocoService = TestBed.inject(TranslocoService);
        jest
          .spyOn(translocoService, 'translate')
          .mockImplementation((arg) => 'workBreakdownStructure.treeNames.' + testCase.name)
          .mockReturnValue(testCase.translateValue);

        jest.spyOn(hcuiEstimatesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(of([workBreakdownTree]));

        const definitions = TestBed.inject(WbsSelectionGridColumnDefinition);
        const result = definitions.getTreeName({ treeId: 'treeId' });

        expect(result).toEqual(testCase.translateValue);
      });
    });

    it('should return default text when getTreeName is called with an non-existent treeId', () => {
      const workBreakdownTree: WorkBreakdownTree = {
        id: 'treeId',
        name: 'treeName',
        color: 'red',
      };

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Work Breakdown';
      };

      jest.spyOn(hcuiEstimatesApi, 'estimateWbsTreeList$', 'get').mockReturnValue(of([workBreakdownTree]));

      const definitions = TestBed.inject(WbsSelectionGridColumnDefinition);
      const result = definitions.getTreeName({ treeId: 'treeId2' });

      expect(result).toEqual('Work Breakdown');
    });
  });
});
