import {
  ViewState,
  CommandState,
  UserAppSettingManager,
} from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsViews, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from '../../../data/EstimateItem';

export class CombineLikeItemsCommand  {
    constructor (
      public viewState: ViewState,
      public userAppSettingManager: UserAppSettingManager) {

      this.userAppSettingManager.getSettingByKeys(FieldPath.nameof<UserDataModelValue>("views"), FieldPath.nameof<UserAppSettingsViews>("combineLikeItems")).subscribe((cli: boolean) => {
        this.viewState.combineLikeItemsIsEnabled = !!cli;
      });        
    }

    public executeCommand(arg?: any): boolean {
      if (!this.queryCommand(undefined)) {
        return false;
      }
  
      // this command is a toggle
      this.viewState.combineLikeItemsIsEnabled = !this.viewState.combineLikeItemsIsEnabled;
  
      this.userAppSettingManager.setSettingByKeys(this.viewState.combineLikeItemsIsEnabled, FieldPath.nameof<UserDataModelValue>("views"), FieldPath.nameof<UserAppSettingsViews>("combineLikeItems"));
  
      this.viewState.combineLikeItemsInfoChanged();

      return true;
    }
  
    public queryCommand(state: CommandState, arg?: any): boolean {
      const allow = this.viewState.viewRecTypeId === EstimateItem.typeId;
      if (state) {
        state.isChecked = this.viewState.combineLikeItemsIsEnabled;
        state.isDisabled = !allow;
      }
  
      return allow;
    }
  }