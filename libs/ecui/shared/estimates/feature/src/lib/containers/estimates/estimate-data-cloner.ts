import { Guid } from 'guid-typescript';
import { EstimateItem } from '../../data/EstimateItem';
import {
  EstimateItemService, MEPEstimateDto, MEPEstimateCustomPayload,
  EstimateTotalsService,
  EstimateService
} from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  WbsItemDto, WbsItem,
  WbsHierarchy,
  WbsHierarchyDto,
  WbsTypeDto, WbsTypeClients, WbsEstimateIntersectDto,
  WbsLoadSaveService
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateItemHelper } from '../../components/estimate/helpers/EstimateItemHelper';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { EstimateChangeNotifier, EstimateDataAccess } from "../../services/EstimateDataAccess";
import { TotalsPageItem } from "../../data/totalspageitem";
import { TotalsPageItemDto } from "../../data/totalspageitemdto";
import { Estimate } from '../../data/Estimate';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { HttpErrorResponse } from '@angular/common/http';
import { cloneDeep } from 'lodash';
import { of } from 'rxjs';
import { TypeId } from '../../data/TypeId';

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
  includeItems = true;
  includeTotalsPageItems = true;
  clearQuantities = false;
  includeWbses = true;

  // Old type.code:wbs.id to new pair map
  // If needed, include parent type code in key
  private wtMap: {[key: string]: string} = {};
  private wtOldNewMap: {[key: string]: string} = {};
  private wbsOldNewMap: {[key: string]: string} = {};
  private whOldNewMap: {[key: string]: string} = {};
  // Attributes/alternate
  private attrInfos: WtInfo[];
  private alterInfo: WtInfo;
  private estimateDataAccess: EstimateDataAccess;
  private clonedEstWbsHierarchyDtos: WbsHierarchyDto[];
  private clonedEstWbsItemDtos: WbsItemDto[];

  constructor(private readonly oldEst: MEPEstimateDto,
    private readonly newMepEstimateDto: MEPEstimateDto,
    private readonly allWbsHierarchies: WbsHierarchy[],
    private readonly wbsEstimateIntersectDtos: WbsEstimateIntersectDto[],
    private readonly estimateItemDtos: EstimateItemDto[],
    private readonly totalsPageItemDtos: TotalsPageItemDto[],
    private readonly esSvc: EstimateService,
    private readonly eiSvc: EstimateItemService,
    private readonly estimateTotalsService: EstimateTotalsService,
    private readonly wbsLoadSave: WbsLoadSaveService,
    private readonly ecNotifier: EstimateChangeNotifier,
    private readonly errorHandler: (error: HttpErrorResponse, typeId: TypeId) => void,
    private readonly doneHandler: (dirty: boolean) => void) {
    const estimate = new Estimate(this.newMepEstimateDto.id);
    estimate.setMepEstimateDto(this.newMepEstimateDto);
    this.estimateDataAccess = new EstimateDataAccess(estimate, this.esSvc, this.eiSvc, this.estimateTotalsService, this.wbsLoadSave, this.ecNotifier);
    this.setupWbsDtos();    
    this.parsePayload();
  }

  private getWtInfoById(id: string) {
    for (let wbsHierarchy of this.allWbsHierarchies) {
      const wbsType = wbsHierarchy.wbsTypes.find((wt) => wt.id == id);
      if (wbsType)
        return new WtInfo(wbsType.id, wbsHierarchy.wbsTypeClient)
    }

    return undefined;    
  }  

  private parsePayload() {
    let payload = new MEPEstimateCustomPayload();
    if (this.oldEst.customPayload) {
      payload.loadFromString(this.oldEst.customPayload);
      if (payload.wbs.attributeWbsTypeIds) {
        this.attrInfos = [];
        payload.wbs.attributeWbsTypeIds.forEach(id => {
          const wtInfo = this.getWtInfoById(id);
          if (wtInfo) {
            wtInfo.newId = this.wtOldNewMap[id];
            this.attrInfos.push(wtInfo);
          }
        })
      }

      if (payload.wbs.alternateWbsTypeIds) {
        const id = payload.wbs.alternateWbsTypeIds[0];
        const wtInfo = this.getWtInfoById(id);
        if (wtInfo) {
          wtInfo.newId = this.wtOldNewMap[id];
          this.alterInfo = wtInfo;
        }
      }
    }
  }

  duplicate() {
    this.saveToServices();
  }

  private cloneEstimateItems(data: EstimateItemDto[]): EstimateItem[]  {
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

    estimateItems.forEach(ei => {
      // Replace
      ei.estimateId = this.newMepEstimateDto.id;
      // ei is source estimate's, so replace
      ei.id = Guid.create().toString();

      // Replace est wbs, eg: Level_1_10: "6e51d9dd-9f99-45df-995b-1aaaaf45dcf3" to $code: "$guid"
      if (this.clonedEstWbsHierarchyDtos.length > 0 && ei.workBreakDownIds) {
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
    });

    return estimateItems;
  }

  private updateEstimateItems(estimateItems: EstimateItem[]) {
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
  }

  private cloneTotalsPageItems(totalsPageItemDtos: TotalsPageItemDto[]): TotalsPageItem[] {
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

    return totalsPageItems;
  }
  
  private updateTotalsPageItems(totalsPageItems: TotalsPageItem[]) {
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
  }

  // these are already filtered down to the ones associated with the sourceEstimate
  private cloneIntersects(source: WbsEstimateIntersectDto[]): WbsEstimateIntersectDto[] {
    const clones: WbsEstimateIntersectDto[] = [];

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
    
    return clones;
  }

  private doneDuplicate() {
    this.doneHandler(this.updateEstClones());
  }

  // Update cloned est w/ est WBS clones
  private updateEstClones(): boolean {
    let estAttrs = this.attrInfos ? this.attrInfos.filter(wt => wt.type === WbsTypeClients.estimate) : [];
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
        payload.wbs.alternateWbsTypeIds = this.includeWbses ? [this.alterInfo.newId] : [];
      }

      this.newMepEstimateDto.customPayload = payload.toString();
      return true;
    }

    return false;
  }
  
  setupWbsDtos() {
    this.clonedEstWbsHierarchyDtos = [];
    this.clonedEstWbsItemDtos = [];
    if (this.includeWbses) {
      for (let wbsHierarchy of this.allWbsHierarchies) {
        const wbsHierarchyDto = WbsHierarchy.toDto(wbsHierarchy);
        const isThisEstClent = wbsHierarchyDto.wbsTypeClient === WbsTypeClients.estimate && wbsHierarchyDto.clientId === this.oldEst.id;
        
        if (isThisEstClent) {
          const newWbsHierarchyId = Guid.create().toString();
          const oldWbsHierarchyId = wbsHierarchy.id;
          this.whOldNewMap[oldWbsHierarchyId] = newWbsHierarchyId;        
          wbsHierarchyDto.id = newWbsHierarchyId;
          wbsHierarchyDto.clientId = this.newMepEstimateDto.id;
        
          for (let index = 0; index < wbsHierarchyDto.wbsTypes.length; ++index) {
            const newWbsTypeId = Guid.create().toString();
            const oldWbsTypeId = wbsHierarchy.wbsTypes[index].id;
            this.wtOldNewMap[oldWbsTypeId] = newWbsTypeId;        
            wbsHierarchyDto.wbsTypes[index].id = newWbsTypeId; 
          }

          this.clonedEstWbsHierarchyDtos.push(wbsHierarchyDto);

          wbsHierarchy.wbsTypes.forEach((wt) => {
            wt.wbsItems.forEach((wi) => {
              const newWbsItemId = Guid.create().toString();
              const oldWbsItemId = wi.id;
              this.wbsOldNewMap[oldWbsItemId] = newWbsItemId;
              const wbsItemDto = WbsItem.toDto(wi);
              wbsItemDto.id = newWbsItemId;
              wbsItemDto.workBreakDownTypeId = this.wtOldNewMap[wi.wbsTypeId];
              wbsItemDto.parentWorkBreakDownId = this.wbsOldNewMap[wi.parentWbsItemId];
              wbsItemDto.rootWorkBreakDownTypeId = this.whOldNewMap[wi.rootWorkBreakDownTypeId];
              this.clonedEstWbsItemDtos.push(wbsItemDto);          
            });
          });
        }
      }
    }
  }

  public saveToServices() {
    const observableHiers = this.clonedEstWbsHierarchyDtos.length ? this.wbsLoadSave.batchAddWbsHierarchies(this.clonedEstWbsHierarchyDtos) : of([] as WbsHierarchyDto[]);    
    observableHiers.subscribe({
      next: (resultWbsHierarchyDtos) => {
        if (resultWbsHierarchyDtos.length !== this.clonedEstWbsHierarchyDtos.length) {
          this.errorHandler(undefined, TypeId.WbsHierarchy);          
          this.doneDuplicate();
        } else {
          const observableItems = this.clonedEstWbsItemDtos.length ? this.wbsLoadSave.batchAddWbsItems(this.clonedEstWbsItemDtos) : of([] as WbsItemDto[]);
          observableItems.subscribe({
            next: (resultWbsItemDtos) => {
              if (resultWbsItemDtos.length !== this.clonedEstWbsItemDtos.length) {
                this.errorHandler(undefined, TypeId.WbsItem);          
                this.doneDuplicate();
              } else {              
                const wbsEstimateIntersectDtos = this.cloneIntersects(this.wbsEstimateIntersectDtos);
                const observableIntersects = wbsEstimateIntersectDtos.length ? this.wbsLoadSave.addOrUpdateWbsEstimateIntersects(wbsEstimateIntersectDtos) : of([] as WbsEstimateIntersectDto[]);
                observableIntersects.subscribe({
                  next: (resultWbsEstimateIntersectDtos) =>  {
                    if (resultWbsEstimateIntersectDtos.length !== wbsEstimateIntersectDtos.length) {
                      this.errorHandler(undefined, TypeId.WbsEstimateIntersect);          
                    } else {                        
                      if (this.totalsPageItemDtos.length) {
                        const totalsPageItems = this.cloneTotalsPageItems(this.totalsPageItemDtos);
                        this.updateTotalsPageItems(totalsPageItems);
                      }

                      if (this.estimateItemDtos.length) {
                        const estimateItems = this.cloneEstimateItems(this.estimateItemDtos);
                        this.updateEstimateItems(estimateItems);
                      }

                      this.doneDuplicate();
                    }
                  },
                  error: (error: HttpErrorResponse) => {
                    this.errorHandler(error, TypeId.WbsEstimateIntersect);
                    this.doneDuplicate();
                  }
                });
              }
            },
            error: (error: HttpErrorResponse) => {
              this.errorHandler(error, TypeId.WbsItem);
              this.doneDuplicate();
            }
          });
        }
      },
      error: (error: HttpErrorResponse) => {
        this.errorHandler(error, TypeId.WbsHierarchy);
        this.doneDuplicate();
      }
    });
  }
}