import { TestBed } from '@angular/core/testing';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { EMPTY, of } from 'rxjs';
import { WbsFacade } from '../+state/wbs.facade';
import { HcuiWbsApiService } from './hcui-wbs-api.service';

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

  describe('isCreateWbsTagPopupVisible', () => {
    it('should provide initial false value for isCreateWbsTagPopupVisible', () => {
      const subject = TestBed.inject(HcuiWbsApiService);

      expect(subject.isCreateWbsTagPopupVisible()).toBe(false);
    });
  });
});
