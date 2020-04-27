import { DefaultTwineViews } from './DefaultTwineViews';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from './ViewRec';
import { ViewSortInfo, ViewConditionInfo,  GroupMode } from './ViewInfo';
import { FieldInfo } from '../field/FieldInfo';
import { EstimateFieldsLoader } from '../data/EstimateFieldsLoader';
import { EstimateFieldInfoTemplates } from '../data/EstimateFieldInfoTemplates';
import { CostTypeTemplates } from 'libs/twine-libraries/src/lib/components/cost-types/cost-type-row/cost-type-templates';
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { ConditionCriteria } from '../field/ConditionInfo';
import { DataType } from '../field/DataType';
import { TestBed } from '@angular/core/testing';

describe('DefaultTwineViews', () => {
  let defaultTwineViews: DefaultTwineViews;
  let allFields: FieldInfo[];
  let mockCostTypes: CostType[];
  let mockWbsTypes: WbsType[];
 
  beforeEach(() => {
    let wbsType = new WbsType();
    wbsType.id = "@1";
    wbsType.code = "MasterFormat_3";
    wbsType.name = "MasterFormat 3";
    
    mockWbsTypes = [wbsType];
    mockCostTypes = CostTypeTemplates.getMockCostTypes();
    allFields = EstimateFieldsLoader.getEstimateItemFieldInfos(EstimateFieldInfoTemplates.templateFieldsEstimateItems, mockCostTypes, mockWbsTypes);   
  });

  it('should be created', () => {
    const defaultTwineViews = new DefaultTwineViews(allFields);
    expect(defaultTwineViews).toBeTruthy();
  });

  it('should have fields', () => {
    const defaultTwineViews = new DefaultTwineViews(allFields);
    expect(allFields.length).toBeGreaterThan(2);
  });


  it('should create labor view', () => {
    const defaultTwineViews = new DefaultTwineViews([]);
    
    let lv = defaultTwineViews.createLaborView("Labor", "MasterFormat_3");
    
    expect(lv).toBeTruthy();
   
  });

//  it('should check if labor view has conversion column', () => {
//     const defaultTwineViews = new DefaultTwineViews([]);
    
//     let lv = defaultTwineViews.createLaborView("Labor", "MasterFormat_3");
    
//     let column = lv.columns.firstOrDefault(c => c.fieldName.indexOf("conversion") >= 0);
     
//     //expect(column).toBeTruthy();
    
//   });

   it('should create Other view', () => {
    const defaultTwineViews = new DefaultTwineViews([]);
    
    let view = defaultTwineViews.createOtherView("Other", "MasterFormat_3");
    
    expect(view).toBeTruthy();
   
  });

    it('should create mat view', () => {
    const defaultTwineViews = new DefaultTwineViews([]);
    
    let view = defaultTwineViews.createMaterialView("Material", "MasterFormat_3");
    
    expect(view).toBeTruthy();
   
  });

    it('should create equip view', () => {
    const defaultTwineViews = new DefaultTwineViews([]);
    
    let view = defaultTwineViews.createEquipmentView("Equipment", "MasterFormat_3");
    
    expect(view).toBeTruthy();
   
  });

     it('should create Unit Prices view', () => {
    const defaultTwineViews = new DefaultTwineViews([]);
    
    let view = defaultTwineViews.createUnitPricesView("Labor", "Equipment", "Material", "Subcontractor", "Other", "MasterFormat_3");
    
    expect(view).toBeTruthy();
   
     });
  
  it('should create takeoff  view', () => {
    const defaultTwineViews = new DefaultTwineViews([]);
    
    let view = defaultTwineViews.createTakeoffView("Labor", "Equipment", "Material", "Subcontractor", "Other", "MasterFormat_3");
    
    expect(view).toBeTruthy();
   
  });
  
  it('should create Incomplete view', () => {
    const defaultTwineViews = new DefaultTwineViews([]);
    
    let lv = defaultTwineViews.createIncompleteItemsView("Labor", "Equipment", "Material", "Subcontractor", "Other", "MasterFormat_3");
    
    expect(lv).toBeTruthy();
   
  }); 
  
});
