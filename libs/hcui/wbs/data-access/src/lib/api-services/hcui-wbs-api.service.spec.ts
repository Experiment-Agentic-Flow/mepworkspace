import { TestBed } from '@angular/core/testing';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { HcuiWbsApiService } from './hcui-wbs-api.service';

describe('HcuiWbsApiService', () => {
  let wbsFacade: WbsFacade;
  beforeEach(() => {
    wbsFacade = MockService(WbsFacade, {
      allWbsNodes$: EMPTY,
      customerForestId$: EMPTY,
      wbsNodes$: EMPTY,
      createNodeSuccess$: EMPTY,
      lastCreatedNode$: EMPTY,
    });
    spyOnAllFunctions(wbsFacade);

    TestBed.configureTestingModule({
      providers: [HcuiWbsApiService, { provide: WbsFacade, useValue: wbsFacade }],
    });
  });

  describe('wbsNodesList$', () => {
    it('should provide the currently wbs nodes list', () => {
      const wbsNodesListExpected = [
        <WbsNode>{
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'testNodeName',
        },
      ];
      wbsFacade.wbsNodes$ = of(wbsNodesListExpected);

      const subject = TestBed.inject(HcuiWbsApiService);
      let resultWbsNodesList;
      subject.wbsNodesList$.subscribe((wbsNodesList) => (resultWbsNodesList = wbsNodesList));

      expect(resultWbsNodesList).toEqual(wbsNodesListExpected);
    });
  });

  it('should provide the currently customerForestId', () => {
    wbsFacade.customerForestId$ = of('customerForestId');

    const subject = TestBed.inject(HcuiWbsApiService);
    let resultCustomerForestId;
    subject.customerForestId$.subscribe((customerForestId) => (resultCustomerForestId = customerForestId));

    expect(resultCustomerForestId).toEqual('customerForestId');
  });

  describe('allWbsNodesList$', () => {
    it('should provide the current all wbs nodes list', () => {
      const allWbsNodesListExpected = [
        {
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'testNodeName',
        } as WbsNode,
      ];
      wbsFacade.allWbsNodes$ = of(allWbsNodesListExpected);

      const subject = TestBed.inject(HcuiWbsApiService);
      let resultAllWbsNodesList;
      subject.allWbsNodesList$.subscribe((allWbsNodesList) => (resultAllWbsNodesList = allWbsNodesList));

      expect(resultAllWbsNodesList).toEqual(allWbsNodesListExpected);
    });
  });

  describe('setSelectedTags', () => {
    it('should set the selected tags for duplicate multiple items', () => {
      const subject = TestBed.inject(HcuiWbsApiService);
      const wbsNodesExtended = [
        {
          forestId: 'testForestId',
          treeId: 'testTreeId',
          nodeName: 'testNodeName',
          id: 'testId',
          treeName: 'testTreeName',
        },
      ] as WbsNodeExtended[];

      subject.setSelectedTags(wbsNodesExtended);

      expect(wbsFacade.setSelectedTags).toHaveBeenCalledWith(wbsNodesExtended);
    });
  });

  describe('isForestTreeDataLoaded', () => {
    it('should return true if the forest tree data is loaded', () => {
      const forestId = 'testForestId';
      const treeIds = ['testTreeId'];

      const subject = TestBed.inject(HcuiWbsApiService);
      subject.isForestTreeDataLoaded(forestId, treeIds);

      expect(wbsFacade.isForestTreeDataLoaded).toHaveBeenCalledWith(forestId, treeIds);
    });
  });

  describe('createNodeSuccess$', () => {
  it('should provide the createNodeSuccess$ observable from facade', () => {
    const mockSuccessEvent = undefined;
    wbsFacade.createNodeSuccess$ = of(mockSuccessEvent);

    const subject = TestBed.inject(HcuiWbsApiService);
    let createNodeSuccessResult;
    subject.createNodeSuccess$.subscribe((success) => (createNodeSuccessResult = success));

    expect(createNodeSuccessResult).toEqual(mockSuccessEvent);
  });
});

  describe('lastCreatedNode$', () => {
    it('should provide the lastCreatedNode$ observable from facade', () => {
      const mockLastCreatedNode = {
        id: 'newNodeId',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'newTestNode'
      } as WbsNode;

      wbsFacade.lastCreatedNode$ = of(mockLastCreatedNode);

      const subject = TestBed.inject(HcuiWbsApiService);
      let lastCreatedNodeResult;
      subject.lastCreatedNode$.subscribe((node) => (lastCreatedNodeResult = node));

      expect(lastCreatedNodeResult).toEqual(mockLastCreatedNode);
    });
  });

});
