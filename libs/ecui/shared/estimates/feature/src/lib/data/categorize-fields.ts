import { WbsType } from "./WbsType";
import { CostType } from "./CostType";
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { DisplayCategory } from "@hcworkspace/ecui/utils-common";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { Cost, Item } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { EstimateItem } from "./EstimateItem";
import { CostItem } from "./CostItem";
import { Estimate } from "./Estimate";
import { ItemFormCostRowColumns } from "@hcworkspace/ecui/shared/components";

export class CategorizeFields {
  public static estimateItemFieldsForReprice(
    fields: FieldInfo[],
    costTypes: CostType[],
    wbsTypes: WbsType[],
    wbsCategoryLabel: string
  ): DisplayCategory[] {
    const displayCategories: DisplayCategory[] = [];
    let category: DisplayCategory;
    let match: string;
    let members: FieldInfo[];

    members = fields.filter(f => (Item.updateableFieldNames.indexOf(f.fieldName) >= 0));

    members = members.filter(f => !(f.fieldName === "id" || f.fieldName.endsWith("Id") || f.fieldName === EstimateItem.nameof("order")));
    
    members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));
    // no category name will result in a flat list with no header
        
    category = new DisplayCategory("", "", members);         

    displayCategories.push(category);

    // all the system levelwbs

    const wbsItemFieldName = EstimateItem.nameof("wbsItemsByCode");

    members = [];
    wbsTypes.forEach(wt => {
      match = FieldPath.makeObjectPath(wbsItemFieldName, wt.code);
      const wbsMember = fields.find((f) => f.fieldName === match);
      if (wbsMember) {
        const name = wt.wbsHierarchy.name;
        const fiHierarchy = new FieldInfo(wbsMember.fieldName, name, wbsMember.dataType);
        
        members.push(fiHierarchy);
      }
    });

    members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

    category = new DisplayCategory(wbsCategoryLabel, "ticons ticons-wbs_type", members);
    displayCategories.push(category);

    // the cost type fields, one section per type
    const costItemFieldName = EstimateItem.nameof("costItemsByCode");

    costTypes.forEach(ct => {
        let updatableFieldNames: string[];
        if (ct.costCategory === CostCategory.Material) {
          updatableFieldNames = ItemFormCostRowColumns.genericColInfosCostLibMat.map(costItem => costItem.fieldName);
        } else if (ct.costCategory === CostCategory.Labor) {
          updatableFieldNames = ItemFormCostRowColumns.genericColInfosCostLibLabor.map(costItem => costItem.fieldName);
        } else if (ct.costCategory === CostCategory.Equipment) {
          updatableFieldNames = ItemFormCostRowColumns.genericColInfosCostLibLabor.map(costItem => costItem.fieldName);
          // TODO: remove when we add Equipment Rate Tables
          updatableFieldNames.remove(FieldPath.nameof<Cost>("code"));
        } else {
          updatableFieldNames = ItemFormCostRowColumns.genericColInfosCostLib.map(costItem => costItem.fieldName);
        }

        members = [];
        updatableFieldNames.forEach(fn => {
          match = FieldPath.makeObjectPath(costItemFieldName, ct.code, fn);
          const matchField = fields.find(fi => fi.fieldName === match);
          if (matchField)
            members.push(matchField);
        });
        
        members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

        category = new DisplayCategory(ct.name, "ticons ticons-" + ct.iconName, members);

        displayCategories.push(category);
    });

    displayCategories.forEach(dc => {
        dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
        dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
    });

    return displayCategories;
  }
  
    // This is for field choosers
    public static estimateItemFields(
      estimate: Estimate,
      fields: FieldInfo[],
      costTypes: { code: string; name: string; iconName: string }[],
      wbsCategoryLabel: string
  ): DisplayCategory[] {
      const environment_dev_or_production = localStorage.getItem('environment_production') === "true" || localStorage.getItem('environment_dev') === "true";

      //const frequentLabel = "Frequent Fields"; // TODO: localize
      //const frequentIcon = "ticons ticons-favorite";
      const displayCategories: DisplayCategory[] = [];
      let category: DisplayCategory;
      let match: string;
      let members: FieldInfo[];

      // ============= collect top level fields (does not include CostItem fields and WbsItem fields!) =================

      // the item-level  fields, like takeoffQuantity, description, etc.
      members = fields.filter(
        f => FieldPath.getObjectPathLength(f.fieldName) === 1
      );

      // remove any any id fields.
      // NOTE: comment this out if you are debugging and want to insert some id fields
      if (environment_dev_or_production) {
        members = members.filter(f => !(f.fieldName === "id" || f.fieldName.endsWith("Id")));
      }
      
      if (!(estimate && estimate.enableKeyQuantityTypes)) {
        members = members.filter(f => f.fieldName != EstimateItem.nameof("keyQuantityType"));
        console.log ("================== keyQuantityType field removed");        
      } else {
        console.log ("================== keyQuantityType field kept");        
      }

      // The Takeoff order field is user-addable field in WinEst, and it is helpful for the user at times.
      // but for now I will make it a dev mode only field, since I suspect Mala will not like it
      if (environment_dev_or_production) {
          const orderField = members.find(f => f.fieldName === EstimateItem.nameof("order"));
          if (orderField) {
              members.remove(orderField);
          }
      }

      members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));
      // no category name will result in a flat list with no header

      category = new DisplayCategory("", "", members);            
      displayCategories.push(category);

      // this is just a future plan
      /*
          let frequentFieldNames = ["description", "takeoffQuantity"];// TODO: get these from settings someday
          members = fields.filter(f => frequentFieldNames.indexOf(f.fieldName) >= 0);
          category = new DisplayCategory(frequentLabel, frequentIcon, members);
          displayCategories.push(category);
        */


      // ============= collect WbsItem fields =================          

      // all the wbs name and code fields
      match = FieldPath.makeObjectPath(EstimateItem.nameof("wbsItemsByCode"), "");
      members = fields.filter((f) => f.fieldName.startsWith(match) && (f.fieldName.endsWith('.name') || f.fieldName.endsWith('.code')));

      members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

      category = new DisplayCategory(wbsCategoryLabel, "ticons ticons-wbs_type", members);
      displayCategories.push(category);

      // ============= collect CostItem fields =================

      // the cost type fields, one secion per type
      const costItemFieldName = EstimateItem.nameof("costItemsByCode");
      const costIsPopulatedFieldName = CostItem.nameof("isCostItemPopulated");

      if (costTypes) {
          costTypes.forEach(ct => {
              match = FieldPath.makeObjectPath(costItemFieldName, ct.code, "");
              members = fields.filter(f => f.fieldName.startsWith(match));

              // for now I will make costIsPopulatedFieldName a dev mode only field
              if (false) {//environment.production) {
                  const populated = members.find(f => f.fieldName.indexOf(costIsPopulatedFieldName) >= 0);
                  if (populated) {
                      members.remove(populated);
                  }
              }

              members.sort((f1: FieldInfo, f2: FieldInfo) => f1.fieldDisplayName.compareAlphaNumeric(f2.fieldDisplayName));

              category = new DisplayCategory(ct.name, "ticons ticons-" + ct.iconName, members);

              displayCategories.push(category);
          });
      }

      displayCategories.forEach(dc => {
          dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
          dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
      });

      return displayCategories;
  }

}
