/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class GlobalConstants {

    // dialogs names according to the tool-item.data.ts structure
    public static ABOUT_ELECTRICAL_NAME_DIALOG: string = 'About Electrical';
    public static IMPORT_SCHEDULE_NAME_DIALOG: string = 'Import Schedule';
    public static CREATE_SYSTEM_NAME_DIALOG: string = 'Create System';
    public static RENAME_SYSTEM_NAME_DIALOG: string = 'Rename System';
    public static REMOVE_SYSTEM_NAME_DIALOG: string = 'Remove System';
    public static APPLY_PANEL_DATA_NAME_DIALOG: string = 'Apply Panel/Circuit Data';
    public static CONFIGURATION_LOCATION_NAME_DIALOG: string = 'Configuration Location';
    public static PLACE_COUPLING_DIALOG: string = 'Place Coupling';
    public static CONVERT_SYSTEM_DIALOG: string = 'Convert System';
    public static APPLY_CONDUIT_ID_DIALOG: string = "Apply Conduit ID";
    public static APPLY_EQUIPMENT_ID_DIALOG: string = "Apply Equipment/Device ID";
    public static ADD_FITTING_DIALOG: string = "Add Fittings";
    public static ANNOTATION_SETTINGS_DIALOG: string = "Annotations Settings";
    public static SPECIFICATION_SETTINGS_DIALOG: string = "Specification Settings"
    public static ELECTRICAL_SETTINGS_DIALOG: string = "Electrical Setting";

    //local storage keys
    public static SYSTEM_STATE: string = "systemState";
    public static SELECTED_TAB_CURATE_SEARCH: string = "Curate Search";
    public static SELECTED_TAB_TREE_VIEW: string = "Tree View";
    public static SYSTEM_INFO: string = "systemInfo";
    public static DOCKED_SYSTEM_STATE: string = "dockedSystemState";
    public static ADD_FITTING_SYSTEM_STATE: string = "addFittingSystemState";
    public static MANAGE_MODE_SYSTEM_STATE: string = "manageModeSystemState";
    public static SYSTEM_CREATION_SUCCESS: string = "systemCreationSuccess";
    public static MSG_TITLE: string = "msgTitle";
    public static MSG_CONTENT: string = "msgContent";
    public static PANEL_DATA_RESPONSE: string =  'applyPanelDataResponse'
    public static DOCKABLE_CIRCUIT: string =  'dockableCircuit'

    public static MANAGE_MODE_SOURCE_SYSTEM_STATE: string = "manageModeSourceSystemState";
    public static MANAGE_MODE_DESTINATION_SYSTEM_STATE: string = "manageModeDestinationSystemState";
    public static SYSTEM_DELETED_SUCCESS: string = "systemDeletedSuccess";
    public static SYSTEM_RENAMED_SUCCESS: string = "systemRenamedSuccess";
    public static PLACECOUPLING_RESPONSE: string = "PlaceCouplingResponse";
    public static CONVERTSYSTEM_RESPONSE: string = "ConvertSystemResponse";
    public static CONVERT_OPTION_TITLE: string = "convertOptionTitle";
    public static PANEL_LIST: string = "panelList";
    public static PROJECT_LIST: string = "projectList";
    public static SCOPE: string = "scope";


    // System State Manager Keys
    public static Docked2Fitting: string = "FromDockedModeToAddFittingMode";
    public static Fitting2Docked: string = "FromAddFittingModeToDockedMode";
    public static Fitting2Manage: string = "FromFittingModeToManageMode";
    public static Manage2Fitting: string = "FromManageModeToAddFittingMode";

    //Keys for message handler
    public static CheckCustomContentFamilies: string = "CheckIfMissingCustomFamilies";
    public static DownloadCustomContentFamilies: string = "DownloadCustomContentFamilies";
    public static CheckMissingFamilies: string = "CheckIfMissingFamilies";
    public static DownloadMissingFamilies: string = "DownloadMissingFamilies";
    public static CheckUnreferencedFamilies: string = "CheckIfUnreferencedFamilies";
    public static DownloadUnreferencedFamilies: string = "DownloadUnreferencedFamilies";
    public static CloseBtnClick: string = "CloseBtnClick";
    public static ApplyBtnClick: string = 'ApplyBtnClick'
    public static UpdateRetainValue: string = 'UpdateRetainValue'
    public static UpdateIsIgnoreValue: string = 'UpdateIsIgnoreValue'
    public static ValidateSelection: string = 'ValidateSelection'
    public static InitializeData: string = 'InitializeData'
    public static ChangeDialogDimensions: string = 'ChangeDialogDimensions'
    public static GetSystems: string = 'GetSystems'
    public static HangerSpecifications: string = 'hangerSpecifications'
    public static GetCategories: string = 'GetCategories'
    public static OnApplyClick: string = 'OnApplyClick'
    public static OnFolderPickerClick: string = 'OnFolderPickerClick'
    public static GetFittingsBySystemNameAndCategory: string = 'GetFittingsBySystemNameAndCategory'
    public static GetRootPath: string = 'GetRootPath'
    public static GetHangerAndClearanceValues: string = 'GetHangerAndClearanceValues'
    public static GetCircuitList: string = 'GetCircuitList'
    public static GetProjectList: string = 'GetProjectList'
    public static GetWireSpecList: string = 'GetWireSpecList'
    public static GetProcessStatus: string = 'GetProcessStatus'
    public static CheckPanelSystem: string = 'CheckPanelSystem'
    public static GetPanelList: string = 'GetPanelList'
    public static UpdateIsHangerNeeded: string = 'UpdateIsHangerNeeded'
    public static UpdateIsClearance   : string = 'UpdateIsClearance'
    public static UpdateIsOnlyFitting: string = 'UpdateIsOnlyFitting'
    public static rootPath: string= 'rootPath'
    public static SelectionExists: string = 'SelectionExists'

    //general Keys 
    public static ConduitId: string = 'ConduitId';
    public static AddDataParameters: string = 'Add Data Parameters';
    public static ConvertSystem: string = 'Convert System';
    public static PlaceCouplings: string = 'Place Couplings';
    public static Convert   : string = 'Convert';
    public static Place   : string = 'Place';
    public static Conduit : string = 'Conduit';
    public static FieldFabConduit: string = 'FieldFabConduit';
    
}

// map between routing and the dialog name
// for allowing a call like: http://localhost:4200/dialog/about-dialog
// this will be called from backend to get the specific dialog
// and show it in wpf
export const dialogMap = new Map<string, string>([

    ["about-dialog", GlobalConstants.ABOUT_ELECTRICAL_NAME_DIALOG],
    ["import-schedule-dialog", GlobalConstants.IMPORT_SCHEDULE_NAME_DIALOG],
    ["create-system-dialog", GlobalConstants.CREATE_SYSTEM_NAME_DIALOG],
    ["rename-system-dialog", GlobalConstants.RENAME_SYSTEM_NAME_DIALOG],
    ["remove-system-dialog", GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG],
    ["apply-panel-data-dialog", GlobalConstants.APPLY_PANEL_DATA_NAME_DIALOG],
    ["configuration-location-dialog", GlobalConstants.CONFIGURATION_LOCATION_NAME_DIALOG],
    ["place-coupling-dialog", GlobalConstants.PLACE_COUPLING_DIALOG],
    ["convert-system-dialog", GlobalConstants.CONVERT_SYSTEM_DIALOG],
    ["apply-conduit-id", GlobalConstants.APPLY_CONDUIT_ID_DIALOG],
    ["apply-equipment-device-id", GlobalConstants.APPLY_EQUIPMENT_ID_DIALOG],
    ["add-fitting", GlobalConstants.ADD_FITTING_DIALOG],
    ["annotation-settings-dialog", GlobalConstants.ANNOTATION_SETTINGS_DIALOG],
    ["specification-settings-dialog", GlobalConstants.SPECIFICATION_SETTINGS_DIALOG],
    ["electrical-settings-dialog", GlobalConstants.ELECTRICAL_SETTINGS_DIALOG]
])