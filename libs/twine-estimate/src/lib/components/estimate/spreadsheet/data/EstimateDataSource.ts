import { TypeId } from './TypeId'
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { WbsLink } from './WbsLink'
import { WbsItem } from './WbsItem'
import { WbsType } from './WbsType'
//import { WbsTypeLike as WbsType} from './WbsLike'

import { WbsTypeFlags } from './WbsTypeFlags'
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { CostCenter } from './CostCenter'
import { EstimateFieldsLoader } from './EstimateFieldsLoader';

//import { TemplateFieldInfo, FieldsLoader } from '../field/FieldInfo'
import { MockEstimate } from './mockestimate'
import { TwineException } from '../services/TwineException'
//import { HttpClient } from '@angular/common/http'
import { Undefined } from '../util/undefined';
import { CostTypeTemplates } from "@hcworkspace/twine-libraries";

export class EstimateDataSourceParts {
    estimateItems: Array<EstimateItem>;
    wbsTypes: Array<WbsType>;
    systemWbsTypes: Array<WbsType>;
    wbsItems: Array<WbsItem>;
    wbsLinks: Array<WbsLink>;
    costTypes: Array<CostType>;
    costCenters: Array<CostCenter>;
    costItems: Array<CostItem>; 

    constructor()
    {
        this.estimateItems = [];
        this.wbsTypes = [];
        this.systemWbsTypes = [];
        this.wbsItems = [];
        this.wbsLinks = [];
        this.costCenters = [];
        this.costTypes = [];
        this.costItems = [];
    }
}

export class EstimateDataSource {


    static getEstItemsMockEstimate(estimateId: string, maxItems: number): Array<EstimateItem> {
        let estimateItems = new Array<EstimateItem>();

        const jsonEstItems = MockEstimate.getEstimateItems1();
        
        let orderedItems = 0;

        for (let ix = 0; ix < jsonEstItems.length; ix++) {
            if (jsonEstItems[ix].order)
                orderedItems++;
        }
  
        if (orderedItems != jsonEstItems.length) {
            for (let ix = 0; ix < jsonEstItems.length; ix++) {
                jsonEstItems[ix].order = ix + 1;
            }
        }

        for (let ix = 0; ix < jsonEstItems.length; ix++) {
            let estimateItem = new EstimateItem(
                estimateId,
                jsonEstItems[ix].id.toString());
            estimateItem.order = jsonEstItems[ix].order + 1;
            estimateItem.description = jsonEstItems[ix].description;
            estimateItem.itemCode = jsonEstItems[ix].itemCode;

            let value = jsonEstItems[ix]["takeoffQuantity"];
            estimateItem.takeoffQuantity = value ? value : 0;
            estimateItem.takeoffUnit = jsonEstItems[ix].takeoffUnit;

            value = jsonEstItems[ix].totalUnitCost;
            estimateItem.totalUnitCost = value ? value : 0;

            value = jsonEstItems[ix]["total"];
            estimateItem.total = value ? value : 0;

            estimateItems.push(estimateItem);
          
            if (maxItems && estimateItems.length >= maxItems)
              break;
        }

        return estimateItems;
    }

    static getWbsTypesMockEstimate(estimateId: string): Array<WbsType> {
        let wbsTypes = new Array<WbsType>();

        const jsonWbsTypes = MockEstimate.getWbsTypes1();
        for (let i = 0; i < jsonWbsTypes.length; i++) {
            let flags: WbsTypeFlags = jsonWbsTypes[i].wbsTypeFlags;
            if (flags & WbsTypeFlags.NoCodeField)
                flags |= WbsTypeFlags.NameKey;
            else
                flags |= WbsTypeFlags.CodeKey;

            let wbsType = new WbsType(
                estimateId,
                jsonWbsTypes[i].id.toString(),
                jsonWbsTypes[i].name,
                jsonWbsTypes[i].code,
                flags,
                jsonWbsTypes[i].parentWbsTypeId.toString());
            wbsTypes.push(wbsType);
        }

        return wbsTypes;
    }

    static getWbsItemsMockEstimate(estimateId: string): Array<WbsItem> {
        let wbsItems = new Array<WbsItem>();

        const jsonWbsItems = MockEstimate.getWbsItems1();
        for (let i = 0; i < jsonWbsItems.length; i++) {
            let jsonWbsItem = jsonWbsItems[i];
            let parentId = Undefined.toValue(jsonWbsItem["parentWbsItemId"], 0);
            let wbsItem = new WbsItem(estimateId, jsonWbsItem.id.toString(), jsonWbsItem.name, "", parentId.toString());

            for (let prop in jsonWbsItem) {
                if (jsonWbsItem.hasOwnProperty(prop))
                    wbsItem[prop] = jsonWbsItem[prop];
            }

            wbsItems.push(wbsItem);
        }

        return wbsItems;
    }

    static getWbsLinkMockEstimate(estimateId: string): Array<WbsLink> {
        // for now read mock data
        let wbsLinks = new Array<WbsLink>();
        const jsonWbsLinks = MockEstimate.getWbsLinks1();
        for (let i = 0; i < jsonWbsLinks.length; i++) {
            let link = new WbsLink(
                estimateId, 
                jsonWbsLinks[i].itemId.toString(),
                jsonWbsLinks[i].wbsItemId.toString());
            wbsLinks.push(link);
        }

        return wbsLinks;
    }

    static getCostTypesMockEstimate(estimateId: string): Array<CostType> {
        
        return CostTypeTemplates.getMockCostTypes().map(ct => {
            let costType = new CostType("", "", "", "");
            costType.fromDto(ct);
            return costType;
        });
    }

    static getCostItemsMockEstimate(estimateId: string): Array<CostItem> {
        let costItems = new Array<CostItem>();

        const jsonCostItems = MockEstimate.getCostItems1();
        for (let i = 0; i < jsonCostItems.length; i++) {
            let jsonCostItem = jsonCostItems[i];
            let costItem = new CostItem(estimateId, jsonCostItem.id.toString());

            for (let prop in jsonCostItem) {
                if (jsonCostItem.hasOwnProperty(prop))
                    costItem[prop] = jsonCostItem[prop];
            }

            costItems.push(costItem);
        }

        return costItems;
    }

    static connectCostsDictionary(estimate: Estimate, estimateItemOpt: EstimateItem | undefined, costCenterOpt: CostCenter | undefined, costsDictionary: object) {
        for (let costTypeCode in costsDictionary) {
            let costType = estimate.costTypes.firstOrDefault(ct => ct.code == costTypeCode);
            if (costType) {
                let costItem = costsDictionary[costTypeCode];
                if (costItem) {
                  costType.costItems.add(costItem);
                  if (estimateItemOpt) {
                      if ( ! estimateItemOpt.costItemsByCode)
                          estimateItemOpt.costItemsByCode = {};
                      
                      estimateItemOpt.costItemsByCode[costType.code] = costItem;
                  }
                  //if (costCenterOpt)
                  //    costCenterOpt.costItems.add(costItem);

                  //estimate.costItems.add(costItem);
                }
            }
        }
    }

    static connectCostCentersDictionary(estimate: Estimate, estimateItem: EstimateItem, costCentersDictionary: object) {
        for (let costCenterCode in costCentersDictionary) {
            let costCenter = estimate.costCenters.firstOrDefault(cc => cc.code == costCenterCode);
            if (costCenter) {
                let costsDictionary = costCentersDictionary[costCenterCode];
                EstimateDataSource.connectCostsDictionary(estimate, undefined, costCenter, costsDictionary);
            }
        }
    }

    static connectEstimateParts(estimate: Estimate, parts: EstimateDataSourceParts) {
        let timeStart = Date.now();
        let timeEnd = 0;
        let secondsPassed = 0;
        let timeStart2 = timeStart;
        //let itemsHaveChildCosts = false;
        //let itemsHaveChildWbsItemIds = false;
        //let itemsHaveChildCostCenters = false;
        //let costsPropertyName = "costs";
        let costsPropertyName = "costsByCode";        
        let costCentersPropertyName = "costCenters";
        //let wbsItemIdsPropertyName = "workBreakDownIds";
        let wbsItemIdsPropertyName = "wbsItemsByCode";
        

        try {
            
            parts.estimateItems.forEach((item) => estimate.estimateItems.add(item));

            // connect parents to children
            parts.estimateItems.forEach((item: EstimateItem) => {
                estimate.connectEstimateItemToParents(item);
                
                // if (!itemsHaveChildCosts && item[costsPropertyName])
                //     itemsHaveChildCosts = true;
                // if (!itemsHaveChildWbsItemIds && item[wbsItemIdsPropertyName])
                //     itemsHaveChildWbsItemIds = true;
                // if (!itemsHaveChildCostCenters && item[costCentersPropertyName])
                //     itemsHaveChildCostCenters = true;
            });

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up items in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            parts.wbsTypes.forEach((wbsType) => estimate.wbsTypes.add(wbsType));

            // hook up the wbsType parents 
            estimate.wbsTypes.forEach(wt => {
                if (wt.parentWbsTypeId) {
                    wt.parentWbsType = estimate.wbsTypes.getById(wt.parentWbsTypeId);
                }
            });

            let ancestorOrder: WbsType[] = [];
            let allWbsTypes = estimate.wbsTypes.getAll();
            // build a list where the first items are level 0, next are levcel 1, then level 2, etc.
            while (ancestorOrder.length < allWbsTypes.length) {
                allWbsTypes.forEach(wtl => {
                    let wt = wtl as WbsType;
                    let addToAncestorList = ! ancestorOrder.any(awt => awt == wt) &&
                        (wt.parentWbsType == undefined || ancestorOrder.any(awt => awt == wt.parentWbsType));
                    if (addToAncestorList)
                        ancestorOrder.push(wt);
                });
            }

            // set up the unassigned items (we also hook up the parentage)
            ancestorOrder.forEach(wt => {
                let wbsItem = WbsItem.createUnassignedWbsItem(estimate.id, estimate.getNewRecordId(), wt);
                estimate.wbsItems.add(wbsItem);
                wbsItem.wbsType.wbsItems.add(wbsItem);
            });

            // add the wbsItems 
            parts.wbsItems.forEach((wbsItem) => {
                let wbsType = estimate.wbsTypes.getById(wbsItem.wbsTypeId);
                if (wbsType)
                    wbsType.wbsItems.add(wbsItem);

                estimate.wbsItems.add(wbsItem);
            });

            // hook up the wbsItem parents 
            estimate.wbsTypes.forEach((wt) => {
                let parent = wt.parentWbsType;
                if (parent) {
                    wt.wbsItems.forEach((wi) => {
                        if ( ! wi.isUnassignedWbsItem && wi.parentWbsItemId && parent) {
                            wi.parentWbsItem = parent.wbsItems.getById(wi.parentWbsItemId);
                        }
                    });
                }
            });

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up wbsItems and wbsTypes in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            // we only handle costCenter records in a cost library, we don't bring them into an estimate.  Code in variaous places
            // act differently if the cost centers are included.  In particular, costItems thatcame from a cost center will still have a
            // costCenterId in the estimate but that is only for the Update EstimateItem to CostLibrary feature.
            // if (estimate.isCostLibrary)
            //     parts.costCenters.forEach((costCenter) => estimate.costCenters.add(costCenter));

            parts.costTypes.forEach((costType) => estimate.costTypes.add(costType));

            parts.costItems.forEach((costItem) => {
                if (costItem.isDeleted) {
                    let breakpoint = 0;
                } else {
                    let costType = estimate.costTypes.getById(costItem.costTypeId);
                    if (costType)
                        costType.costItems.add(costItem);
                }
            });


            parts.estimateItems.forEach((item: EstimateItem) => {
                if (item[costsPropertyName]) {
                    // Remove and delete the dictionary
                    let costDictionary = item[costsPropertyName];

                    item[costsPropertyName] = {};
                    delete item[costsPropertyName];
                    EstimateDataSource.connectCostsDictionary(estimate, item, undefined, costDictionary);
                }
                if (item[costCentersPropertyName]) {
                    // Remove and delete the dictionary
                    let costCenterDictionary = item[costCentersPropertyName];

                    item[costCentersPropertyName] = {};
                    delete item[costCentersPropertyName];
                    EstimateDataSource.connectCostCentersDictionary(estimate, item, costCenterDictionary);
                }

                if (! (parts.wbsLinks && parts.wbsLinks.length) && item[wbsItemIdsPropertyName]) {
                    // Remove and delete the dictionary
                    let wbsItemIdsDictionary = item[wbsItemIdsPropertyName];

                    item[wbsItemIdsPropertyName] = {};
                    delete item[wbsItemIdsPropertyName];

                    // wire up correctly
                    for (let wbsTypeCode in wbsItemIdsDictionary) {
                        let wbsType = parts.wbsTypes.firstOrDefault(wt => wt.code == wbsTypeCode);
                        if (wbsType) {
                            let wbsItemId = wbsItemIdsDictionary[wbsTypeCode];
                            let wbsItem = estimate.wbsItems.getById(wbsItemId);
                            if (wbsItem) {
                                item.wbsItems.add(wbsItem);
                            }
                        }
                    }
                }

            });


            // if (estimate.isCostLibrary)
            //     estimate.connectCostItemsToCostCenters();

            // hook up jobcostcategory
            // estimate.costTypes.forEach(costType => {
            //     costType.costItems.forEach(costItem => {
            //         if (costItem.jobCostCategoryId)
            //             costItem.jobCostCategoryWbsItem = estimate.wbsItems.getById(costItem.jobCostCategoryId) as WbsItem;
            //     });
            // });


            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up costItems and costTypes in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            if (parts.wbsLinks && parts.wbsLinks.length)
                estimate.connectWbsItemsToEstimateItems(parts.wbsLinks);

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up wbsItems to estimateitems in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            estimate.connectCostItemsToEstimateItems();

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up costitems to estimateitems in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;



            estimate.estimateFieldInfoTemplates.set(TypeId.EstimateItem, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.EstimateItem));
            estimate.estimateFieldInfoTemplates.set(TypeId.WbsItem, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsItem));
            estimate.estimateFieldInfoTemplates.set(TypeId.WbsType, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsType));
            estimate.estimateFieldInfoTemplates.set(TypeId.CostType, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.CostType));
            estimate.estimateFieldInfoTemplates.set(TypeId.CostCenter, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.CostCenter));

            estimate.retotalWbsItems();

        } catch (ex) {
            TwineException.logException(ex);
        }

        timeEnd = Date.now();
        secondsPassed = ((timeEnd - timeStart) / 1000);
        let recordCount = parts.estimateItems.length +
            parts.estimateItems.length +
            parts.wbsTypes.length +
            parts.wbsItems.length +
            parts.costTypes.length +
            parts.costItems.length +
            parts.wbsLinks.length;


        console.log("'connectEstimateParts' processed " + recordCount + " records in " + secondsPassed + " seconds.");
    }


    static connectEstimatePartsMongo(estimate: Estimate, parts: EstimateDataSourceParts) {
        let timeStart = Date.now();
        let timeEnd = 0;
        let secondsPassed = 0;
        let timeStart2 = timeStart;
        let itemsHaveChildCosts = true;
        let itemsHaveChildWbsItemIds = true;
        let itemsHaveChildCostCenters = false;
 
        try {
            parts.estimateItems.forEach((item) => {
                if (item.id) estimate.estimateItems.add(item);
            });

            // connect parents to children
            parts.estimateItems.forEach((item: EstimateItem) => {
                estimate.connectEstimateItemToParents(item);
                
            });

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up items in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            parts.wbsTypes.forEach((wbsType) => estimate.wbsTypes.add(wbsType));

            // hook up the wbsType parents 
            estimate.wbsTypes.forEach(wt => {
                if (wt.parentWbsTypeId) {
                    wt.parentWbsType = estimate.wbsTypes.getById(wt.parentWbsTypeId);
                }
            });

            let ancestorOrder: WbsType[] = [];
            let allWbsTypes = estimate.wbsTypes.getAll();
            // build a list where the first items are level 0, next are level 1, then level 2, etc.
            while (ancestorOrder.length < allWbsTypes.length) {
                allWbsTypes.forEach(wtl => {
                    let wt = wtl as WbsType;
                    let addToAncestorList = ! ancestorOrder.any(awt => awt == wt) &&
                        (wt.parentWbsType == undefined || ancestorOrder.any(awt => awt == wt.parentWbsType));
                    if (addToAncestorList)
                        ancestorOrder.push(wt);
                });
            }

            // set up the unassigned items (we also hook up the parentage)
            ancestorOrder.forEach(wt => {
                let wbsItem = WbsItem.createUnassignedWbsItem(estimate.id, estimate.getNewRecordId(), wt);
                if (wbsItem) {
                    estimate.wbsItems.add(wbsItem);
                    if (wbsItem.wbsType)
                        wbsItem.wbsType.wbsItems.add(wbsItem);
                }
            });

            // add the wbsItems 
            parts.wbsItems.forEach((wbsItem) => {
                let wbsType = estimate.wbsTypes.getById(wbsItem.wbsTypeId);
                if (wbsType)
                    wbsType.wbsItems.add(wbsItem);

                estimate.wbsItems.add(wbsItem);
            });

            // hook up the wbsItem parents 
            estimate.wbsTypes.forEach((wt) => {
                let parent = wt.parentWbsType;
                if (parent) {
                    wt.wbsItems.forEach((wi) => {
                        if ( ! wi.isUnassignedWbsItem && wi.parentWbsItemId && parent) {
                            wi.parentWbsItem = parent.wbsItems.getById(wi.parentWbsItemId);
                        }
                    });
                }
            });

            timeEnd = Date.now();
            secondsPassed = ((timeEnd - timeStart) / 1000);
            console.log("wired up wbsItems and wbsTypes in " + secondsPassed + " seconds.");
            timeStart2 = timeEnd;

            // we only handle costCenter records in a cost library, we don't bring them into an estimate.  Code in variaous places
            // act differently if the cost centers are included.  In particular, costItems thatcame from a cost center will still have a
            // costCenterId in the estimate but that is only for the Update EstimateItem to CostLibrary feature.
            //OTM if (estimate.isCostLibrary)
            //OTM     parts.costCenters.forEach((costCenter) => estimate.costCenters.add(costCenter));

            parts.costTypes.forEach((costType) => estimate.costTypes.add(costType));


            parts.estimateItems.forEach((item: EstimateItem) => {
                // TODO: transitional, if these are true dtos, this is false, will resove this 
                if (item.costs && Object.keys(item.costs).length) {
                    item.costItemsByCode = {};                        
                    // wire up correctly
                    Object.keys(item.costs).forEach(costTypeCode => {
                        let costType = parts.costTypes.firstOrDefault(ct => ct.code == costTypeCode);
                        if (costType) {
                            let costItem = new CostItem(estimate.id, "");
                            costItem.fromDto(item.costs[costTypeCode]);
                            if (costItem) {
                                costType.costItems.add(costItem);
                            }
                        }
                    });
                } else  if (item.costItemsByCode) {
                    Object.keys(item.costItemsByCode).forEach(costTypeCode => {
                        let costType = parts.costTypes.firstOrDefault(ct => ct.code == costTypeCode);
                        if (costType) {
                            let costItem = item.costItemsByCode[costTypeCode];
                            if (costItem) {
                                costType.costItems.add(costItem);
                            }
                        }
                    });
                } 

                if (item.workBreakDownIds) {
                    // wire up correctly
                    Object.keys(item.workBreakDownIds).forEach(wbsTypeCode => {
                        let wbsType = parts.wbsTypes.firstOrDefault(wt => wt.code == wbsTypeCode);
                        if (wbsType) {
                            let wbsItemId = item.workBreakDownIds[wbsTypeCode];
                            let wbsItem = estimate.wbsItems.getById(wbsItemId);
                            if (wbsItem) {
                                item.wbsItems.add(wbsItem);
                            }
                        }
                    });
                }

                item.recalcGrandTotalAndUnitCost(false);

            });

        } catch (ex) {
            TwineException.logException(ex);
        }

        timeEnd = Date.now();
        secondsPassed = ((timeEnd - timeStart) / 1000);
        let recordCount = parts.estimateItems.length +
            parts.estimateItems.length +
            parts.wbsTypes.length +
            parts.wbsItems.length +
            parts.costTypes.length;


        console.log("'connectEstimateParts' processed " + recordCount + " records in " + secondsPassed + " seconds.");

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
            let costs = item.costs;
            if (costs && Object.keys(item.costs).length) {
                item.costItemsByCode = {};
                // connect
                Object.keys(item.costs).forEach(costTypeCode => {
                    let costType = estimate.costTypes.firstOrDefault(ct => ct.code == costTypeCode);
                    if (costType) {
                        let cost = item.costs[costTypeCode];
                        let costItem = new CostItem(estimate.id, "");
                        costItem.fromDto(cost);
                        item.costItemsByCode[costTypeCode] = costItem;
                        
                        // TODO review if we still need this
                        costType.costItems.add(costItem);
                    }
                });
            } else if (item.costItemsByCode) {
                // connect
                Object.keys(item.costItemsByCode).forEach(costTypeCode => {
                    let costType = estimate.costTypes.firstOrDefault(ct => ct.code == costTypeCode);
                    if (costType) {
                        let costItem = item.costItemsByCode[costTypeCode];
                    
                        // TODO review if we still need this
                        if (costItem) {
                            costType.costItems.add(costItem);
                        }
                    }
                });
            }

            // wire wbsItems
            if (item.workBreakDownIds) {
                Object.keys(item.workBreakDownIds).forEach(wbsTypeCode => {
                    let wbsType = estimate.wbsTypes.firstOrDefault(wt => wt.code == wbsTypeCode);
                    if (wbsType) {
                        let wbsItemId = item.workBreakDownIds[wbsTypeCode];
                        let wbsItem = estimate.wbsItems.getById(wbsItemId);
                        if (wbsItem) {
                            item.wbsItems.add(wbsItem);
                        }
                    }
                });
          }
          
        item.recalcGrandTotalAndUnitCost(false);

        });
    }

    
    static deleteEstimateItemsByIds(estimate: Estimate, ids: string[]) {
        ids.forEach(id=> {
            estimate.estimateItems.removeById(id);
        });
    }

    static buildMockEstimate(estimate: Estimate, maxItems?: number)
    {
        let parts = new EstimateDataSourceParts();

        try {
            let estimateId = estimate.id;

            estimate.estimateItems.clear();
            estimate.costTypes.clear();
            estimate.wbsTypes.clear();
            estimate.wbsItems.clear();

            parts.estimateItems = this.getEstItemsMockEstimate(estimateId, maxItems);


            parts.costTypes = this.getCostTypesMockEstimate(estimateId);
            parts.wbsTypes = this.getWbsTypesMockEstimate(estimateId);
            parts.costItems = this.getCostItemsMockEstimate(estimateId);
            parts.wbsItems = this.getWbsItemsMockEstimate(estimateId);
            parts.wbsLinks = this.getWbsLinkMockEstimate(estimateId);
        } catch(ex) {
            TwineException.logException(ex);
        }

        this.connectEstimateParts(estimate, parts);
        estimate.estimateIsLoaded();
    }
}

