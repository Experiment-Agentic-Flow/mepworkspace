import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { ManageGridColumnDefinition } from './manage-grid-column-definition';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';

describe('ManageGridColumnDefinition', () => {
    const wbsStateServiceStub = {
        get estimateWbsTreeList$() {
          return of([]);
        },
      };
  
    let wbsNode: WbsNode = {
        id: 'id',
        nodeName: 'nodeName',
        treeId: 'treeId',
        forestId: 'customerForestId',
        deleted: false,
      };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        ManageGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsStateService, useFactory: () => wbsStateServiceStub },
      ],
    });
  });

  it('should return the name of tree when getTreeName() is called', () => {
    const wbsTreeList = [
      <WorkBreakdownTree>{
        color: 'red',
        id: 'treeId',
        name: 'WorkBreakdown'
      }
    ];
    const stateServiceStub = TestBed.inject(WbsStateService);
    spyOnProperty(stateServiceStub, 'estimateWbsTreeList$').and.returnValue(of(wbsTreeList));
    const definitions = TestBed.inject(ManageGridColumnDefinition);

    const result = definitions.getTreeName(wbsNode)

    expect(definitions.wbsTreeList).toEqual(wbsTreeList);
    expect(result).toEqual(wbsTreeList[0].name);
  });
});
