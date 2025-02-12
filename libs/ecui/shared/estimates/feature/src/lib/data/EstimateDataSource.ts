import { Estimate } from './Estimate'
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentHeader } from './EstimateItem'
import { WbsLink } from './WbsLink'
import { WbsItem } from './WbsItem'
import { WbsType } from './WbsType'
import { WbsHierarchy } from './WbsHierarchy';
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { CostCenter } from './CostCenter'
import { MockEstimate } from './mockestimate'
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { TwineException } from "@hcworkspace/ecui/utils-common";
import { TotalsPageItem } from './totalspageitem'
import { WbsEstimateIntersectDto } from "libs/ecui/shared/work-breakdown-structures/data-access/src/lib/models/dto/wbs-estimate-intersect"
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access"
import { WbsHierarchy as WbsHierarchyVM  } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

export class EstimateDataSourceParts {
    estimateItems: Array<EstimateItem>;
    totalsPageItems: Array<TotalsPageItem>;
    wbsHierarchies: Array<WbsHierarchyVM>;
    wbsHierarchiesMock: Array<WbsHierarchy>;
    wbsTypesMock: Array<WbsType>;
    wbsItemsMock: Array<WbsItem>;
    wbsEstimateIntersectDtos: Array<WbsEstimateIntersectDto>;
    wbsLinks: Array<WbsLink>;
    keyQuantityTypes: Array<KeyQuantityType>;    
    costTypes: Array<CostType>;
    costCenters: Array<CostCenter>;
    costItems: Array<CostItem>;

    constructor() {
        this.clear();
    }

    clear() {
      this.estimateItems = [];
      this.totalsPageItems = [];        
      this.wbsHierarchies = [];
      this.wbsTypesMock = [];
      this.wbsItemsMock = [];
      this.wbsLinks = [];
      this.keyQuantityTypes = [];
      this.costCenters = [];
      this.costTypes = [];
      this.costItems = [];

    }
}

export class EstimateDataSource {

    static getCostTypeByCode(estimate: Estimate, costTypeCode: string): CostType {

        return estimate.costTypes.firstOrDefault(ct => ct.code === costTypeCode);
    }

        static connectMockWbsParts(estimate: Estimate, parts: EstimateDataSourceParts) {
            let allWbsTypes = parts.wbsTypesMock;
    
            // The hierarchy records are mixed in with the WbsType records.  Fix that up
    
            // extract and add all the hierarchies
            allWbsTypes.forEach(wt => {
                if (!wt.parentWbsTypeId) {
                    if (wt.isOnline === undefined)
                        wt.isOnline = false;
    
                    const wbsHierarchy = new WbsHierarchy(estimate.id, wt.id, wt.name, wt.code);
                    wbsHierarchy.wbsTypeClient = wt.wbsTypeClient;
                    wbsHierarchy.clientId = wt.clientId;
                    wbsHierarchy.isOnline = wt.isOnline;
    
                    // fix buggy records
                    if (wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate && ! wbsHierarchy.isOnline)
                        wbsHierarchy.isOnline = true;
    
                    estimate.wbsHierarchies.add(wbsHierarchy);
                }
            });
    
            // strip out all the hierachies
            allWbsTypes = allWbsTypes.filter(wt => wt.parentWbsTypeId !== undefined);
    
            // fix all the top level wbsTypes to not point at the "fake" parent
            allWbsTypes.forEach(wt => {
                if (estimate.wbsHierarchies.getById(wt.parentWbsTypeId)) {
                    wt.parentWbsTypeId = undefined;
                    wt.parentWbsType = undefined;
                }
            });
    
            // fix all the wbsTypes to point at the appropriate hierarchy, if it that wbsType is part of a hierarchy
            allWbsTypes.forEach(wt => {
                if (wt.wbsHierarchyId) {
                    wt.wbsHierarchy = estimate.wbsHierarchies.getById(wt.wbsHierarchyId);
                    wt.wbsHierarchy.wbsTypes.push(wt);
    
                    if (wt.isOnline === undefined)
                        wt.isOnline = false;
    
                    // fix buggy records
                    if (wt.wbsTypeClient !== wt.wbsHierarchy.wbsTypeClient)
                        wt.wbsTypeClient = wt.wbsHierarchy.wbsTypeClient;
    
                    // fix buggy records
                    if (wt.wbsTypeClient === WbsTypeClients.estimate && ! wt.isOnline)
                        wt.isOnline = true;
                    else if (wt.isOnline !== wt.wbsHierarchy.isOnline)
                        wt.isOnline = wt.wbsHierarchy.isOnline;
                }
            });
    
            // hook up the real wbsType parents
            allWbsTypes.forEach(wt => {
                if (wt.parentWbsTypeId) {
                    wt.parentWbsType = allWbsTypes.firstOrDefault(parent => parent.id === wt.parentWbsTypeId);
                }
            });
    
            // deal with buggy old codes
            allWbsTypes.forEach((wt, index) => {
                if (wt.wbsHierarchy && ! wt.code.includes("#")) {
                    wt.code = wt.wbsHierarchy.code + "#" + (index+1).toString();
                }
            });
    
            // OK, the wbsType should be clean, add them
            allWbsTypes.forEach(wt => {
                estimate.wbsTypes.add(wt);
            });
    
            // creating unassigned records is much easier if the parent unassigned item exists before tryimng to make the children.
            // so we build a list in ancestor order to do that

            const ancestorOrder: WbsType[] = [];
            // build a list where the first items are level 0, next are level 1, then level 2, etc.
            while (ancestorOrder.length < allWbsTypes.length) {
                allWbsTypes.forEach(wtl => {
                    const wt = wtl as WbsType;
                    const addToAncestorList = !ancestorOrder.any(awt => awt === wt) &&
                        // tslint:disable-next-line: triple-equals
                        (wt.parentWbsType == undefined || ancestorOrder.any(awt => awt === wt.parentWbsType));
                    if (addToAncestorList)
                        ancestorOrder.push(wt);
                });
            }
    
            // set up the unassigned items (we also hook up the parentage)
            ancestorOrder.forEach(wt => {
                const wbsItem = WbsItem.createUnassignedWbsItem(estimate.id, estimate.getNewRecordId(), wt);
                if (wbsItem) {
                    estimate.wbsItems.add(wbsItem);
                    if (wbsItem.wbsType)
                        wbsItem.wbsType.wbsItems.add(wbsItem);
                }
            });
    
            // add the wbsItems
            parts.wbsItemsMock.forEach((wbsItem) => {
                const wbsType = estimate.wbsTypes.getById(wbsItem.wbsTypeId);
                if (wbsType)
                    wbsType.wbsItems.add(wbsItem);
    
                estimate.wbsItems.add(wbsItem);
            });
    
            // hook up the wbsItem parents
            allWbsTypes.forEach((wt) => {
                const parent = wt.parentWbsType;
                if (parent) {
                    wt.wbsItems.forEach((wi) => {
                        if (!wi.isUnassignedWbsItem && wi.parentWbsItemId && parent) {
                            wi.parentWbsItem = parent.wbsItems.getById(wi.parentWbsItemId);
                        }
                    });
                }
            });
    
            if (parts.wbsEstimateIntersectDtos) {
              parts.wbsEstimateIntersectDtos.forEach(wei => {
                let wbsItem: WbsItem;
                if (wei.wbsId)
                  wbsItem = estimate.wbsItems.getById(wei.wbsId);
                else if (wei.wbsTypeId) {
                  const wbsType = estimate.wbsTypes.getById(wei.wbsTypeId) as WbsType;
                  if (wbsType) {
                    wbsItem = wbsType.unassignedWbsItem;
                  }
                }
                
                if (wbsItem) {
                  wbsItem.copyFromWbsEstimateIntersectDto(wei); 
                }
              });
            }
    
            if ( ! estimate.info.alternateWbsTypeIds)
              estimate.info.alternateWbsTypeIds = [];
    
            if ( ! estimate.alternateWbsTypeCodes)
                estimate.alternateWbsTypeCodes = [];
    
            estimate.info.alternateWbsTypeIds.forEach(id => {
              let wbsType: WbsType;
              let wbsHierarchy = estimate.wbsHierarchies.getById(id);
    
              if (wbsHierarchy)
                wbsType = wbsHierarchy.wbsTypes.last();
              else
                wbsType = estimate.wbsTypes.getById(id);
              
              if (wbsType)
                estimate.alternateWbsTypeCodes.push(wbsType.code);
            });
        }
    


    static connectMockEstimateParts(estimate: Estimate, parts: EstimateDataSourceParts) {
        try {
            // UT may provide undef for throw to happen
            parts.estimateItems.forEach((item) => estimate.estimateItems.add(item));

            // connect parents to children
            parts.estimateItems.forEach((item: EstimateItem) => {
                estimate.connectEstimateItemToParents(item);
            });

            EstimateDataSource.connectMockWbsParts(estimate, parts);

            parts.keyQuantityTypes.forEach((keyQuantityType) => estimate.keyQuantityTypes.add(keyQuantityType));
            parts.costTypes.forEach((costType) => estimate.costTypes.add(costType));

            parts.costItems.forEach((costItem) => {
                if (!costItem.isDeleted) {
                    const costType = estimate.costTypes.getById(costItem.costTypeId);
                    if (costType)
                        costType.costItems.add(costItem);
                }
            });

            parts.estimateItems.forEach((item: EstimateItem) => {
                item.updateAlternateActivation();
                item.recalcGrandTotalAndUnitCost(item.isAssemblyHeaderOrFooter);
            });

            if (parts.wbsLinks && parts.wbsLinks.length)
                estimate.connectWbsItemsToMockEstimateItems(parts.wbsLinks);

            estimate.connectCostItemsToMockEstimateItems();
            estimate.retotalWbsItems();

        } catch (ex) {
            TwineException.logException(ex);
        }
    }

    static connectEstimatePartsMongo(estimate: Estimate, parts: EstimateDataSourceParts) {
        try {
            // TODO: Fix null ref when switching language
            parts.estimateItems?.forEach((item) => {
                if (item.id) estimate.estimateItems.add(item);
                // For strange reason, item.estimate may be invalid, so set it
                if (!item.estimate) item.estimate = estimate;
                // connect parents to children
                estimate.connectEstimateItemToParents(item);
            });

            EstimateDataSource.connectWbsParts(estimate, parts);

            parts.keyQuantityTypes.forEach((keyQuantityType) => estimate.keyQuantityTypes.add(keyQuantityType));
            parts.costTypes.forEach((costType) => estimate.costTypes.add(costType));
            parts.estimateItems.forEach((item: EstimateItem) => {
                // TODO: transitional, if these are true dtos, this is false, will resove this
                if (item.costs && Object.keys(item.costs).length) {
                    item.costItemsByCode = {};
                    // wire up correctly
                    Object.keys(item.costs).forEach(costTypeCode => {
                        const costType = parts.costTypes.firstOrDefault(ct => ct.code === costTypeCode);

                        if (costType) {
                            const costItem = new CostItem(estimate.id, estimate.getNewRecordId(true));
                            costItem.fromDto(item.costs[costTypeCode]);
                            item.costItemsByCode[costTypeCode] = costItem;
                            if (item.isNormalItem)
                              costType.costItems.add(costItem);
                            else
                              costType.initializeCostItem(costItem);
                              
                            const isGroupRow = item instanceof EstimateItemGroupRow  || item instanceof EstimateItemParentHeader;
                            costItem.repairInconsistentCalculations(isGroupRow, item.takeoffQuantityAdjusted);
                        }
                    });

                    item.costs = undefined;
                } 

                if (item.workBreakDownIds) {
                    item.loadFromWorkBreakDownIds();
                    item.workBreakDownIds = undefined;
                }

                item.updateAlternateActivation();
                item.recalcGrandTotalAndUnitCost(item.isAssemblyHeaderOrFooter);
            });

            const markupCostCodes:  string[] = [];
            parts.totalsPageItems.forEach(tpi => {
              if (tpi.isMarkup && tpi.restrictToCostTypes.length) {
                tpi.restrictToCostTypes.forEach(code => {
                  if (markupCostCodes.indexOf(code) < 0)
                    markupCostCodes.push(code);
                });
              }
            });

            const removeCostTypeIds: string[] = [];
            estimate.costTypes.forEach(ct => {
                // remove any deleted cost types that are not in use by any item or markup. In the event that an estimate uses costypes that later get 
                // deleted, the deleted cost types will be effectively active.
                if (ct.isDeleted && ct.costItems.length == 0 && markupCostCodes.indexOf(ct.code) < 0)
                    removeCostTypeIds.push (ct.id);
            });
            
            removeCostTypeIds.forEach(id => estimate.costTypes.removeById(id));

            // just curious
            const deletedCostTypesStillHere = estimate.costTypes.getAll().filter(ct => ct.isDeleted);
            if (deletedCostTypesStillHere.length) {
              let breakpoint = 0;
            }
          } catch (ex) {
            TwineException.logException(ex);
        }
    }
/*
    static connectWbsParts(estimate: Estimate, parts: EstimateDataSourceParts) {
        let allWbsTypes = parts.wbsTypes;

        // The hierarchy records are mixed in with the WbsType records.  Fix that up
        // extract and add all the hierarchies
        allWbsTypes.forEach(wt => {
            if (!wt.parentWbsTypeId) {
                if (wt.isOnline === undefined)
                    wt.isOnline = false;

                const wbsHierarchy = new WbsHierarchy(estimate.id, wt.id, wt.name, wt.code);
                wbsHierarchy.wbsTypeClient = wt.wbsTypeClient;
                wbsHierarchy.clientId = wt.clientId;
                wbsHierarchy.isOnline = wt.isOnline;

                // fix buggy records
                if (wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate && ! wbsHierarchy.isOnline)
                    wbsHierarchy.isOnline = true;

                estimate.wbsHierarchies.add(wbsHierarchy);
            }
        });

        // strip out all the hierachies
        allWbsTypes = allWbsTypes.filter(wt => wt.parentWbsTypeId !== undefined);

        // fix all the top level wbsTypes to not point at the "fake" parent
        allWbsTypes.forEach(wt => {
            if (estimate.wbsHierarchies.getById(wt.parentWbsTypeId)) {
                wt.parentWbsTypeId = undefined;
                wt.parentWbsType = undefined;
            }
        });

        // fix all the wbsTypes to point at the appropriate hierarchy, if it that wbsType is part of a hierarchy
        allWbsTypes.forEach(wt => {
            if (wt.wbsHierarchyId) {
                wt.wbsHierarchy = estimate.wbsHierarchies.getById(wt.wbsHierarchyId);
                wt.wbsHierarchy.wbsTypes.push(wt);

                if (wt.isOnline === undefined)
                    wt.isOnline = false;

                // fix buggy records
                if (wt.wbsTypeClient !== wt.wbsHierarchy.wbsTypeClient)
                    wt.wbsTypeClient = wt.wbsHierarchy.wbsTypeClient;

                // fix buggy records
                if (wt.wbsTypeClient === WbsTypeClients.estimate && ! wt.isOnline)
                    wt.isOnline = true;
                else if (wt.isOnline !== wt.wbsHierarchy.isOnline)
                    wt.isOnline = wt.wbsHierarchy.isOnline;
            }
        });

        // hook up the real wbsType parents
        allWbsTypes.forEach(wt => {
            if (wt.parentWbsTypeId) {
                wt.parentWbsType = allWbsTypes.firstOrDefault(parent => parent.id === wt.parentWbsTypeId);
            }
        });

        // deal with buggy old codes
        allWbsTypes.forEach((wt, index) => {
            if (wt.wbsHierarchy && ! wt.code.includes("#")) {
                wt.code = wt.wbsHierarchy.code + "#" + (index+1).toString();
            }
        });

        // OK, the wbsType should be clean, add them
        allWbsTypes.forEach(wt => {
            estimate.wbsTypes.add(wt);
        });

        // creating unassigned records is much easier if the parent unassigned item exists before tryimng to make the children.
        // so we build a list in ancestor order to do that
        //allWbsTypes = estimate.wbsTypes.getAll();
        const ancestorOrder: WbsType[] = [];
        // build a list where the first items are level 0, next are level 1, then level 2, etc.
        while (ancestorOrder.length < allWbsTypes.length) {
            allWbsTypes.forEach(wtl => {
                const wt = wtl as WbsType;
                const addToAncestorList = !ancestorOrder.any(awt => awt === wt) &&
                    // tslint:disable-next-line: triple-equals
                    (wt.parentWbsType == undefined || ancestorOrder.any(awt => awt === wt.parentWbsType));
                if (addToAncestorList)
                    ancestorOrder.push(wt);
            });
        }

        // set up the unassigned items (we also hook up the parentage)
        ancestorOrder.forEach(wt => {
            const wbsItem = WbsItem.createUnassignedWbsItem(estimate.id, estimate.getNewRecordId(), wt);
            if (wbsItem) {
                estimate.wbsItems.add(wbsItem);
                if (wbsItem.wbsType)
                    wbsItem.wbsType.wbsItems.add(wbsItem);
            }
        });

        // add the wbsItems
        parts.wbsItems.forEach((wbsItem) => {
            const wbsType = estimate.wbsTypes.getById(wbsItem.wbsTypeId);
            if (wbsType)
                wbsType.wbsItems.add(wbsItem);

            estimate.wbsItems.add(wbsItem);
        });

        // hook up the wbsItem parents
        allWbsTypes.forEach((wt) => {
            const parent = wt.parentWbsType;
            if (parent) {
                wt.wbsItems.forEach((wi) => {
                    if (!wi.isUnassignedWbsItem && wi.parentWbsItemId && parent) {
                        wi.parentWbsItem = parent.wbsItems.getById(wi.parentWbsItemId);
                    }
                });
            }
        });

        if (parts.wbsEstimateIntersectDtos) {
          parts.wbsEstimateIntersectDtos.forEach(wei => {
            let wbsItem: WbsItem;
            if (wei.wbsId)
              wbsItem = estimate.wbsItems.getById(wei.wbsId);
            else if (wei.wbsTypeId) {
              const wbsType = estimate.wbsTypes.getById(wei.wbsTypeId) as WbsType;
              if (wbsType) {
                wbsItem = wbsType.unassignedWbsItem;
              }
            }
            
            if (wbsItem) {
              wbsItem.copyFromWbsEstimateIntersectDto(wei); 
            }
          });
        }

        if ( ! estimate.info.alternateWbsTypeIds)
          estimate.info.alternateWbsTypeIds = [];

        if ( ! estimate.alternateWbsTypeCodes)
            estimate.alternateWbsTypeCodes = [];

        estimate.info.alternateWbsTypeIds.forEach(id => {
          let wbsType: WbsType;
          let wbsHierarchy = estimate.wbsHierarchies.getById(id);

          // if ( ! wbsHierarchy)
          //     wbsHierarchy = estimate.wbsHierarchies.firstOrDefault(wh => wh.rootWorkBreakDownTypeId === id);

          if (wbsHierarchy)
            wbsType = wbsHierarchy.wbsTypes.last();
          else
            wbsType = estimate.wbsTypes.getById(id);
          
          if (wbsType)
            estimate.alternateWbsTypeCodes.push(wbsType.code);
        });
    }
*/
    static connectWbsParts(estimate: Estimate, parts: EstimateDataSourceParts) {
        const allWbsTypesAdded: WbsType[] = [];

        parts.wbsHierarchies.forEach(wh => {
          const wbsHierarchy = new WbsHierarchy(estimate, wh.id, wh.name, wh.code);
          wbsHierarchy.defaultObjectKeys().forEach(key => {
              if (wbsHierarchy[key] === undefined && wh[key] !== undefined)
                  wbsHierarchy[key] = wh[key];
          });

          const wbsTypes: WbsType[] = [];
          wh.wbsTypes.forEach(wt => {
              const wbsType = new WbsType(estimate, wt.id, wt.name, wt.code, 0, wt.parentWbsType?.id);
              wbsType.defaultObjectKeys().forEach(key => {
                  if (wbsType[key] === undefined && wt[key] !== undefined)
                      wbsType[key] = wt[key];
              });
                  
              wbsType.wbsHierarchy = wbsHierarchy;
              
              if (wbsType.wbsTypeClient !== wbsHierarchy.wbsTypeClient)
                  wbsType.wbsTypeClient = wt.wbsHierarchy.wbsTypeClient;

              if (wbsType.clientId !== wbsHierarchy.clientId)
                  wbsType.clientId = wt.wbsHierarchy.clientId;

              wbsTypes.push(wbsType);

              wt.wbsItems.forEach(wi => {
                  const wbsItem = new WbsItem(estimate, wi.id, wi.code, wi.name, wbsType, wi.parentWbsItem?.id);
                  wbsItem.defaultObjectKeys().forEach(key => {
                      if (wbsItem[key] === undefined && wi[key] !== undefined)
                        wbsItem[key] = wi[key];
                  });  
                                
                  wbsType.wbsItems.add(wbsItem);
                  estimate.wbsItems.add(wbsItem);
              });

              estimate.wbsTypes.add(wbsType);
            });


            wbsTypes.forEach(wbsType => {
              if (wbsType.parentWbsTypeId) {
                wbsType.parentWbsType = wbsTypes.firstOrDefault(parent => parent.id === wbsType.parentWbsTypeId);
              }
            });            

            
            // hook up the wbsItem parents
            wbsTypes.forEach((wt) => {
                const parent = wt.parentWbsType;
                if (parent) {
                    wt.wbsItems.forEach((wi) => {
                        if (!wi.isUnassignedWbsItem && wi.parentWbsItemId && parent) {
                            wi.parentWbsItem = parent.wbsItems.getById(wi.parentWbsItemId);
                        }
                    });
                }
            });
            
            wbsTypes.forEach(wbsType => {
                estimate.wbsTypes.add(wbsType);
                allWbsTypesAdded.push(wbsType);
            });            

            wbsHierarchy.wbsTypes = wbsTypes;
            estimate.wbsHierarchies.add(wbsHierarchy);
        });

        // creating unassigned records is much easier if the parent unassigned item exists before tryimng to make the children.
        // so we build a list in ancestor order to do that
        //allWbsTypes = estimate.wbsTypes.getAll();
        const ancestorOrder: WbsType[] = [];
        // build a list where the first items are level 0, next are level 1, then level 2, etc.
        while (ancestorOrder.length < allWbsTypesAdded.length) {
            allWbsTypesAdded.forEach(wtl => {
                const wt = wtl as WbsType;
                const addToAncestorList = !ancestorOrder.any(awt => awt === wt) &&
                    // tslint:disable-next-line: triple-equals
                    (wt.parentWbsType == undefined || ancestorOrder.any(awt => awt === wt.parentWbsType));
                if (addToAncestorList)
                    ancestorOrder.push(wt);
            });
        }

        // set up the unassigned items (we also hook up the parentage)
        ancestorOrder.forEach(wt => {
            const wbsItem = WbsItem.createUnassignedWbsItem(estimate.id, estimate.getNewRecordId(), wt);
            if (wbsItem) {
                estimate.wbsItems.add(wbsItem);
                if (wbsItem.wbsType)
                    wbsItem.wbsType.wbsItems.add(wbsItem);
            }
        });

        if (parts.wbsEstimateIntersectDtos) {
          parts.wbsEstimateIntersectDtos.forEach(wei => {
            let wbsItem: WbsItem;
            if (wei.wbsId)
              wbsItem = estimate.wbsItems.getById(wei.wbsId);
            else if (wei.wbsTypeId) {
              const wbsType = estimate.wbsTypes.getById(wei.wbsTypeId) as WbsType;
              if (wbsType) {
                wbsItem = wbsType.unassignedWbsItem;
              }
            }
            
            if (wbsItem) {
              wbsItem.copyFromWbsEstimateIntersectDto(wei); 
            }
          });
        }

        if ( ! estimate.info.alternateWbsTypeIds)
          estimate.info.alternateWbsTypeIds = [];

        if ( ! estimate.alternateWbsTypeCodes)
            estimate.alternateWbsTypeCodes = [];

        estimate.info.alternateWbsTypeIds.forEach(id => {
          let wbsType: WbsType;
          let wbsHierarchy = estimate.wbsHierarchies.getById(id);

          if (wbsHierarchy)
            wbsType = wbsHierarchy.wbsTypes.last();
          else
            wbsType = estimate.wbsTypes.getById(id);
          
          if (wbsType)
            estimate.alternateWbsTypeCodes.push(wbsType.code);
        });
    }    

    static addEstimateItemsToEstimate(estimate: Estimate, estimateItems: EstimateItem[]) {
        // add to estimate
        estimateItems.forEach((item) => {
            if (item.id)
                estimate.estimateItems.add(item);
        });

        // connect parents to children
        estimateItems.forEach((item: EstimateItem) => {
            estimate.connectEstimateItemToParents(item);
        });

        estimateItems.forEach((item) => {
            const costs = item.costs;
            if (costs && Object.keys(item.costs).length) {
                item.costItemsByCode = {};
                // connect
                Object.keys(item.costs).forEach(costTypeCode => {
                    const costType = EstimateDataSource.getCostTypeByCode(estimate, costTypeCode);
                    if (costType) {
                        const cost = item.costs[costTypeCode];
                        const costItem = new CostItem(estimate.id, estimate.getNewRecordId(true));
                        costItem.fromDto(cost);
                        item.costItemsByCode[costTypeCode] = costItem;
                        costType.costItems.add(costItem);
                        const isGroupRow = item instanceof EstimateItemGroupRow  || item instanceof EstimateItemParentHeader;
                        costItem.repairInconsistentCalculations(isGroupRow, item.takeoffQuantityAdjusted);
                    }
                });

                item.costs = undefined;
            } else if (item.costItemsByCode) {
                // connect
                Object.keys(item.costItemsByCode).forEach(costTypeCode => {
                    const costType = EstimateDataSource.getCostTypeByCode(estimate, costTypeCode);
                    if (costType) {
                        const costItem = item.costItemsByCode[costTypeCode];

                        if (costItem) {
                            costType.costItems.add(costItem);
                        }
                    }
                });
            }

            // wire wbsItems
            if (item.workBreakDownIds) {
                item.loadFromWorkBreakDownIds();
                item.workBreakDownIds = undefined;
            }

            item.recalcGrandTotalAndUnitCost(item.isAssemblyHeaderOrFooter);
        });
    }

    static deleteEstimateItemsByIds(estimate: Estimate, ids: string[]) {
        ids.forEach(id=> {
            estimate.estimateItems.removeById(id);
        });
    }

    // TODO: When can we get rid of mock estimate?
    static buildMockEstimate(estimate: Estimate, maxItems?: number) {
        const parts = new EstimateDataSourceParts();

        try {
            const estimateId = estimate.id;

            estimate.estimateItems.clear();
            estimate.costTypes.clear();
            estimate.wbsTypes.clear();
            estimate.wbsItems.clear();

            parts.estimateItems = MockEstimate.getEstItemsMockEstimate(estimateId, maxItems);


            parts.costTypes = MockEstimate.getCostTypesMockEstimate(estimateId);
            //parts.wbsHierarchiesMock = MockEstimate.getWbsHierarchyMockEstimate(estimateId);
            parts.costItems = MockEstimate.getCostItemsMockEstimate(estimateId);
            parts.wbsItemsMock = MockEstimate.getWbsItemsMockEstimate(estimateId);
            parts.wbsTypesMock = MockEstimate.getWbsTypesMockEstimate(estimateId);
            parts.wbsLinks = MockEstimate.getWbsLinkMockEstimate(estimateId);
            this.connectMockEstimateParts(estimate, parts);
        } catch(ex) {
            TwineException.logException(ex);
        }

        estimate.estimateIsLoaded();
    }
}