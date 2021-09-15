import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EMPTY, of } from 'rxjs';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { WbsSelectionGridColumnDefinition } from './wbs-selection-grid-column-definition';

describe('WbsSelectionGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = {
      get estimateWbsTreeList$() {
        return EMPTY;
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        WbsSelectionGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsStateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure summary columns', () => {
    const cases = [
      {
        propertyName: 'nodeName',
        expected: {
          dataField: 'nodeName',
          allowFiltering: true,
          sortOrder: 'asc',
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
    it('getTreeName should return the tree name for the given treeId', () => {
      const workBreakdownTree: WorkBreakdownTree = {
        id: 'treeId',
        name: 'treeName',
        color: 'red',
      };

      const value = {
        treeId: 'treeId',
      };

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'caption';
      };

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of([workBreakdownTree]));

      const definitions = TestBed.inject(WbsSelectionGridColumnDefinition);
      const result = definitions.getTreeName(value);

      expect(result).toEqual('caption');
    });

    it('should return default text when getTreeName is called with an non-existent treeId', () => {
      const workBreakdownTree: WorkBreakdownTree = {
        id: 'treeId',
        name: 'treeName',
        color: 'red',
      };

      const value = {
        treeId: 'treeId2',
      };

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Work Breakdown';
      };

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'estimateWbsTreeList$').and.returnValue(of([workBreakdownTree]));

      const definitions = TestBed.inject(WbsSelectionGridColumnDefinition);
      const result = definitions.getTreeName(value);

      expect(result).toEqual('Work Breakdown');
    });
  });
});
