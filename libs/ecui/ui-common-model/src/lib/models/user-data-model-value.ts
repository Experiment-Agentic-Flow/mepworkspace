import { UserAppSettingsLabEqRateTablePage } from './user-app-settings-lab-eq-rate-table-page';
import { UserAppSettingsAddItemsToEstimateBrowser } from './user-app-settings-add-items-to-estimate-browser';
import { UserAppSettingsViews } from './user-app-settings-views';
import { UserAppSettingsCostLibraryItemsOrAssemblies } from './user-app-settings-cost-library-items-or-assemblies';
import { UserAppSettingsGridSettings } from './user-app-settings-grid-settings';
import { UserAppSettingsLabEqDb } from './user-app-settings-lab-eq-db';
import { UserAppSettingsApplication } from './user-app-settings-application';
import { UserAppSettingsReprice } from './user-app-settings-reprice';
import { UserAppChooseWbsItem } from './user-app-choose-wbs-item';
import { UserAppSettingsEstimates } from './user-app-settings-estimates';
import { UserAppSettingsGraphicalTakeoff } from './user-app-settings-graphical-takeoff';
import { UserAppSettingsItemLookupTable } from './user-app-settings-item-lookup-table';

export interface UserDataModelValue {
  labEqRateTablePage: UserAppSettingsLabEqRateTablePage;
  addItemsToEstimateBrowser: UserAppSettingsAddItemsToEstimateBrowser;
  views: UserAppSettingsViews;
  itemsOrAssembliesSelections: UserAppSettingsCostLibraryItemsOrAssemblies[];
  estimates: UserAppSettingsEstimates;
  gridSettings: UserAppSettingsGridSettings;
  labEqDbTables: UserAppSettingsLabEqDb;
  application: UserAppSettingsApplication;
  reprice: UserAppSettingsReprice;
  chooseWbsItem: UserAppChooseWbsItem;
  graphicalTakeoff: UserAppSettingsGraphicalTakeoff;
  itemLookupTable: UserAppSettingsItemLookupTable;  
}