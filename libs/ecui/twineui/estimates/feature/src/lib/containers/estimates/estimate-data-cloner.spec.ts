import { of } from 'rxjs';
import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from '@hcworkspace/ecui/estimates/data-access';
import { WbsTypeDto, WbsTypeClients, WbsDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { EstDataCloner } from './estimate-data-cloner';
import { FormatParse } from '@hcworkspace/ecui/utils-common';

describe(EstDataCloner.name, () => {
    function wtCreate(name: string, eid: string, id: number): WbsTypeDto {
        const wt = new WbsTypeDto();
        wt.id = id.toString();
        wt.name = name;
        wt.code = wt.name.toIdentifier();
        wt.clientId = eid;
        wt.wbsTypeClient = WbsTypeClients.estimate;
        return wt;
    }

    it('should work', () => {
        const eid = '1';
        let wtIdBase = 0;

        const estWt1 = wtCreate('EstWt1', eid, ++wtIdBase);
        const estWt2 = wtCreate('EstWt2', eid, ++wtIdBase);
        const estWt3 = wtCreate('EstWt3', eid, ++wtIdBase);

        const allRootWbsTypes = [estWt1, estWt2, estWt3];

        const lvl1a = wtCreate('Level 1a', eid, ++wtIdBase);
        const lvl2a = wtCreate('Level 2a', eid, ++wtIdBase);
        const lvl1b = wtCreate('Level 1b', eid, ++wtIdBase);
        const lvl1c = wtCreate('Level 1c', eid, ++wtIdBase);

        const wbs1a = new WbsDto();
        wbs1a.name = 'name1a';
        wbs1a.code = 'code1a';
        wbs1a.id = '1';
        wbs1a.workBreakDownTypeId = lvl1a.id;

        const wbs2a = new WbsDto();
        wbs2a.name = 'name2a';
        wbs2a.code = 'code2a';
        wbs2a.id = '2';
        wbs2a.workBreakDownTypeId = lvl2a.id;
        wbs2a.parentWorkBreakDownId = wbs1a.id;

        const allWbses = [wbs1a, wbs2a];

        const wbs1b = new WbsDto();
        wbs1b.name = 'name1b';
        wbs1b.code = 'code1b';
        wbs1b.id = '3';
        wbs1b.workBreakDownTypeId = lvl1b.id;

        allWbses.push(wbs1b);

        const item1 = new TakeoffServiceEstimateItemDto();
        item1.groupId = eid;
        item1.itemId = '1';

        const workBreakDownIds = {};
        workBreakDownIds[lvl2a.code] = wbs2a.id;

        item1.secondaryPayload = JSON.stringify({
            costs: {},
            workBreakDownIds: workBreakDownIds,
            _takeoffQuantity: 200
        });

        const item2 = new TakeoffServiceEstimateItemDto();
        item2.groupId = eid;
        item2.itemId = '2';

        const workBreakDownIds2 = {};
        workBreakDownIds2[lvl1b.code] = wbs1b.id;

        item2.secondaryPayload = JSON.stringify({
            costs: {},
            workBreakDownIds: workBreakDownIds2
        });

        const assmHeader = new TakeoffServiceEstimateItemDto();
        assmHeader.groupId = eid;
        assmHeader.itemId = '3';
        assmHeader.secondaryPayload = JSON.stringify({ assemblyHeaderId: '1' });

        const assmFooter = new TakeoffServiceEstimateItemDto();
        assmFooter.groupId = eid;
        assmFooter.itemId = '4';
        assmFooter.secondaryPayload = JSON.stringify({ assemblyHeaderId: '1' });

        const wtSvc = <any>{
            getWbsTypesByRootWorkBreakDownTypeId(id: string) {
                // Can't use switch or subscribe on undefined
                if (id === estWt1.id) return of([estWt1, lvl1a, lvl2a]);
                else if (id === estWt2.id) return of([estWt2, lvl1b]);
                else return of([estWt3, lvl1c]);
            },
            addHierarchy(types: WbsTypeDto[]) { return of(types); }
        };
        const wbsSvc = <any>{
            add(item: any) { return of(item); }
        };
        const eiSvc = <any>{
            // IF return undefined, UI MUST handle it properly
            getById(id: string) { return of({ auditList: [item1, assmHeader, item2, assmFooter] }); },
            batchadd(item: any) { return of(item); }
        };

        let cloner = new EstDataCloner(eid, '2', allRootWbsTypes, allWbses, wtSvc, wbsSvc, eiSvc, () => {});
        cloner.includeQuantities = false;
        expect(cloner).toBeDefined();

        cloner.duplicate();

        cloner = new EstDataCloner(eid, '2', allRootWbsTypes, allWbses, wtSvc, wbsSvc, eiSvc, () => {});
        cloner.includeItems = cloner.includeWbses = false;
        cloner.duplicate();
    });
});
