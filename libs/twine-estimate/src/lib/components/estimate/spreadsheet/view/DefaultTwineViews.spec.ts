import { DefaultTwineViews } from './DefaultTwineViews';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from './ViewRec';
import { ViewSortInfo, ViewConditionInfo,  GroupMode } from './ViewInfo';
import { FieldInfo } from '../field/FieldInfo';
import { EstimateFieldsLoader } from '../data/EstimateFieldsLoader';
import { EstimateFieldInfoTemplates } from '../data/EstimateFieldInfoTemplates';
import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype";
import { CostTypeTemplates } from 'libs/twine-libraries/src/lib/components/cost-types/cost-type-row/cost-type-templates';
import { ConditionCriteria } from '../field/ConditionInfo';
import { DataType } from '../field/DataType';
import { TestBed } from '@angular/core/testing';
import { Estimate } from "../data/Estimate";
import { EstimateItem } from "../data/EstimateItem";
import { WbsTypeLike as WbsType } from '../data/WbsLike';
import { CostType } from '../data/CostType';
import { CostItem } from '../data/CostItem';
import { EstimateDataSource } from '../data/EstimateDataSource';

describe('DefaultTwineViews', () => {
    let defaultTwineViews: DefaultTwineViews;
    let allFields: FieldInfo[];
    let keyWbsType: WbsType;
    let wbsTypes: WbsType[];
    let costTypes: CostType[];
    let estimate: Estimate;
    let laborCostType: CostType;
    let matCostType: CostType;
    let equipCostType: CostType;
    let subsCostType: CostType;
    let otherCostType: CostType;
    
    beforeEach(() => {
        estimate = new Estimate("@test", "test estimate");
        EstimateDataSource.buildMockEstimate(estimate);

        wbsTypes = estimate.wbsTypes.getAll();
        
        costTypes = estimate.costTypes.getAll();
        keyWbsType = estimate.wbsTypes.getAll()[0];
      
        allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(EstimateFieldInfoTemplates.templateFieldsEstimateItems, costTypes, wbsTypes);
    
        laborCostType = costTypes.firstOrDefault(ct => ct.isLaborCostType);
        matCostType = costTypes.firstOrDefault(ct => ct.isMaterialCostType);
        equipCostType = costTypes.firstOrDefault(ct => ct.isEquipmentCostType);
        subsCostType = costTypes.firstOrDefault(ct => ct.isSubcontractorCostType);
        otherCostType = costTypes.firstOrDefault(ct => ct.isOtherCostType);

        defaultTwineViews = new DefaultTwineViews(allFields, costTypes, keyWbsType);
    });

    it('should be created', () => {
        expect(defaultTwineViews).toBeTruthy();
    });

    it('should have fields', () => {

        expect(allFields.length).toBeGreaterThan(2);
    });


    it('should create labor view', () => {

        let costType = laborCostType;
        let columnNames: string[] = [
            EstimateItem.composeWbsItemFieldName(keyWbsType, CostItem.nameof("code")),
            EstimateItem.nameof("code"),
            EstimateItem.nameof("description"),
            EstimateItem.nameof("takeoffQuantity"),
            EstimateItem.nameof("takeoffUnit"),

            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("conversion")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("quantity")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("rate")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("unitCost")),
            EstimateItem.composeCostItemFieldName(costType, CostItem.nameof("total")),
        ];
        
        let lv = defaultTwineViews.createLaborView();
    
        expect(lv).toBeTruthy();

        for (let ix = 0; ix < columnNames.length; ++ix) {
            let name = columnNames[ix];
            let nameInView = lv.columns[ix].fieldName;
            expect(nameInView == name).toBeTruthy();
        }

        // TODO: and so on
   
    });

    it('should create Other view', () => {
    
        let view = defaultTwineViews.createOtherView();
    
        expect(view).toBeTruthy();
   
    });

    it('should create mat view', () => {
        let view = defaultTwineViews.createMaterialView();
    
        expect(view).toBeTruthy();
   
    });

    it('should create equip view', () => {
        let view = defaultTwineViews.createEquipmentView();
    
        expect(view).toBeTruthy();
   
    });

    it('should create Unit Prices view', () => {
    
        let view = defaultTwineViews.createUnitPricesView();
    
        expect(view).toBeTruthy();
   
    });
  
    it('should create takeoff  view', () => {

        let view = defaultTwineViews.createTakeoffView();
    
        expect(view).toBeTruthy();
   
    });
  
    it('should create Incomplete view', () => {
    
        let lv = defaultTwineViews.createIncompleteItemsView();
    
        expect(lv).toBeTruthy();
   
    });
  
});
