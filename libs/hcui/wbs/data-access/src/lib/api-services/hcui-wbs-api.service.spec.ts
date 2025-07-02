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

  describe('loadNodes', () => {
    it('should load the nodes for the given trees information', () => {
      const treesInformation = [
        { forestId: 'testForestId', treeId: 'testTreeId', deletedNodes: false },
      ];

      const subject = TestBed.inject(HcuiWbsApiService);
      subject.loadNodes(treesInformation);

      expect(wbsFacade.loadNodes).toHaveBeenCalledWith(treesInformation);
    });
  });
  describe('createNodeSuccess', () => {
    it('should initialize signal with false and emit true when createNodeSuccess$ emits', async () => {
      (wbsFacade.createNodeSuccess$ as any) = of({});

      const subject = TestBed.inject(HcuiWbsApiService);

      expect(subject.createNodeSuccess()).toBe(true);
    });

    it('should initialize with false when createNodeSuccess$ has not emitted', () => {

      const subject = TestBed.inject(HcuiWbsApiService);

      expect(subject.createNodeSuccess()).toBe(false);
    });
  });

  describe('lastCreatedNode', () => {
    it('should provide the last created node', () => {

      const expectedNode: WbsNode = {
        id: 'testId',
        forestId: 'testForestId',
        treeId: 'testTreeId',
        nodeName: 'lastCreatedNode',
      };
      wbsFacade.lastCreatedNode$ = of(expectedNode);

      const subject = TestBed.inject(HcuiWbsApiService);


      expect(subject.lastCreatedNode()).toEqual(expectedNode);
    });

    it('should be undefined when lastCreatedNode$ has not emitted', () => {
      const subject = TestBed.inject(HcuiWbsApiService);

      expect(subject.lastCreatedNode()).toBeUndefined();
    });
  });

});
