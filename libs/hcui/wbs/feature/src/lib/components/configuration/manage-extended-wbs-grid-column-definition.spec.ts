import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { ManageExtendedWbsGridColumnDefinition } from './manage-extended-wbs-grid-column-definition';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { ManageExtendedWbsCellTemplateComponent } from '../templates/manage-extended-wbs-cell-template/manage-extended-wbs-cell-template.component';
import { ManageExtendedGroupingCellTemplateComponent } from '../templates/manage-extended-grouping-cell-template/manage-extended-grouping-cell-template.component';

describe('ManageExtendedWbsGridColumnDefinition', () => {
  const wbsStateServiceStub = {
    get estimateWbsTreeList$() {
      return of([]);
    },
  };

  beforeEach(() => {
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
      providers: [
        ManageExtendedWbsGridColumnDefinition,
        { provide: WbsStateService, useFactory: () => wbsStateServiceStub },
      ],
    });
  });

  [
    { name: 'Work Breakdown', translateValue: 'Work Breakdown' },
    { name: 'WorkBreakdown2', translateValue: 'System' },
    { name: 'WorkBreakdown3', translateValue: 'Phase' },
    { name: 'WorkBreakdown4', translateValue: 'Area' },
  ].forEach((testCase) => {
    it(`should return the translated name of tree when getTreeName() is called for ${testCase.name}`, () => {
      const wbsTreeList = [
        <WorkBreakdownTree>{
          color: 'red',
          id: 'treeId',
          name: testCase.name,
        },
      ];

      const wbsNode: WbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'treeId',
        forestId: 'customerForestId',
        deleted: false,
      };

      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((arg) => 'workBreakdownStructure.tagName')
        .mockReturnValue('Tag Name')
        .mockImplementation((arg) => 'workBreakdownStructure.treeNames.' + testCase.name)
        .mockReturnValue(testCase.translateValue);

      const stateServiceStub = TestBed.inject(WbsStateService);
      jest.spyOn(stateServiceStub, 'estimateWbsTreeList$', 'get').mockReturnValue(of(wbsTreeList));
      const definitions = TestBed.inject(ManageExtendedWbsGridColumnDefinition);

      const result = definitions.getTreeName(wbsNode);

      expect(definitions.wbsTreeList).toEqual(wbsTreeList);
      expect(result).toEqual(testCase.translateValue);
    });
  });

  it('should return default text name when getTreeName() is called with an non-existent treeId', () => {
    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId2',
        name: 'WorkBreakdown',
      },
    ];

    const wbsNode: WbsNode = {
      id: 'id',
      nodeName: 'nodeName',
      treeId: 'treeId',
      forestId: 'customerForestId',
      deleted: false,
    };

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'Work Breakdown';
    };

    const stateServiceStub = TestBed.inject(WbsStateService);
    jest.spyOn(stateServiceStub, 'estimateWbsTreeList$', 'get').mockReturnValue(of(wbsTreeList));
    const definitions = TestBed.inject(ManageExtendedWbsGridColumnDefinition);

    const result = definitions.getTreeName(wbsNode);

    expect(definitions.wbsTreeList).toEqual(wbsTreeList);
    expect(result).toEqual('Work Breakdown');
  });

  describe('configure wbs extended grid columns', () => {
    [
      {
        propertyName: 'tagName',
        expected: {
          dataField: 'nodeName',
          allowEditing: true,
          sortOrder: 'asc',
          cssClass: 'read-only-cell',
          caption: 'caption',
          customCellTemplate: {
            templateName: 'manageExtendedWbsCellTemplate',
            component: ManageExtendedWbsCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'category',
        expected: {
          dataField: 'treeId',
          visible: false,
          allowFiltering: true,
          allowGrouping: true,
          groupIndex: 0,
          sortOrder: 'asc',
          customGroupCellTemplate: {
            templateName: 'customGroupCellTemplate',
            component: ManageExtendedGroupingCellTemplateComponent,
          },
        },
      },
    ].forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ManageExtendedWbsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
