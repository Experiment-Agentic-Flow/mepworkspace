import { TestBed } from '@angular/core/testing';
import { HcuiWbsApiService } from './hcui-wbs-api.service';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '../+state/wbs.facade';
import { EMPTY, of } from 'rxjs';

describe('HcuiWbsApiService', () => {
  beforeEach(() => {
    const wbsFacadeStub = {
      wbsNodesList$: [],
      customerForestId$: EMPTY,
      allWbsNodes$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [HcuiWbsApiService, { provide: WbsFacade, useValue: wbsFacadeStub }],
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
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.wbsNodes$ = of(wbsNodesListExpected);

      const subject = TestBed.inject(HcuiWbsApiService);
      let resultWbsNodesList;
      subject.wbsNodesList$.subscribe((wbsNodesList) => (resultWbsNodesList = wbsNodesList));

      expect(resultWbsNodesList).toEqual(wbsNodesListExpected);
    });
  });

  it('should provide the currently customerForestId', () => {
    const wbsFacade = TestBed.inject(WbsFacade);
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
      const wbsFacade = TestBed.inject(WbsFacade);
      wbsFacade.allWbsNodes$ = of(allWbsNodesListExpected);

      const subject = TestBed.inject(HcuiWbsApiService);
      let resultAllWbsNodesList;
      subject.allWbsNodesList$.subscribe((allWbsNodesList) => (resultAllWbsNodesList = allWbsNodesList));

      expect(resultAllWbsNodesList).toEqual(allWbsNodesListExpected);
    });
  });

  describe('sortTagsByNodeName', () => {
    it('should sort the tags by node name alphabetically and logically', () => {
      const wbsNodes = [
        { nodeName: 'test' } as WbsNode,
        { nodeName: 'Test' } as WbsNode,
        { nodeName: 'test 12' } as WbsNode,
        { nodeName: 'a     b    c    f' } as WbsNode,
        { nodeName: 'test 14' } as WbsNode,
        { nodeName: 'test 1' } as WbsNode,
        { nodeName: 'a  b    c    d  e' } as WbsNode,
      ];
      const expectedWbsNodes = [
        { nodeName: 'a  b    c    d  e' } as WbsNode,
        { nodeName: 'a     b    c    f' } as WbsNode,
        { nodeName: 'test' } as WbsNode,
        { nodeName: 'Test' } as WbsNode,
        { nodeName: 'test 1' } as WbsNode,
        { nodeName: 'test 12' } as WbsNode,
        { nodeName: 'test 14' } as WbsNode,
      ];
      const subject = TestBed.inject(HcuiWbsApiService);

      subject.sortTagsByNodeName(wbsNodes);

      expect(wbsNodes).toEqual(expectedWbsNodes);
    });

    it('should sort alphabetically and put null values at the end of the list', () => {
      const wbsNodes = [
        { nodeName: 'test' } as WbsNode,
        { nodeName: null } as WbsNode,
        { nodeName: 'Test' } as WbsNode,
        { nodeName: 'test 14' } as WbsNode,
        { nodeName: 'test 1' } as WbsNode,
      ];
      const expectedWbsNodes = [
        { nodeName: 'test' } as WbsNode,
        { nodeName: 'Test' } as WbsNode,
        { nodeName: 'test 1' } as WbsNode,
        { nodeName: 'test 14' } as WbsNode,
        { nodeName: null } as WbsNode,
      ];
      const subject = TestBed.inject(HcuiWbsApiService);

      subject.sortTagsByNodeName(wbsNodes);

      expect(wbsNodes).toEqual(expectedWbsNodes);
    });

    it('should sort alphabetically and put undefined values at the end of the list', () => {
      const wbsNodes = [
        { nodeName: 'test' } as WbsNode,
        { nodeName: undefined } as WbsNode,
        { nodeName: 'Test' } as WbsNode,
        { nodeName: 'test 14' } as WbsNode,
        { nodeName: 'test 1' } as WbsNode,
      ];
      const expectedWbsNodes = [
        { nodeName: 'test' } as WbsNode,
        { nodeName: 'Test' } as WbsNode,
        { nodeName: 'test 1' } as WbsNode,
        { nodeName: 'test 14' } as WbsNode,
        { nodeName: undefined } as WbsNode,
      ];
      const subject = TestBed.inject(HcuiWbsApiService);

      subject.sortTagsByNodeName(wbsNodes);

      expect(wbsNodes).toEqual(expectedWbsNodes);
    });
  });
});
