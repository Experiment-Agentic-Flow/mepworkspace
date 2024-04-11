/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class GlobalConstants {

    // dialogs names according to the tool-item.data.ts structure
    public static ABOUT_ELECTRICAL_NAME_DIALOG = 'About Electrical';
    public static IMPORT_SCHEDULE_NAME_DIALOG = 'Import Schedule';
    public static CREATE_SYSTEM_NAME_DIALOG = 'Create System';
    public static RENAME_SYSTEM_NAME_DIALOG = 'Rename System';
    public static REMOVE_SYSTEM_NAME_DIALOG = 'Remove System';
    public static CREATE_CATEGORY_NAME_DIALOG = 'Create Category';
    public static RENAME_CATEGORY_NAME_DIALOG = 'Rename Category';
    public static REMOVE_CATEGORY_NAME_DIALOG = 'Remove Category';
    public static APPLY_PANEL_DATA_NAME_DIALOG = 'Apply Panel/Circuit Data';
    public static CONFIGURATION_LOCATION_NAME_DIALOG = 'Configuration Location';
    public static PLACE_COUPLING_DIALOG = 'Place Coupling';
    public static CONVERT_SYSTEM_DIALOG = 'Convert System';
    public static APPLY_CONDUIT_ID_DIALOG = "Apply Conduit ID";
    public static APPLY_EQUIPMENT_ID_DIALOG = "Apply Equipment/Device ID";
    public static ADD_FITTING_DIALOG = "Add Fittings";
    public static ANNOTATION_SETTINGS_DIALOG = "Annotations Settings";
    public static SPECIFICATION_SETTINGS_DIALOG = "Specification Settings"
    public static CABLE_TRAY_FAMILY_INFORMATION_DIALOG = "Cable Tray Family Information";
    public static FIELD_FAB_FAMILY_INFORMATION_DIALOG = "Field Fab Family Information";
    public static SYSTEM_MANAGER_DIALOG = "System Manager";
    public static ELECTRICAL_SETTINGS_DIALOG = "Electrical Settings";
    public static ADD_NEW_PROJECT_DIALOG = "Add New Project";
    public static PROJECT_DATA_DIALOG: string = "Check for Exceeding Max Angle";

    //local storage keys
    public static SYSTEM_STATE = "systemState";
    public static SELECTED_TAB_CURATE_SEARCH = "Curate Search";
    public static SELECTED_TAB_TREE_VIEW = "Tree View";
    public static SYSTEM_INFO = "systemInfo";
    public static DOCKED_SYSTEM_STATE = "dockedSystemState";
    public static ADD_FITTING_SYSTEM_STATE = "addFittingSystemState";
    public static ADD_FITTING_INFO = "addToSystemResponse";
    public static MANAGE_MODE_SYSTEM_STATE = "manageModeSystemState";
    public static SYSTEM_CREATION_SUCCESS = "systemCreationSuccess";
    public static CATEGORY_CREATION_SUCCESS = "categoryCreationSuccess";
    public static MSG_TITLE = "msgTitle";
    public static MSG_CONTENT = "msgContent";
    public static PANEL_DATA_RESPONSE = 'applyPanelDataResponse';
    public static DOCKABLE_CIRCUIT = 'dockableCircuit';
    public static ADD_TO_SYSTEM_ALERT = "addToSystemAlert";
    public static CONFIGURATION_LOCATION = 'configurationLocation';
    public static PROJECT_CREATION_SUCCESS = "addNewProjectSuccess";

    public static MANAGE_MODE_SOURCE_SYSTEM_STATE = "manageModeSourceSystemState";
    public static MANAGE_MODE_DESTINATION_SYSTEM_STATE = "manageModeDestinationSystemState";
    public static SYSTEM_DELETED_SUCCESS = "systemDeletedSuccess";
    public static SYSTEM_RENAMED_SUCCESS = "systemRenamedSuccess";
    public static CATEGORY_RENAMED_SUCCESS = "categoryRenamedSuccess";
    public static PLACECOUPLING_RESPONSE = "PlaceCouplingResponse";
    public static CONVERTSYSTEM_RESPONSE = "ConvertSystemResponse";
    public static CONVERT_OPTION_TITLE = "convertOptionTitle";
    public static PANEL_LIST = "panelList";
    public static PROJECT_LIST = "projectList";
    public static SCOPE = 'scope';
    public static STORAGE = 'storage'
    public static ELEMENT_SELECTION_STATUS = "ElementSelectionStatus";
    public static DOCKABLE_PANEL_DATA_RESPONSE = 'dockableApplyPanelDataResponse';
    public static ADD_FITTING_MODE_CLICKED = "addFittingModeClicked";
    public static SELECTED_SYSTEM_NAME = "SelectedSystemName";
    static DOCKABLE_PANEL_DATA_FITTING_COUNT = "dockablePanelDataFittingCount";

    //#region Annotation Settings data

    //local storage keys for annotation settings
    // all data from xml file
    public static ANNOTATION_SETTINGS_DATA_FROM_XML_NAME = "annotationSettingsDataFromXML";

    public static GET_ANNOTATION_SETTINGS_INFO_METHOD_NAME = "GetAnnotationSettingsInfo";
    public static SAVE_ANNOTATION_SETTINGS_INFO_METHOD_NAME = "SaveAnnotationSettingsInfo";
    public static GET_DISPLAY_UNITS_METHOD_NAME = "GetDisplayUnits";
    public static GET_TAG_LOCATION_PATH_METHOD_NAME = "GetTagLocationPath";
    public static IS_CURRENT_SELECTION_VALID_METHOD_NAME = "IsCurrentSelectionValid";
    public static APPLY_DATA_METHOD_NAME = "ApplyData";

    // cable tray data selections from local storage
    public static CABLE_TRAY_SIZE_DATA_SELECTION_NAME = 'cableTraySizeDataSelection';
    public static CABLE_TRAY_ELEVATION_DATA_SELECTION_NAME = 'cableTrayElevationDataSelection';
    public static CABLE_TRAY_ITEM_NUMBER_DATA_SELECTION_NAME = 'cableTrayItemNumberDataSelection';
    public static CABLE_TRAY_SPOOL_DATA_SELECTION_NAME = 'cableTraySpoolDataSelection';

    // conduit data selections from local storage
    public static CONDUIT_SETTINGS_SIZE_DATA_SELECTION_NAME = 'conduitSettingsSizeDataSelection';
    public static CONDUIT_SETTINGS_ELEVATION_DATA_SELECTION_NAME = 'conduitSettingsElevationDataSelection';
    public static CONDUIT_SETTINGS_ITEM_NUMBER_DATA_SELECTION_NAME = 'conduitSettingsItemNumberDataSelection';
    public static CONDUIT_SETTINGS_SPOOL_DATA_SELECTION_NAME = 'conduitSettingsSpoolDataSelection';

    //tag states from local storage
    public static CABLE_TRAY_TAGS_STATE = "cableTrayTagsState";
    public static CONDUIT_SETTINGS_TAGS_STATE = "conduitSettingsTagsState";


    // annotation settings tab names
    public static CONDUIT_SETTINGS_TAB_NAME = "ConduitSettings";
    public static CABLE_TRAY_TAB_NAME = "CableTray";

    // annotation settings tag label names
    public static SIZE_TAG_NAME = "Size Tag";
    public static ELEVATION_TAG_NAME = "Elevation Tag";
    public static ITEM_NUMBER_TAG_NAME = "Item Number Tag";
    public static SPOOL_TAG_NAME = "Spool Tag";

    // annotation settings names from xml
    public static SIZE_ANNOTATION_NAME = "Size";
    public static ELEVATION_ANNOTATION_NAME = "Elevation";
    public static ITEM_NUMBER_ANNOTATION_NAME = "Item No";
    public static SPOOL_ANNOTATION_NAME = "Spool";

    // annotation settings placement label names
    public static PLACEMENT_LABEL = "Placement";
    public static DEFAULT = "Default";
    public static ABOVE = "Above";
    public static CENTER = "Center";
    public static BELOW = "Below";

    // annotation settings offset label names
    public static OFFSET_LABEL = "Offset";
    public static X_OFFSET = "X-Offset";
    public static Y_OFFSET = "Y-Offset";

    // annotation settings occurrence label names
    public static OCCURRENCE_LABEL = "Occurrence";
    public static AT_SIZE_CHANGE = "At Size Change";
    public static AT_ELEVATION_CHANGE = "At Elevation Change";
    public static UPON_SIZE_OR_DIRECTION_CHANGE = "Upon Size or Direction Change";
    public static PER_SPOOL = "Per Spool";

    // annotation settings occurrence label names from xml
    public static DIRECTION = "Direction";
    public static SIZE_CHANGE = "Size Change";
    public static ELEVATION_CHANGE = "Elevation Change";
    public static ONE_ITEM = "One Item";

    // annotation settings properties label names
    public static PROPERTIES_LABEL = "Properties";
    public static SHOW_LEADER = "Show Leader";
    public static HORIZONTAL_TEXT = "Horizontal Text";
    public static SHOW_BORDER = "Show Border";

    // from xml file
    public static TRUE = "True";
    public static FALSE = "False";

    // annotation settings ignore straights under label names
    public static IGNORE_STRAIGHTS_LABEL = "Ignore straights under";

    // annotation settings location label names
    public static SIZE_LOCATION_LABEL = "Size Tag Location";
    public static ELEVATION_LOCATION_LABEL = "Elevation Tag Location";
    public static ITEM_NUMBER_LOCATION_LABEL = "Item Number Tag Location";
    public static SPOOL_LOCATION_LABEL = "Spool Tag Location";


    // annotation settings fitting location label names
    public static SIZE_FITTING_LOCATION_LABEL = "Fitting Size Tag Location";
    public static ELEVATION_FITTINGS_LOCATION_LABEL = "Fittings Elevation Tag Location";
    public static ITEM_NUMBER_FITTINGS_LOCATION_LABEL = "Fittings Item Number Tag Location";
    public static SPOOL_FITTINGS_LOCATION_LABEL = "Fittings Spool Tag Location";

    // annotation settings messages
    public static APPLY_DATA_SUCCESS = "Annotation Applied successfully.";
    public static PLEASE_SELECT_ONE_ELEMENT = "Please select at least one element.";
    public static VIEW_3D_UNLOCKED = "3D View is unlocked.";
    public static SELECTED_TAG_WRONG_CATEGORY = "Selected Tag is not of the Correct Category.";
    //#endregion

    // add to system messages 
    public static BACKUP_FAMILY = "Can't use backup family";
    public static NOT_METRIC_FAMILY = "Please verify whether family is in Metric or not before adding";
    public static NOT_IMPERIAL_FAMILY = "Please verify whether family is in Imperial or not before adding";
    public static FILE_NOT_AVAILABLE = "File not available";
    public static INTERNET_CONNECTION = "Connection to the internet is not detected and it is required";
    public static ALREADY_EXIST = "This fitting is already present in selected system";
    public static BUILDING_LAYOUT_TAB = "Please add content to 'BuildingLayout' tab";
    public static ACCESORIES_CUSTOM_CONTENT_TAB = "Please add content to 'Accessories / CustomContent' tab";
    public static ASSEMBLIES_TAB = "Please add content to 'Assemblies' tab";
    public static CUSTOM_CONTENT_TAB = "Please add content to 'CustomContent' tab";
    public static ACCESORIES_TAB = "Please add content to 'Accessories' tab";
    public static CONDUIT_FIELD_FAB_TAB = "Please add content to 'Conduit/FieldFab' tab";
    public static LADDER_CABLE_TRAY_TAB = "Please add content to 'Ladder Cable Tray' tab";
    public static CLEARANCE_FITTINGS = "Clearance and non-Clearance type fittings/tray cannot be in the same system";
    public static CHANNEL_CABLE_TRAY = "Please add content to 'Channel Cable Tray' tab";
    public static WIRE_MESH_CABLE_TRAY = "Please add content to 'Wire Mesh Cable Tray / BusWay / WireWay' tab";
    public static FAMILY_NOT_FOUND = "Family not found";
    public static UPDATED_FAMILIES = "Please use updated families and try again";
    public static ERROR = "Family cannot be null";
    public static WRONG_TAB = "Please add content to the correct tab";
    public static JUNCTION_BOX = "Please add only junction boxes to 'Accessories' tab.";
    public static BUILDING_LAYOUT_FAMILY = "This is not valid building data family.";
    public static PROJECT_ADDED_SUCCESSFULLY = "Project added successfully";
    public static PROJECT_ALREADY_EXISTS = "Project name already exists";
    public static NO_INTERNET = "No internet connection";
    public static ERROR_OCCURED = "Error occurred";
    public static SERVICE_UNAVAILABLE = "Service is unavailable at this time. Please yry after some time."
    //#endregion

    // System State Manager Keys
    public static Docked2Fitting = "FromDockedModeToAddFittingMode";
    public static Fitting2Docked = "FromAddFittingModeToDockedMode";
    public static Fitting2Manage = "FromFittingModeToManageMode";
    public static Manage2Fitting = "FromManageModeToAddFittingMode";
    public static GetSystems    = "GetSystems";
    public static HangerSpecification    = "hangerSpecifications";

    // Create/Remove/Rename System/Category Keys
    public static CategoryName = 'Category Name';
    public static SystemName = 'System Name';
    public static System = 'System';
    public static Category = 'Category';
    public static CreateCategoryReuqestName = 'CreateCategory';

    //Keys for message handler
    public static CheckCustomContentFamilies = "CheckIfMissingCustomFamilies";
    public static DownloadCustomContentFamilies = "DownloadCustomContentFamilies";
    public static CheckMissingFamilies = "CheckIfMissingFamilies";
    public static DownloadMissingFamilies = "DownloadMissingFamilies";
    public static CheckUnreferencedFamilies = "CheckIfUnreferencedFamilies";
    public static DownloadUnreferencedFamilies = "DownloadUnreferencedFamilies";
    public static CloseBtnClick = "CloseBtnClick";
    public static ApplyBtnClick = 'ApplyBtnClick'
    public static UpdateRetainValue = 'UpdateRetainValue'
    public static UpdateIsIgnoreValue = 'UpdateIsIgnoreValue'
    public static ValidateSelection = 'ValidateSelection'
    public static InitializeData = 'InitializeData'
    public static ChangeDialogDimensions = 'ChangeDialogDimensions'
    public static HangerSpecifications = 'hangerSpecifications'
    public static GetCategories = 'GetCategories'
    public static OnApplyClick = 'OnApplyClick'
    public static OnFolderPickerClick = 'OnFolderPickerClick'
    public static GetFittingsBySystemNameAndCategory = 'GetFittingsBySystemNameAndCategory'
    public static GetRootPath = 'GetRootPath'
    public static GetHangerAndClearanceValues = 'GetHangerAndClearanceValues'
    public static GetCircuitList = 'GetCircuitList'
    public static GetProjectList = 'GetProjectList'
    public static GetWireSpecList = 'GetWireSpecList'
    public static GetProcessStatus = 'GetProcessStatus'
    public static CheckPanelSystem = 'CheckPanelSystem'
    public static GetPanelList = 'GetPanelList'
    public static UpdateIsHangerNeeded = 'UpdateIsHangerNeeded'
    public static UpdateIsClearance    = 'UpdateIsClearance'
    public static UpdateIsOnlyFitting = 'UpdateIsOnlyFitting'
    public static rootPath: string= 'rootPath'
    public static SelectionExists = 'SelectionExists'
    public static DownloadFitting = 'DownloadFitting'
    public static SetRemoveDefaultFitting = 'SetRemoveDefaultFitting'
    public static EnableDisableFitting = 'EnableDisableFitting'
    public static DeleteItem = 'DeleteItem'
    public static CheckInvalidShortcuts = 'CheckInvalidShortcuts'
    public static GetConfigurationLocation = 'GetConfigurationLocationPath'
    public static OnApplyPreferencesClick = 'OnApplyPreferencesClick'
    public static OnApplyShortcutsClick = 'OnApplyShortcutsClick'
    public static LoadSystemModifiersKeys = 'LoadSystemModifiersKeys'
    public static LoadSystem = 'LoadSystem'
    public static OnImportClick = 'OnImportClick'
    public static OnBrowseClick = 'OnBrowseClick'
    public static ChangeHeight = 'ChangeHeight'
    public static OnApplyButtonClick = 'OnApplyButtonClick'
    public static OnToolBeltItemClick = 'OnToolBeltItemClick'
    public static ShowWindow = 'ShowWindow'
    public static OnCloseWindow = 'OnCloseWindow'
    public static OnClosePopupAction = 'OnClosePopupAction'
    public static GetCurateGroups = 'GetCurateGroups'
    public static GetInstallTypes = 'GetInstallTypes'
    public static GetManufacturers = 'GetManufacturers'
    public static GetProductTypes = 'GetProductTypes'
    public static GetSubProductTypes = 'GetSubProductTypes'
    public static GetMaterialTypes = 'GetMaterialTypes'
    public static GetTreeViewRootDirectory = 'GetTreeViewRootDirectory'
    public static UpdateNodeOnExpansionChanged = 'UpdateNodeOnExpansionChanged'
    public static LogicToExecuteForPasteItems = 'LogicToExecuteForPasteItems'
    public static CheckIfClearanceTypeMatchForBothSystems = 'CheckIfClearanceTypeMatchForBothSystems'
    public static CheckForDuplicateItems = 'CheckForDuplicateItems'
    public static GetProjectsList = 'GetProjectsList'
    public static AddProject = 'AddProject'
    public static OnAddProjectClick = 'OnAddProjectClick'
    public static ApplyPanelDataLogic = 'ApplyPanelDataLogic'
    public static GetVisibleInvisibleSystems = 'GetVisibleInvisibleSystems'
    public static OnExportButtonClicked = 'OnExportButtonClicked'
    public static ConfigurationLocationDialogName = 'Change Configuration Location';
    public static LogicToExecuteForCopyCategory: string = 'LogicToExecuteForCopyCategory';
    public static CheckForDuplicateItemsInDestForCopyCategory: string = 'CheckForDuplicateItemsInDestForCopyCategory';

    //general Keys 
    public static ConduitId = 'ConduitId';
    public static AddDataParameters = 'Add Data Parameters';
    public static ConvertSystem = 'Convert System';
    public static PlaceCouplings = 'Place Couplings';
    public static Convert = 'Convert';
    public static Place = 'Place';
    public static Conduit = 'Conduit';
    public static FieldFabConduit = 'FieldFabConduit';

    //Confirmation keys
    public static Dismiss = 'Dismiss';
    public static No = 'No';
    public static Yes = 'Yes';

    //Keys for right click menu options
    public static DownloadLatestFitting = 'download latest fitting';
    public static SetAsDefault = 'set as default';
    public static RemoveDefault = 'remove default';
    public static Paste = 'Paste';
    public static Copy = 'copy';
    public static Edit = 'edit';
    public static Enable = 'enable';
    public static Disable = 'disable';
    public static Delete = 'delete';
    public static ShowInEnclosingFolder = 'show in enclosing folder';
    public static CreateSystem = "Create System"
    public static RenameSystem = "Rename System"
    public static RemoveSystem = "Remove System"
    public static CreateCategory = "Create Category"
    public static RemoveCategory = "Remove Category"
    public static RenameCategory = "Rename Category"
    public static CopyCategoryToSystem = "Copy Category to System"
    public static ShowInEnclosingFolderLabel = "Show in Enclosing Folder"

    //keys for copy fittings
    public static CopiedItems = "copiedItems";
    public static DuplicateItemsUpdate = "duplicateItemsUpdate";
    public static ReplaceItemsUpdate = "replaceItemsUpdate";
    public static SrcCopiedItems ="srcCopiedItems";
    public static IsCustomContent = "isCustomContent";
    public static CanExecutePasteLogic = "canExecutePasteLogic";
    public static ReplaceItemTitle = 'Replace Item';
    public static ReplaceItemContent = 'Do you wish to replace the ';
    public static FittingsBelogsTo = "Fittings belong to '";
    public static PleasePasteIn = "' tab. Please paste in '";   

    //Keys for copy category
     public static CopyCategoryReplaceDuplicate: string = "copyCategoryReplaceDuplicate";
    public static  CopyCategoryIsHangerSetUp: string = "copyCategoryIsHangerSetUp";
    public static  ShowHangerSetUp: string = "showHangerSetUp";
    public static  BuildingLayout: string = "buildinglayout";
    public static  CopyCategory: string = "copyCategory";

    
    //Keys for right click messages
    public static TitleForUnableToDownloadLatestFitting = 'Unable to download latest fitting';
    public static BodyForUnableToDownloadLatestFitting = this.TitleForUnableToDownloadLatestFitting + '. Please contact administrator';
    public static TitleForDefaultPosition = 'Setting default position';
    public static BodyForUnavailableDefaultPosition = ' not available to set Default Position.';
    public static BodyForNoSystemDef = 'No SystemDef available.';
    public static BodyForErrorDefaultPosition = 'Error encountered while setting default position. Please try again.';
    public static TitleForDisableEnablePosition = 'Enable/disable position';
    public static BodyForErrorDisableEnablePosition = 'Error encountered while disable/enable. Please try again.';

    //Keys for download missing/unreferenced families messages
    public static TitleForUnableToDownloadMissingFamilies = 'Unable to download missing families';
    public static BodyForUnableToDownloadMissingFamilies = this.TitleForUnableToDownloadMissingFamilies + '. Please contact administrator';
    public static MissingFamilies = 'missing families';
    public static UnreferencedFamilies = 'unreferenced families for ';
    public static DownloadMissingFamiliesTitle = 'Download missing families';
    public static DownloadMissingFamiliesBody = 'SysQue has found there are families missing. Would you like to download these now?';
    public static DownloadUnreferencedFamiliesTitle = 'Download unreferenced families';
    public static DownloadUnreferencedFamiliesBody = 'The system has found that there are unreferenced families in your systems, would you like the system to download these for you now?';
    public static TitleForUnableToDownloadUnreferencedamilies = 'Unable to download unreferenced families';
    public static BodyForUnableToDownloadUnreferencedFamilies = this.TitleForUnableToDownloadUnreferencedamilies + '. Please contact administrator';
    public static NoRootPath = 'No Root Path selected';
    public static SelectRootPath = 'Please select Root Path for the families.';

    //Keys for invalid shortcuts
    public static InvalidShortcutsTitle = 'Invalid shortcut';
    public static InvalidShortcutsBody = "Please re-assign Menu's shortkeys.";

    //Keys for windows
    public static ManageMode = 'ManageMode';
    public static AddFittingsMode = 'AddFittings';
    public static DockedMode = 'Dockable';
    public static ManageSrcKey = 'src';
    public static ManageDestKey = 'dest';
    public static AddFittingsKey = 'adf';
    public static DockableKey = 'sp';

    //Keys for messages for Apply Panel/Circuit Data from toolbelt
    public static SelectApplyPanelSelectionRequired = 'Structure Selection Required';
    public static SelectApplyPanelSelectionMismatch = 'Selection mismatch';
    public static SelectApplyPanelSelectionStructure = 'Please select some structure.';
    public static SelectApplyPanelSelectConduit = 'Please select conduits and try again.';
    public static SelectApplyPanelSuccessfully = 'Panel/Circuit Data successfully applied.';
    public static SelectFittingToApply = 'Please select fittings to Apply Panel/Circuit Data.';

    //Keys for messages for Apply Panel/Circuit Data from Dockable
    public static SelectDockableApplyPanelErrorTitle = 'Panel/Circuit Data failed';
    public static SelectDockableApplyPanelErrorBody = 'Invalid fitting(s) selection to Apply Panel/Circuit Data';
    public static SelectDockableApplyPanelApplied = 'Panel/Circuit Data applied';
    public static SelectDockableApplyPanelAppliedBody = 'Panel/Circuit Data applied for fitting(s) successfully.';

    //Keys for messages for Apply Wire Fill Spec Data from Dockable
    public static SelectDockableApplyWireFillErrorBody = 'Invalid fitting(s) selection to Apply Wire Fill Spec';
    public static SelectDockableApplyWireFillAppliedBody = 'Wire Fill Spec applied for';
    public static SelectDockableApplyWireFillAppliedWithFittingCount = 'fitting(s) successfully.';
    public static SelectDockableApplyWireFillErrorTitle = 'Wire Fill Spec failed';
    public static SelectDockableApplyWireFillApplied = 'Wire Fill Spec applied';
    
    //Keys for common messages for Apply Data from Dockable
    public static SelectDockableDataSelectConduitBody = 'Selection has cable trays, please select conduits only and try again.';
    public static SelectDockableDataSelectCableBody = 'Selection has conduits, please select cable trays only and try again.';

    //Keys for messages for copy fitting in manage mode
    public static CustomContentFitting = 'Fittings belong to CustomContent tab. Please paste in CustomContent tab.';
    public static BothSelectedSystemSame = 'Fittings are copied from selected system. Please paste in another system.';
    public static ClearanceSystemTypeMisMatch = 'Clearance and non-Clearance type fittings/trays cannot be in the same system.';
    public static DoReplaceExistingItem = "'already exists. Do you want to replace?";
    public static CategoryMismatched: string = "Fittings belong to '" ;
    public static CategoryMismatchedPart: string = "' tab.Please paste in '" ;
    public static CategoryMismatchedPart2: string = "' tab.";

    //Keys for messages for copy category in manage mode
    public static CopyCategoryClearanceSystemTypeMisMatchTitle: string ='Cannot paste in different type trays';
    public static CopyCategorySameSystem: string = 'The selected category already exists in the destination system.';
    public static CopyCategoryAlreadyExistPart: string = 'Some straight(s) or fitting(s) already exist in';
    public static CopyCategoryMismatched: string =  'The selected items must be copied to the ';
    public static CopyCategoryMismatchedPart: string = ' category.';
    public static CopyCategoryDoReplaceExistingPart: string = 'Do you want to replace?';
    public static CopyCategoryDoReplaceExistingTitle : string='Some fitting(s) exist';
    public static CopyCategoryDoReplaceExistingBody: string = "'Do you wish to replace the' ";
    public static HangerSetUpAlertBody: string = 'To use the hangers in this system you will need to set them up, would you like to do this now?';
    public static HangerSetUpAlertTitle: string = 'Specification details missing';

    public static NameMustNotStartWithNumber = 'Name must start with alphabetic character';
    public static TitleForDeleteFitting = 'Delete Process';
    public static TitleForUnableDelete = "At least one ";
    public static BodyForDeleteFitting = 'Do you want to delete?';
    public static BodyForUnableDelete = "Can't delete ";
    public static BodyForErrorDelete = 'Error encountered while deleting. Please try again.';
    public static ErrorCategoryOptions = 'Some error occurred. Please try again.';
    public static SystemExportSuccess = "SysQue Systems exported successfully";
    public static NoSysQueSystem = 'Please select SysQue Systems';
    public static NameAlreadyExists = ' name already exists';
    public static GenericTab = 'Generic Tab name not allowed in CustomContent';

    // Keys for System Manager
    public static ContainmentKey = 'Containment';
    public static AllSystemKey = 'All Systems';
    public static DialogName = 'System Manager';
    public static ImportButton = 'Import System(s)';
    public static ExportButton = 'Export System(s)';
    public static CancelRequestButton = 'Cancel Request';
    public static AddSystemButton = 'Add System';
    public static ColumnsName: string[] = ['Order', 'Visible', 'Description'];

    // Keys for Change Configuration Location
    public static PathLabel = 'Current path';
    public static ApplyButton = 'Apply';
    public static RevertButton = 'Revert to default';

    // Keys for Import Schedule
    public static ScheduleButton = "Schedule name";
    public static ImportScheduleButton = "Import";
   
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
    ["create-category-dialog", GlobalConstants.CREATE_CATEGORY_NAME_DIALOG],
    ["rename-category-dialog", GlobalConstants.RENAME_CATEGORY_NAME_DIALOG],
    ["remove-category-dialog", GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG],
    ["apply-panel-data-dialog", GlobalConstants.APPLY_PANEL_DATA_NAME_DIALOG],
    ["configuration-location-dialog", GlobalConstants.CONFIGURATION_LOCATION_NAME_DIALOG],
    ["place-coupling-dialog", GlobalConstants.PLACE_COUPLING_DIALOG],
    ["convert-system-dialog", GlobalConstants.CONVERT_SYSTEM_DIALOG],
    ["apply-conduit-id", GlobalConstants.APPLY_CONDUIT_ID_DIALOG],
    ["apply-equipment-device-id", GlobalConstants.APPLY_EQUIPMENT_ID_DIALOG],
    ["add-fitting", GlobalConstants.ADD_FITTING_DIALOG],
    ["annotation-settings-dialog", GlobalConstants.ANNOTATION_SETTINGS_DIALOG],
    ["specification-settings-dialog", GlobalConstants.SPECIFICATION_SETTINGS_DIALOG],
    ["electrical-settings-dialog", GlobalConstants.ELECTRICAL_SETTINGS_DIALOG],
    ["cable-tray-family-information-dialog", GlobalConstants.CABLE_TRAY_FAMILY_INFORMATION_DIALOG],
    ["field_fab-family-information-dialog", GlobalConstants.FIELD_FAB_FAMILY_INFORMATION_DIALOG],
    ["system-manager-dialog", GlobalConstants.SYSTEM_MANAGER_DIALOG],
    ["add-new-project-dialog", GlobalConstants.ADD_NEW_PROJECT_DIALOG],
    ["exceeding-max-angle", GlobalConstants.PROJECT_DATA_DIALOG]
])
