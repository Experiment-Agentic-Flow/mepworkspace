import { UserAppSettingsSearch } from "./user-app-settings-search";

export interface UserAppSettingsEstimates {
  estimatesList: UserAppSettingsEstimatesList;
}

export interface UserAppSettingsEstimatesList {
    search: UserAppSettingsSearch;
}