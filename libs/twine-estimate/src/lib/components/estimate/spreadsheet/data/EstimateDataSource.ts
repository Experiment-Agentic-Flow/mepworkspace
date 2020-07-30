import { TypeId } from './TypeId'
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { WbsLink } from './WbsLink'
import { WbsItem } from './WbsItem'
//import { WbsType } from './WbsType'
import { WbsTypeLike as WbsType, WbsHierarchyLike } from './WbsLike'
import { WbsHierarchy } from './WbsHierarchy';
import { WbsTypeFlags } from './WbsTypeFlags'
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { CostCenter } from './CostCenter'
import { EstimateFieldsLoader } from './EstimateFieldsLoader';

//import { TemplateFieldInfo, FieldsLoader } from '../field/FieldInfo'
import { MockEstimate } from './mockestimate'
import { TwineException } from '../services/TwineException'
import { WbsTypeClients } from '@hcworkspace/twine-persist'
//import { HttpClient } from '@angular/common/http'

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
        // These can be done in above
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
                      costItem.repairInconsistentCalculations(estimateItemOpt.takeoffQuantityAdjusted);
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

            EstimateDataSource.connectWbsParts(estimate, parts);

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
                        let wbsItemId = wbsItemIdsDictionary[wbsTypeCode];
                        let wbsItem = estimate.wbsItems.getById(wbsItemId);
                        if (wbsItem) {
                            item.wbsItems.add(wbsItem);
                            while (wbsItem.parentWbsItem) {
                                item.wbsItems.add(wbsItem.parentWbsItem);
                                wbsItem = wbsItem.parentWbsItem;
                            }
                        }
                    }
                }

                item.recalcGrandTotalAndUnitCost(false);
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



            // estimate.estimateFieldInfoTemplates.set(TypeId.EstimateItem, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.EstimateItem));
            // estimate.estimateFieldInfoTemplates.set(TypeId.WbsItem, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsItem));
            // estimate.estimateFieldInfoTemplates.set(TypeId.WbsType, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsType));
            // estimate.estimateFieldInfoTemplates.set(TypeId.CostType, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.CostType));
            // estimate.estimateFieldInfoTemplates.set(TypeId.CostCenter, EstimateFieldsLoader.getDefaultTemplateFields(TypeId.CostCenter));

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
            // TODO: Fix null ref when switching language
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

            EstimateDataSource.connectWbsParts(estimate, parts);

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
                            item.costItemsByCode[costTypeCode] = costItem;
                            costType.costItems.add(costItem);
                            costItem.repairInconsistentCalculations(item.takeoffQuantityAdjusted);
                        }
                    });

                    item.costs = undefined;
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
                    item.loadFromWorkBreakDownIds();
                  // item.workBreakDownIds are needed to check whether the wbs is used in estimate items attribution or not.
                  //  item.workBreakDownIds = undefined;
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

    static connectWbsParts(estimate: Estimate, parts: EstimateDataSourceParts) {
        let allWbsTypes = parts.wbsTypes;

        // The hierarchy records are mixed in with the WbsType records.  Fix that up

        // extract and add all the hierarchies
        allWbsTypes.forEach(wt => {
            if (!wt.parentWbsTypeId) {
                if (wt.isOnline == undefined)
                    wt.isOnline = false;

                let wbsHierarchy = new WbsHierarchy(estimate.id, wt.id, wt.name, wt.code);
                wbsHierarchy.wbsTypeClient = wt.wbsTypeClient;
                wbsHierarchy.isOnline = wt.isOnline;

                // fix buggy records
                if (wbsHierarchy.wbsTypeClient == WbsTypeClients.estimate && ! wbsHierarchy.isOnline)
                    wbsHierarchy.isOnline = true;

                estimate.wbsHierarchies.add(wbsHierarchy);
            }
        });

        // strip out all the hierachies
        allWbsTypes = allWbsTypes.filter(wt => wt.parentWbsTypeId != undefined);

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

                if (wt.isOnline == undefined)
                    wt.isOnline = false;

                // fix buggy records
                if (wt.wbsTypeClient != wt.wbsHierarchy.wbsTypeClient)
                    wt.wbsTypeClient = wt.wbsHierarchy.wbsTypeClient;
              
                // fix buggy records
                if (wt.wbsTypeClient == WbsTypeClients.estimate && ! wt.isOnline)
                    wt.isOnline = true;              
                else if (wt.isOnline != wt.wbsHierarchy.isOnline)
                    wt.isOnline = wt.wbsHierarchy.isOnline;
            }
        });

        // hook up the real wbsType parents
        allWbsTypes.forEach(wt => {
            if (wt.parentWbsTypeId) {
                wt.parentWbsType = allWbsTypes.firstOrDefault(parent => parent.id == wt.parentWbsTypeId);
            }
        });

        // now for the unpleasant step - because my request that wbs type names have to be unique was refused, we cannot use them as keys,
        // we have to change the wbstype code name here to be a comnbination of the hierarchy and wbs
        allWbsTypes.forEach(wt => {
            if (wt.wbsHierarchy) {
                wt.code = wt.code + "#" + wt.wbsHierarchy.code;
                wt.name = wt.wbsHierarchy.name + ": " + wt.name;
            }
        });

        // OK, the wbsType should be clean, add them
        allWbsTypes.forEach(wt => {
            estimate.wbsTypes.add(wt);
        });


        // creating unassigned records is much easier if the parent unassigned item exists before tryimng to make the children.
        // so we build a list in ancestor order to do that
        allWbsTypes = estimate.wbsTypes.getAll();
        let ancestorOrder: WbsType[] = [];
        // build a list where the first items are level 0, next are level 1, then level 2, etc.
        while (ancestorOrder.length < allWbsTypes.length) {
            allWbsTypes.forEach(wtl => {
                let wt = wtl as WbsType;
                let addToAncestorList = !ancestorOrder.any(awt => awt == wt) &&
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
                    if (!wi.isUnassignedWbsItem && wi.parentWbsItemId && parent) {
                        wi.parentWbsItem = parent.wbsItems.getById(wi.parentWbsItemId);
                    }
                });
            }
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
                        costType.costItems.add(costItem);
                        costItem.repairInconsistentCalculations(item.takeoffQuantityAdjusted);
                    }
                });

                item.costs = undefined;
            } else if (item.costItemsByCode) {
                // connect
                Object.keys(item.costItemsByCode).forEach(costTypeCode => {
                    let costType = estimate.costTypes.firstOrDefault(ct => ct.code == costTypeCode);
                    if (costType) {
                        let costItem = item.costItemsByCode[costTypeCode];

                        if (costItem) {
                            costType.costItems.add(costItem);
                        }
                    }
                });
            }

        // wire wbsItems
        if (item.workBreakDownIds) {
            item.loadFromWorkBreakDownIds();
         // item.workBreakDownIds are needed to check whether the wbs is used in estimate items attribution or not.
         // item.workBreakDownIds = undefined;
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

            parts.estimateItems = MockEstimate.getEstItemsMockEstimate(estimateId, maxItems);


            parts.costTypes = MockEstimate.getCostTypesMockEstimate(estimateId);
            parts.wbsTypes = MockEstimate.getWbsTypesMockEstimate(estimateId);
            parts.costItems = MockEstimate.getCostItemsMockEstimate(estimateId);
            parts.wbsItems = MockEstimate.getWbsItemsMockEstimate(estimateId);
            parts.wbsLinks = MockEstimate.getWbsLinkMockEstimate(estimateId);
        } catch(ex) {
            TwineException.logException(ex);
        }

        this.connectEstimateParts(estimate, parts);
        estimate.estimateIsLoaded();
    }
}

