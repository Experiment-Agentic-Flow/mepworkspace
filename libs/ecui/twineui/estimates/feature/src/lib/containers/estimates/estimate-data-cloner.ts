import { Guid } from 'guid-typescript';
import { EstimateItem } from '../../data/EstimateItem';
import { 
    EstimateItemService, 
    MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto,
    TakeoffServiceEstimateItem
} from '@hcworkspace/ecui/estimates/data-access';
import { 
    WbsDto, WbsService, WbsTypeService,
    WbsTypeDto, WbsTypeClients
} from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { EstimateItemHelper } from '../../components/estimate/helpers/EstimateItemHelper';

class LevelInfo {
    constructor(public readonly source: WbsTypeDto) {}
    clone: WbsTypeDto;
    wbses: {source: WbsDto, clone: WbsDto}[] = [];
}
  
class HierInfo {
    // Est WT and its whole hierarchy
    constructor(public readonly source: WbsTypeDto, public readonly hierWts: WbsTypeDto[]) {}
    clone: WbsTypeDto;
    levels: LevelInfo[] = [];
}
  
export class EstDataCloner {
    readonly estWts: WbsTypeDto[];
    includeItems = true;
    includeQuantities = true;
    includeWbses = true;
  
    private hierInfos: HierInfo[] = [];
    // Old type.code:wbs.id to new pair map
    // If needed, include parent type code in key
    private wtMap: {[key: string]: string} = {};
    
    constructor(private readonly oldId: string, private readonly newId: string,
      private readonly allWbsTypes: WbsTypeDto[], private readonly allWbses: WbsDto[], 
      private readonly wtSvc: WbsTypeService, private readonly wbsSvc: WbsService, private readonly eiSvc: EstimateItemService,
      private readonly doneHandler: () => void) 
    {
      this.estWts = this.allWbsTypes.filter(wt => wt.wbsTypeClient === WbsTypeClients.estimate && wt.clientId === oldId);
    }
  
    // SIGH, JS is single threaded and TS has limited support w/ MT (via Worker w/ JS script)!
    duplicate() {
        // Uncomment to trace
        //console.log(`Duplicating estimate data from ${this.oldId} to ${this.newId}`)
        //console.log(`Including: items=${this.includeItems}, quantities=${this.includeQuantities}, wbses=${this.includeWbses}`)

        if (this.estWts.length) {
            this.getWtHiers();
        } else {
            this.getEstItems();
        }

        // TODO: Duplicate attributes and alternates
    }

    // In future, do it on server
    private getWtHiers() {
        //console.log("getWtHiers", this.estWts.length)
        this.getWtHier(0);
    }

    // Get Est Wbs iteratively
    private getWtHier(start: number) {
        const estWt = this.estWts[start];
        //console.log(`getWtHier: start=${start}, code=${estWt.code}, len=${this.estWts.length}`)

        this.wtSvc.getWbsTypesByRootWorkBreakDownTypeId(estWt.rootWorkBreakDownTypeId).subscribe(
            hier => {
                const hierInfo = new HierInfo(estWt, hier);
                this.hierInfos.push(hierInfo);

                if (++start < this.estWts.length) {
                    this.getWtHier(start);
                } else {
                    this.cloneWtHiers();
                }
            }
        )
    }
    
    private cloneWtHiers() {
        this.hierInfos.forEach(hierInfo => this.cloneWtHier(hierInfo));
        if (this.includeWbses)
            this.postHier(0);
        else
            this.getEstItems();
    }

    private cloneWtHier(hierInfo: HierInfo) {
        const estWt = hierInfo.source;
        let wt = new WbsTypeDto();
        wt.wbsTypeClient = estWt.wbsTypeClient;
        wt.clientId = this.newId;
    
        // Name like 'Est Wbs' must be unique inside an estimate and among system ones but not across estimates
        // So above can be duplicated as is
        wt.name = estWt.name;
        /*for (let i = 1; ; i++) {
            const name = estWt.name + '_' + i;
            if (!this.allWbsTypes.any(wt => wt.name === name)) {
                wt.name = name;
                break;
            }
        }*/
      
        wt.code = wt.name.toIdentifier();
        // Set WbsType id so that cloning its wbses knows the id
        wt.id = Guid.create().toString();
        hierInfo.clone = wt;
        //console.log("cloneWtHier")
        //console.log("estWt", estWt)
        //console.log("wt", wt)
        //console.log("hierWts", hierInfo.hierWts)
    
        // It's a hierarchy, not just one WT, that need cloned
        // 1st level needs replaced later on, and all levels' wbses need cloned
        // Level names like: Level_1_10 and Level_2_7
        for (let i = 1; i < hierInfo.hierWts.length; i++) {
            const oldLvl = hierInfo.hierWts[i];
            wt = new WbsTypeDto();
            wt.id = Guid.create().toString();
            wt.name = oldLvl.name;
            wt.code = wt.name.toIdentifier();
            wt.wbsTypeClient = estWt.wbsTypeClient;
            wt.clientId = this.newId;
    
            const lvlInfo = new LevelInfo(oldLvl);
            lvlInfo.clone = wt;
            hierInfo.levels.push(lvlInfo);
    
            // Get and clone its Wbses
            const wbses = this.allWbses.filter(wbs => wbs.workBreakDownTypeId === oldLvl.id);
            //console.log(`lvl ${i}`, hierInfo.levels.length, oldLvl.id)
            //console.log(`lvlInfo`, lvlInfo)
            //console.log(`wbses`, wbses)
    
            wbses.forEach(wbs => {
                const cloneWbs = new WbsDto();
                Object.assign(cloneWbs, wbs);
                // Reset id
                cloneWbs.id = Guid.create().toString();
                // and type id
                cloneWbs.workBreakDownTypeId = wt.id;
                // Map and add
                lvlInfo.wbses.push({source: wbs, clone: cloneWbs});
                
                if (wbs.parentWorkBreakDownId) {
                    // Reset parent WBS id. hier.length >= 3, so prev is i-2, not i-1
                    const prevLvl = hierInfo.levels[i-2];
                    const pair = prevLvl.wbses.firstOrDefault(p => p.source.id === wbs.parentWorkBreakDownId);
                    //console.log("pair", pair, prevLvl.wbses, wbs.parentWorkBreakDownId)

                    if (pair) {
                        cloneWbs.parentWorkBreakDownId = pair.clone.id;
            
                        const key = `${oldLvl.code}:${wbs.id}`;
                        const value = `${wt.code}:${cloneWbs.id}`;
                        this.wtMap[key] = value;
                        //console.log("added to wtMap", key, value)
                    }
                }
                //console.log("lvl.wbses", lvlInfo.wbses)
            });
        }
    }
  
    // Post Est Wbs iteratively
    private postHier(start: number) {
        const hierInfo = this.hierInfos[start];
        const hierToAdd: WbsTypeDto[] = [hierInfo.clone];
        hierInfo.levels.forEach(lvl => hierToAdd.push(lvl.clone));
        //console.log("postHier", start, this.wtSvc, hierToAdd)

        this.wtSvc.addHierarchy(hierToAdd).subscribe((addedHier) => {
            // Add cloned wbses
            const cloneWbses: WbsDto[] = [];
            hierInfo.levels.forEach(lvl => lvl.wbses.forEach(pair => cloneWbses.push(pair.clone)));

            if (cloneWbses.length) {
                //console.log("added hier", addedHier, cloneWbses.length)
                this.postWbs(0, cloneWbses, start);
            } else {
                if (++start < this.hierInfos.length) {
                    this.postHier(start);
                } else {
                    this.getEstItems();
                }
            }
        });
    }

    // Post Wbs iteratively
    private postWbs(start: number, cloneWbses: WbsDto[], startHier: number) {
        const wbs = cloneWbses[start];
        //console.log("postWbs", start, startHier)

        this.wbsSvc.add(wbs).subscribe(
            (cw1) => {
                //console.log("added wbs", cw1)
                if (++start < cloneWbses.length) {
                    this.postWbs(start, cloneWbses, startHier);
                } else {
                    if (++startHier < this.hierInfos.length) {
                        this.postHier(startHier);
                    } else {
                        this.getEstItems();
                    }
                }
            }
        );
    }
 
    private getEstItems() {
        if (this.includeItems)
            this.eiSvc.getByEstimateId(this.oldId).subscribe(data => this.cloneEstItems(data));
          //this.eiSvc.getById(this.oldId).subscribe(data => this.cloneEstItems(data));/*** Construct Estimate Item Service***/
       else
            this.doneDuplicate();
    }

    private cloneEstItems(data: EstimateItem[]) {
//  private cloneEstItems(data: any) {/*** Construct Estimate Item Service***/
        
        // Its auditList is defined
        const estimateItems: EstimateItem[] = [];
        EstimateItemHelper.parseEstimateItems(this.oldId, data, estimateItems);
      //EstimateItemHelper.parseEstimateItems(this.oldId, data.auditList, estimateItems);/*** Construct Estimate Item Service***/

        if (!this.includeQuantities) {
            estimateItems.forEach(ei => {
                const oldValue = ei.takeoffQuantity;
                ei.takeoffQuantity = undefined;
                ei.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), oldValue, ei.takeoffQuantity);
            });
        }
    
        //console.log("dup eis", this.wtMap)
        const dtos: TakeoffServiceEstimateItemDto[] = [];
        estimateItems.forEach(ei => {
            // Replace
            ei.estimateId = this.newId;
            // ei is source estimate's, so replace
            ei.id = Guid.create().toString();

            // Replace est wbs, eg: Level_1_10: "6e51d9dd-9f99-45df-995b-1aaaaf45dcf3" to $code: "$guid"
            if (this.estWts.length > 0 && ei.workBreakDownIds) {
                const oldCodes = Object.keys(ei.workBreakDownIds);
                if (oldCodes.length) {
                    //console.log("workBreakDownIds1", ei.workBreakDownIds)
                    // Somehow, delete ei.workBreakDownIds[key] doesn't work
                    const temp: { [wbsTypeCode: string]: string } = {};
            
                    oldCodes.forEach(oldCode => {
                        const key = `${oldCode}:${ei.workBreakDownIds[oldCode]}`;
                        if (this.wtMap.hasOwnProperty(key)) {
                            // Est Wbs, replace if includeWbses
                            if (this.includeWbses) {
                                const value = this.wtMap[key];
                                const tokens = value.split(':');
                                temp[tokens[0]] = tokens[1];
                                //console.log("replaced", key, value)
                            }
                        } else {
                            // Sys Wbs, copy
                            temp[oldCode] = ei.workBreakDownIds[oldCode];
                            //console.log("copied", key)
                        }
                    });
                    ei.workBreakDownIds = temp;
                    //console.log("workBreakDownIds2", ei.workBreakDownIds)
                }
            }

            const dto = new TakeoffServiceEstimateItemDto();
            TakeoffServiceEstimateItem.loadFromEstimateItem(dto, ei);
            dtos.push(dto);
        });

        if (dtos.length) {
            this.eiSvc.batchadd(dtos).subscribe((added) => {
                //console.log("added eis", added);
                this.doneDuplicate();
            });
        } else {
            this.doneDuplicate();
        }
    }

    private doneDuplicate() {
        this.doneHandler();
    }
}