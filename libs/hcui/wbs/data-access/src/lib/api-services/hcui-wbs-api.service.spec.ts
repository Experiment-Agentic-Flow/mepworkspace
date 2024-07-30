import { TestBed } from "@angular/core/testing";
import { HcuiWbsApiService } from "./hcui-wbs-api";
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from "../+state/wbs.facade";
import { of } from "rxjs";

describe('HcuiWbsApiService', () => {
    beforeEach(() => {
      const wbsFacadeStub = {
        wbsNodesList$: [],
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
        let wbsNodesList;
        subject.wbsNodesList$.subscribe((wbsNodesList) => (wbsNodesList = wbsNodesList));

        expect(wbsNodesList).toEqual(wbsNodesListExpected);
      });
    });
  });
