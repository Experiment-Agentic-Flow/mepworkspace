import { Guid } from 'guid-typescript';
import { EstimateItem } from '../../data/EstimateItem';
import { 
    EstimateItemService, MEPEstimateDto, MEPEstimateCustomPayload,
    EstimateTotalsService
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { 
    WbsItemDto, WbsService, WbsTypeService,
    WbsTypeDto, WbsTypeClients, WbsEstimateIntersectDto
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemHelper } from '../../components/estimate/helpers/EstimateItemHelper';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { EstimateDataAccess } from "../../services/EstimateDataAccess";
import { TotalsPageItem } from "../../data/totalspageitem";
import { TotalsPageItemDto } from "../../data/totalspageitemdto";
import { Estimate } from '../../data/Estimate';

class LevelInfo {
    constructor(public readonly source: WbsTypeDto) {}
    clone: WbsTypeDto;
    wbses: {source: WbsItemDto, clone: WbsItemDto}[] = [];
} 
class HierInfo {
    // Est WT and its whole hierarchy
    constructor(public readonly source: WbsTypeDto, public readonly hierWts: WbsTypeDto[]) {}
    clone: WbsTypeDto;
    levels: LevelInfo[] = [];
}
class WtInfo {
    newId: string;
    constructor(public readonly id: string, public readonly type: WbsTypeClients) {}
}
  
export class EstDataCloner {
    readonly estWts: WbsTypeDto[];
    includeItems = true;
    includeTotalsPageItems = true;
    clearQuantities = false;
    includeWbses = true;
  
    private hierInfos: HierInfo[] = [];
    // Old type.code:wbs.id to new pair map
    // If needed, include parent type code in key
    private wtMap: {[key: string]: string} = {};
    private wtOldNewMap: {[key: string]: string} = {};
    private wbsOldNewMap: {[key: string]: string} = {};
    // Attributes/alternate
    private attrInfos: WtInfo[];
    private alterInfo: WtInfo;
    private weis: WbsEstimateIntersectDto[];
    private estimateDataAccess: EstimateDataAccess;

    constructor(private readonly oldEst: MEPEstimateDto, 
      private readonly newMepEstimateDto: MEPEstimateDto,
      private readonly allWbsTypes: WbsTypeDto[], 
      private readonly allWbses: WbsItemDto[], 
      private readonly wtSvc: WbsTypeService, 
      private readonly wbsSvc: WbsService, 
      private readonly eiSvc: EstimateItemService,
      private readonly estimateTotalsService: EstimateTotalsService,
      private readonly doneHandler: (dirty: boolean) => void) 
    {
        const estimate = new Estimate(this.newMepEstimateDto.id);
        estimate.setMepEstimateDto(this.newMepEstimateDto);
        this.estimateDataAccess = new EstimateDataAccess(estimate, undefined, this.eiSvc, this.estimateTotalsService, undefined, undefined);
      
        this.estWts = this.allWbsTypes.filter(wt => wt.wbsTypeClient === WbsTypeClients.estimate && wt.clientId === this.oldEst.id);
        this.parsePayload();
    }

    private parsePayload() {
        let payload = new MEPEstimateCustomPayload();
        if (this.oldEst.customPayload) {

            payload.loadFromString(this.oldEst.customPayload);
            if (payload.wbs.attributeWbsTypeIds) {
                this.attrInfos = [];
                payload.wbs.attributeWbsTypeIds.forEach(id => {
                    const wt = this.allWbsTypes.firstOrDefault(w => w.id === id);
                    if (wt) {
                        this.attrInfos.push(new WtInfo(wt.id, wt.wbsTypeClient));
                    }
                })
            }
            if (payload.wbs.alternateWbsTypeIds) {
                const wt = this.allWbsTypes.firstOrDefault(w => w.id === payload.wbs.alternateWbsTypeIds[0]);
                if (wt) {
                    this.alterInfo = new WtInfo(wt.id, wt.wbsTypeClient);
                    this.wbsSvc.getAllWbsEstimateIntersects(this.oldEst.id).subscribe(data => this.weis = data);
                }
            }
        }
    }
  
    // SIGH, JS is single threaded and TS has limited support w/ MT (via Worker w/ JS script)!
    duplicate() {
        // Uncomment to trace
        //console.log(`Duplicating estimate data from ${this.oldId} to ${this.newId}`)
        //console.log(`Including: items=${this.includeItems}, clearquantities=${this.clearQuantities}, wbses=${this.includeWbses}`)
        if (this.estWts.length) {
            this.getWtHiers();
        } else {
            this.getEstItems();
        }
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
                    // Done getting hiers, so clone them
                    this.cloneWtHiers();
                }
            }
        )
    }
    
    private cloneWtHiers() {
        if (this.includeWbses) {
            this.hierInfos.forEach(hierInfo => this.cloneWtHier(hierInfo));
            this.postHier(0);
        }
        else
            this.getEstItems();
    }

    private cloneWtHier(hierInfo: HierInfo) {
        const estWt = hierInfo.source;
        let wt = new WbsTypeDto();
        wt.wbsTypeClient = estWt.wbsTypeClient;
        wt.clientId = this.newMepEstimateDto.id;
    
        // Name like 'Est Wbs' must be unique inside an estimate and among system ones but not across estimates
        // So above can be duplicated as is
        wt.name = estWt.name;
      
        wt.code = wt.name.toIdentifier();
        // Set WbsType id so that cloning its wbses knows the id
        wt.id = Guid.create().toString();
        hierInfo.clone = wt;
        this.wtOldNewMap[estWt.id] = wt.id;
        //console.log("cloneWtHier")
        //console.log("estWt", estWt)
        //console.log("wt", wt)
        //console.log("hierWts", hierInfo.hierWts)

        // Hook up attrInfos and alterInfo
        if (this.attrInfos) {
            const atInfo = this.attrInfos.firstOrDefault(at => at.id === estWt.id);
            if (atInfo) {
                //console.log("hooked up attr", estWt.id, wt.id)
                atInfo.newId = wt.id;
            }
        }
        if (this.alterInfo && this.alterInfo.id === estWt.id) {
            //console.log("hooked up alter", estWt.id, wt.id);
            this.alterInfo.newId = wt.id;
        }
    
        // It's a hierarchy, not just one WT, that need cloned
        // 1st level needs replaced later on, and all levels' wbses need cloned
        // Level names like: Level_1_10 and Level_2_7
        for (let i = 1; i < hierInfo.hierWts.length; i++) {
            const oldLvl = hierInfo.hierWts[i];
            wt = new WbsTypeDto();
            wt.id = Guid.create().toString();
            this.wtOldNewMap[oldLvl.id] = wt.id;
            wt.name = oldLvl.name;
            wt.code = wt.name.toIdentifier();
            wt.wbsTypeClient = estWt.wbsTypeClient;
            wt.clientId = this.newMepEstimateDto.id;
    
            const lvlInfo = new LevelInfo(oldLvl);
            lvlInfo.clone = wt;
            hierInfo.levels.push(lvlInfo);
    
            // Get and clone its Wbses
            const wbses = this.allWbses.filter(wbs => wbs.workBreakDownTypeId === oldLvl.id);
            //console.log(`lvl ${i}`, hierInfo.levels.length, oldLvl.id)
            //console.log(`lvlInfo`, lvlInfo)
            //console.log(`wbses`, wbses)
    
            wbses.forEach(wbs => {
                const cloneWbs = new WbsItemDto();
                Object.assign(cloneWbs, wbs);
                // Reset id
                cloneWbs.id = Guid.create().toString();
                this.wbsOldNewMap[wbs.id] = cloneWbs.id;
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
            const cloneWbses: WbsItemDto[] = [];
            hierInfo.levels.forEach(lvl => {
                lvl.wbses.forEach(pair => cloneWbses.push(pair.clone));
            });

            if (cloneWbses.length) {
                //console.log("added hier", addedHier, cloneWbses.length)
                this.postWbs(0, cloneWbses, start);
            } else {
                //console.log("DW added hier", start, this.hierInfos.length)
                if (++start < this.hierInfos.length) {
                    this.postHier(start);
                } else {
                    this.getEstItems();
                }
            }
        });
    }

    // Post Wbs iteratively
    private postWbs(start: number, cloneWbses: WbsItemDto[], startHier: number) {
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
            this.eiSvc.getByEstimateId(this.oldEst.id).subscribe(data => this.cloneEstItems(data));
        else
            this.getTotalsPageItems();
    }

    private cloneEstItems(data: EstimateItem[]) {
//  private cloneEstItems(data: any) {/*** Construct Estimate Item Service***/
        // Its auditList is defined
        const estimateItems: EstimateItem[] = [];
        EstimateItemHelper.parseEstimateItems(this.oldEst.id, data, estimateItems);
      //EstimateItemHelper.parseEstimateItems(this.oldId, data.auditList, estimateItems);/*** Construct Estimate Item Service***/

        if (this.clearQuantities) {
            estimateItems.forEach(ei => {
                if (ei.takeoffQuantity) {
                  const oldValue = ei.takeoffQuantity;
                  ei.takeoffQuantity = 0;
                  ei.recalcOnFieldChange(EstimateItem.nameof("takeoffQuantity"), oldValue, ei.takeoffQuantity);
                }
            });
        }
    
        //console.log("dup eis", this.wtMap)
        //const dtos: TakeoffServiceEstimateItemDto[] = [];
        estimateItems.forEach(ei => {
            // Replace
            ei.estimateId = this.newMepEstimateDto.id;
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

            //const dto = new TakeoffServiceEstimateItemDto();
            //TakeoffServiceEstimateItem.loadFromEstimateItem(dto, ei);
            //dtos.push(dto);
        });

        if (estimateItems.length) {
          this.estimateDataAccess.noUpdatesOnAdd = true;
          try {
            this.estimateDataAccess.batchAddBegin();
            estimateItems.forEach(ei => {
                this.estimateDataAccess.addItem(ei.typeId, ei, ChangeMethod.Duplicate);
            });
          } finally {
            this.estimateDataAccess.batchAddEnd();
          }
        }

        this.getTotalsPageItems();
    }

    private getTotalsPageItems() {
      if (this.includeTotalsPageItems)
          this.estimateTotalsService.getEstimateTotalsByEstimateId(this.oldEst.id).subscribe(data => this.cloneTotalsPageItems(data));
      else
          this.doneDuplicate();
    }

    private cloneTotalsPageItems(totalsPageItemDtos: TotalsPageItemDto[]) {
      const totalsPageItems: TotalsPageItem[] = [];
      const idsMap = {};

      if (totalsPageItemDtos.length) {
        totalsPageItemDtos.forEach(totalsPageItemDto => {
          const totalsPageItem = new TotalsPageItem("", "");
          const newId = Guid.create().toString();
          const oldId = totalsPageItemDto.id;
          
          idsMap[oldId] = newId;

          totalsPageItem.fromDto(totalsPageItemDto);
          
          totalsPageItem.id = newId;
          totalsPageItem.estimateId = this.newMepEstimateDto.id;

          totalsPageItems.push(totalsPageItem);
        });
      }

      // fix up ids
      totalsPageItems.forEach(tpi => {
        const oldId = tpi.applyToMarkupsAndTotals[0];
        if (oldId) {
          const newId = idsMap[oldId];
          if (newId) {
            tpi.applyToMarkupsAndTotals[0] = newId;
          }
        }
      });

      if (totalsPageItems.length) {
        try {
            this.estimateDataAccess.batchAddBegin();
            totalsPageItems.forEach(totalsPageItem => {
            this.estimateDataAccess.addItem(totalsPageItem.typeId, totalsPageItem, ChangeMethod.Duplicate);
            });
        } finally {
            this.estimateDataAccess.batchAddEnd();
        }
      }

      this.doneDuplicate();
    }

    private cloneIntersects() {
        // Check includeWbses to include est intersects or not
        const source = this.includeWbses? 
            this.weis : 
            this.weis.filter(wei => this.alterInfo && this.alterInfo.id === wei.wbsTypeId && this.alterInfo.type === WbsTypeClients.system);
        const clones = [];

        source.forEach(wei => {
            const clone = new WbsEstimateIntersectDto();
            Object.assign(clone, wei);
            clone.id = Guid.create().toString();
            clone.estimateId = this.newMepEstimateDto.id;
            // System intersects may look missing because their WBS aren't mapped
            if (this.wtOldNewMap.hasOwnProperty(wei.wbsTypeId)) {
                clone.wbsTypeId = this.wtOldNewMap[wei.wbsTypeId];
                clone.wbsId = this.wbsOldNewMap[wei.wbsId];
            } else {
                // So just copy them
                clone.wbsTypeId = wei.wbsTypeId;
                clone.wbsId = wei.wbsId;
            }
            clones.push(clone);
        });
        if (clones.length > 0) {
            this.wbsSvc.addOrUpdateWbsEstimateIntersects(clones).subscribe(() => {});
        }
    }

    private doneDuplicate() {
        if (this.weis && this.weis.length > 0) {
            this.cloneIntersects();
        }
        this.doneHandler(this.updateEstClones());
    }

    // Update cloned est w/ est WBS clones
    private updateEstClones(): boolean {
        let estAttrs = this.attrInfos? this.attrInfos.filter(wt => wt.type === WbsTypeClients.estimate) : [];
        let hasEstAlter = this.alterInfo && this.alterInfo.type === WbsTypeClients.estimate;
        
        // Include est attrs/alter if true
        if (this.includeWbses) {
            estAttrs = estAttrs.filter(wt => wt.newId !== undefined);
            if (hasEstAlter) {
                hasEstAlter = hasEstAlter && this.alterInfo.newId !== undefined;
            }
        }
        
        if (estAttrs.length > 0 || hasEstAlter) {
            const payload = new MEPEstimateCustomPayload();
            
            payload.loadFromString(this.newMepEstimateDto.customPayload);
            
            if (estAttrs.length > 0) {
                estAttrs.forEach(ea => {
                    payload.wbs.attributeWbsTypeIds.findAndRemove(id => id === ea.id);
                    if (this.includeWbses) {
                        payload.wbs.attributeWbsTypeIds.push(ea.newId);
                    }
                });
            }
            if (hasEstAlter) {
                payload.wbs.alternateWbsTypeIds = this.includeWbses? [this.alterInfo.newId] : [];
            }
            
            this.newMepEstimateDto.customPayload = payload.toString();
            return true;
        }
        return false;
    }
}