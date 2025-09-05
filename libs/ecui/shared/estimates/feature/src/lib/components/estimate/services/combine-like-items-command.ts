import {
  ViewState,
  CommandState,
  UserAppSettingManager,
  CombineLikeItemsInfo,  
  ViewTableRowsChangedReason
} from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsViews, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import {
  FieldPath,
} from '@hcworkspace/ecui/utils-common';
import {
  DataType,
  FieldInfo,
} from '@hcworkspace/ecui/utils-common-model';
import {
  EstimateItem,
} from '../../../data/EstimateItem';
import { EstimateViewRecManager } from '../../../data/EstimateViewRecManager';
import { Estimate } from '../../../data/Estimate';
import { CostItem } from '../../../data/CostItem';
import { CostCategory,  } from "@hcworkspace/ecui/shared/cost-library/data-access";

export class CombineLikeItemsCommand  {
    combineLikeItemIsEnabled = false;
    constructor (
      public viewState: ViewState,
      public userAppSettingManager: UserAppSettingManager) {

      this.userAppSettingManager.getSettingByKeys(FieldPath.nameof<UserDataModelValue>("views"), FieldPath.nameof<UserAppSettingsViews>("combineLikeItems")).subscribe((cli) => {
        this.combineLikeItemIsEnabled = !!cli;
        this.setCombineLikeItemsInfo();
      });        
    }

    public executeCommand(arg?: any): boolean {
      if (!this.queryCommand(undefined)) {
        return false;
      }
  
      // this command is a toggle
      this.combineLikeItemIsEnabled = !this.combineLikeItemIsEnabled;
  
      this.userAppSettingManager.setSettingByKeys(this.combineLikeItemIsEnabled, FieldPath.nameof<UserDataModelValue>("views"), FieldPath.nameof<UserAppSettingsViews>("combineLikeItems"));
      this.setCombineLikeItemsInfo();
  
      return true;
    }
  
    public queryCommand(state: CommandState, arg?: any): boolean {
      const allow = this.viewState.viewRecTypeId === EstimateItem.typeId;
      if (state) {
        state.isChecked = this.combineLikeItemIsEnabled;
        state.isDisabled = !allow;
      }
  
      return allow;
    }
  
    private setCombineLikeItemsInfo() {
      if (!this.combineLikeItemIsEnabled) {
        this.viewState.combineLikeItemsInfo = undefined;
      } else {
        const combinedTotalPrefixTemplate: string = "[2x]";
        const combineLikeItemFieldInfos = [
          new FieldInfo(EstimateItem.nameof("description"), "Description", DataType.String),
          new FieldInfo(EstimateItem.nameof("takeoffUnit"), "Unit", DataType.String),
        ];
  
        const vrm = this.viewState.viewRecManager as EstimateViewRecManager;    
        const estimate = vrm.viewRecParent as Estimate;
        const costTypeMaterial = estimate?.costTypes.find((ct) => ct.costCategory === CostCategory.Material);
  
        if (costTypeMaterial) {
          const fieldInfo = new FieldInfo(EstimateItem.composeCostItemFieldName(costTypeMaterial, CostItem.nameof("unit")), "unit", DataType.String);
          combineLikeItemFieldInfos.push(fieldInfo);
        }
  
        this.viewState.combineLikeItemsInfo = new CombineLikeItemsInfo(combineLikeItemFieldInfos, combinedTotalPrefixTemplate, EstimateItem.nameof("description"));
      }

      this.viewState.viewTableCriteriaChangedSubject.next(ViewTableRowsChangedReason.combinedLikeItems);
    }
  }