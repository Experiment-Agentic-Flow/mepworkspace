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
  public static DUPLICATE_SYSTEM_NAME_DIALOG: string = 'Duplicate System';
  public static CREATE_CATEGORY_NAME_DIALOG: string = 'Create Category';
  public static RENAME_CATEGORY_NAME_DIALOG: string = 'Rename Category';
  public static REMOVE_CATEGORY_NAME_DIALOG: string = 'Remove Category';
  public static APPLY_PANEL_DATA_NAME_DIALOG: string = 'Apply Panel/Circuit Data';
  public static CONFIGURATION_EXPORT_DIALOG: string = 'Configuration Export';
  public static CONFIGURATION_LOCATION_NAME_DIALOG: string = 'Configuration Location';
  public static PLACE_COUPLING_DIALOG: string = 'Place Coupling';
  public static CONVERT_SYSTEM_DIALOG: string = 'Convert System';
  public static APPLY_CONDUIT_ID_DIALOG: string = 'Apply Conduit ID';
  public static APPLY_EQUIPMENT_ID_DIALOG: string = 'Apply Equipment/Device ID';
  public static ADD_FITTING_DIALOG: string = 'Add Fittings';
  public static ANNOTATION_SETTINGS_DIALOG: string = 'Annotations Settings';
  public static SPECIFICATION_SETTINGS_DIALOG: string = 'Specification Settings';
  public static CABLE_TRAY_FAMILY_INFORMATION_DIALOG: string = 'Cable Tray Family Information';
  public static CONDUIT_FAMILY_INFORMATION_DIALOG: string = 'Conduit Family Information';
  public static JUNCTION_BOX_FAMILY_INFORMATION_DIALOG: string = 'Junction Box Family Information';
  public static FIELD_FAB_FAMILY_INFORMATION_DIALOG: string = 'Field Fab Family Information';
  public static SYSTEM_MANAGER_DIALOG: string = 'System Manager';
  public static ELECTRICAL_SETTINGS_DIALOG: string = 'Electrical Settings';
  public static ADD_NEW_PROJECT_DIALOG: string = 'Add New Project';
  public static PROJECT_DATA_DIALOG: string = 'Check for Exceeding Max Angle';
  public static FIELDFAB_MARKS_DIALOG: string = 'Field fab';
  public static CONDUITRUN_EDIT_DIALOG: string = 'Conduit Run Edit';
  public static ALIGN_COUPLINGS_DIALOG: string = 'Align Couplings';
  public static OBJECT_UNITE_DIALOG: string = 'Object Unite';
  public static IMPORT_SYSTEMS_DIALOG = 'Import Systems';
  public static ASSIGN_PROJECT_DIALOG = 'Assign Project';

  //local storage keys
  public static SYSTEM_STATE: string = 'systemState';
  public static SELECTED_TAB_CURATE_SEARCH: string = 'Curate Search';
  public static SELECTED_TAB_TREE_VIEW: string = 'Tree View';
  public static SYSTEM_INFO: string = 'systemInfo';
  public static ADD_FITTING_INFO: string = 'addToSystemResponse';
  public static MANAGE_MODE_SYSTEM_STATE: string = 'manageModeSystemState';
  public static SYSTEM_CREATION_SUCCESS: string = 'systemCreationSuccess';
  public static CATEGORY_CREATION_SUCCESS: string = 'categoryCreationSuccess';
  public static MSG_TITLE: string = 'msgTitle';
  public static MSG_CONTENT: string = 'msgContent';
  public static PANEL_DATA_RESPONSE: string = 'applyPanelDataResponse';
  public static DOCKABLE_CIRCUIT: string = 'dockableCircuit';
  public static ADD_TO_SYSTEM_ALERT: string = 'addToSystemAlert';
  public static CONFIGURATION_LOCATION: string = 'configurationLocation';
  public static PROJECT_CREATION_SUCCESS: string = 'addNewProjectSuccess';
  public static IMPORT_SYSTEMS_FILE = 'ImportSystemsFile';
  public static IMPORT_SYSTEMS_SUCCESS = 'importSystemsSuccess';
  public static SYSQUE_ELECTRICAL_STATE_KEY = 'dockedSystemState';

  public static MANAGE_MODE_SOURCE_SYSTEM_STATE: string = 'manageModeSourceSystemState';
  public static MANAGE_MODE_DESTINATION_SYSTEM_STATE: string = 'manageModeDestinationSystemState';
  public static SYSTEM_DELETED_SUCCESS: string = 'systemDeletedSuccess';
  public static SYSTEM_RENAMED_SUCCESS: string = 'systemRenamedSuccess';
  public static SYSTEM_DUPLICATED_SUCCESS: string = 'systemDuplicatedSuccess';
  public static CATEGORY_RENAMED_SUCCESS: string = 'categoryRenamedSuccess';
  public static PLACECOUPLING_RESPONSE: string = 'PlaceCouplingResponse';
  public static CONVERTSYSTEM_RESPONSE: string = 'ConvertSystemResponse';
  public static CONVERT_OPTION_TITLE: string = 'convertOptionTitle';
  public static PANEL_LIST: string = 'panelList';
  public static PROJECT_LIST: string = 'projectList';
  public static SCOPE: string = 'scope';
  public static STORAGE = 'storage';
  public static ELEMENT_SELECTION_STATUS: string = 'ElementSelectionStatus';
  public static DOCKABLE_PANEL_DATA_RESPONSE: string = 'dockableApplyPanelDataResponse';
  public static ADD_FITTING_MODE_CLICKED: string = 'addFittingModeClicked';
  public static SELECTED_SYSTEM_NAME: string = 'SelectedSystemName';
  public static DOCKABLE_PANEL_DATA_FITTING_COUNT: string = 'dockablePanelDataFittingCount';
  public static PROJECT_PARAMS: string = 'projectParams';
  public static UPDATE_PROJECT_PARAMS_SIZES: string = 'updateAssignParametersSizesState';
  public static SHOW_NON_STANDARD_RESPONSE: string = 'showNonStandardResponse';
  public static ROTATE_ELEMENT_RESPONSE: string = 'rotateElementResponse';
  public static SHIFT_SEGMENT_RESPONSE: string = 'shiftSegmentResponse';
  public static WORKSHARING_SYNC_NECESSARY = 'worksharingSyncNecessary';
  public static WORKSHARING_PROGRESS_START = 'worksharingProgressStart';
  public static DUPLICATION_DEFAULT_TYPE_NOT_FOUND = 'duplicationDefaultTypeNotFound';

  //#region Annotation Settings data

  //local storage keys for annotation settings
  // all data from xml file
  public static ANNOTATION_SETTINGS_DATA_FROM_XML_NAME: string = 'annotationSettingsDataFromXML';

  public static GET_ANNOTATION_SETTINGS_INFO_METHOD_NAME: string = 'GetAnnotationSettingsInfo';
  public static SAVE_ANNOTATION_SETTINGS_INFO_METHOD_NAME: string = 'SaveAnnotationSettingsInfo';
  public static GET_DISPLAY_UNITS_METHOD_NAME: string = 'GetDisplayUnits';
  public static GET_TAG_LOCATION_PATH_METHOD_NAME: string = 'GetTagLocationPath';
  public static IS_CURRENT_SELECTION_VALID_METHOD_NAME: string = 'IsCurrentSelectionValid';
  public static APPLY_DATA_METHOD_NAME: string = 'ApplyData';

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
  public static CABLE_TRAY_TAGS_STATE = 'cableTrayTagsState';
  public static CONDUIT_SETTINGS_TAGS_STATE = 'conduitSettingsTagsState';

  // annotation settings tab names
  public static CONDUIT_SETTINGS_TAB_NAME: string = 'ConduitSettings';
  public static CABLE_TRAY_TAB_NAME: string = 'CableTray';

  // annotation settings tag label names
  public static SIZE_TAG_NAME: string = 'Size Tag';
  public static ELEVATION_TAG_NAME: string = 'Elevation Tag';
  public static ITEM_NUMBER_TAG_NAME: string = 'Item Number Tag';
  public static SPOOL_TAG_NAME: string = 'Spool Tag';

  // annotation settings names from xml
  public static SIZE_ANNOTATION_NAME: string = 'Size';
  public static ELEVATION_ANNOTATION_NAME: string = 'Elevation';
  public static ITEM_NUMBER_ANNOTATION_NAME: string = 'Item No';
  public static SPOOL_ANNOTATION_NAME: string = 'Spool';

  // annotation settings placement label names
  public static PLACEMENT_LABEL: string = 'Placement';
  public static DEFAULT: string = 'Default';
  public static ABOVE: string = 'Above';
  public static CENTER: string = 'Center';
  public static BELOW: string = 'Below';

  // annotation settings offset label names
  public static OFFSET_LABEL: string = 'Offset';
  public static X_OFFSET: string = 'X-Offset';
  public static Y_OFFSET: string = 'Y-Offset';

  // annotation settings occurrence label names
  public static OCCURRENCE_LABEL: string = 'Occurrence';
  public static AT_SIZE_CHANGE: string = 'At Size Change';
  public static AT_ELEVATION_CHANGE: string = 'At Elevation Change';
  public static UPON_SIZE_OR_DIRECTION_CHANGE: string = 'Upon Size or Direction Change';
  public static PER_SPOOL: string = 'Per Spool';

  // annotation settings occurrence label names from xml
  public static DIRECTION: string = 'Direction';
  public static SIZE_CHANGE: string = 'Size Change';
  public static ELEVATION_CHANGE: string = 'Elevation Change';
  public static ONE_ITEM: string = 'One Item';

  // annotation settings properties label names
  public static PROPERTIES_LABEL: string = 'Properties';
  public static SHOW_LEADER: string = 'Show Leader';
  public static HORIZONTAL_TEXT: string = 'Horizontal Text';
  public static SHOW_BORDER: string = 'Show Border';

  // from xml file
  public static TRUE: string = 'True';
  public static FALSE: string = 'False';

  // annotation settings ignore straights under label names
  public static IGNORE_STRAIGHTS_LABEL: string = 'Ignore straights under';

  // annotation settings location label names
  public static SIZE_LOCATION_LABEL: string = 'Size Tag Location';
  public static ELEVATION_LOCATION_LABEL: string = 'Elevation Tag Location';
  public static ITEM_NUMBER_LOCATION_LABEL: string = 'Item Number Tag Location';
  public static SPOOL_LOCATION_LABEL: string = 'Spool Tag Location';

  // annotation settings fitting location label names
  public static SIZE_FITTING_LOCATION_LABEL: string = 'Fitting Size Tag Location';
  public static ELEVATION_FITTINGS_LOCATION_LABEL: string = 'Fittings Elevation Tag Location';
  public static ITEM_NUMBER_FITTINGS_LOCATION_LABEL: string = 'Fittings Item Number Tag Location';
  public static SPOOL_FITTINGS_LOCATION_LABEL: string = 'Fittings Spool Tag Location';

  // annotation settings messages
  public static APPLY_DATA_SUCCESS: string = 'Annotation Applied successfully.';
  public static PLEASE_SELECT_ONE_ELEMENT: string = 'Please select at least one element.';
  public static VIEW_3D_UNLOCKED: string = '3D View is unlocked.';
  public static SELECTED_TAG_WRONG_CATEGORY: string = 'Selected Tag is not of the Correct Category.';
  //#endregion

  //#region Family Information

  //labels
  public static NEW_CABLE_TRAY_TITLE: string = 'New CableTray';
  public static NEW_CONDUIT_TITLE: string = 'New Conduit';
  public static ITEM_TYPE_LABEL: string = 'Item Type';
  public static CABLE_TRAY_NAME_LABEL: string = 'Cable Tray Name';
  public static CONDUIT_NAME_LABEL: string = 'Conduit Name';
  public static MANUFACTURER_LABEL: string = 'Manufacturer';
  public static MATERIAL_LABEL: string = 'Material';
  public static ADDED_WIRE_LENGTH_LABEL = 'Additional Wire Length';
  public static ID_LABEL: string = 'Id';
  public static LENGTH_LABEL: string = 'Length';
  public static SERVICE_TYPE_LABEL: string = 'Service Type';
  public static MAX_BEND_ANGLE_LABEL: string = 'Max Bend Angle';
  public static CONNECTORS_LABEL: string = 'Connectors';
  public static SUPPORT_DISCIPLINE_LABEL: string = 'Support Discipline';
  public static INSTANCE_DESCRIPTION_LABEL: string = 'Instance Description';
  public static TYPE_DESCRIPTION_LABEL: string = 'Type Description';
  public static PROJECT_DATA_LABEL: string = 'Project Data';
  public static PANEL_CIRCUIT_LABEL: string = 'Panel Circuit';
  public static WALL_TYPE_LABEL: string = 'Wall Type';
  public static SIZE_RANGE_LABEL: string = 'Size Range';
  public static HANGER_LABEL: string = 'Hanger';

  public static UNION: string = 'Union';
  public static TRANSITION: string = 'Transition';
  public static NORMAL: string = 'Normal';
  public static MULTI_PORT: string = 'MultiPort';

  public static ENABLED: string = 'Enabled';
  public static DISABLED: string = 'Disabled';
  public static ON: string = 'On';
  public static OFF: string = 'Off';
  public static YES: string = 'Yes';
  public static NO: string = 'No';

  public static GET_ADD_FAMILY_INFORMATION_METHOD_NAME: string = 'GetAddFamilyInformation';
  public static GET_ADD_FAMILY_INFORMATION_DIALOG_TYPE: string = 'GetAddFamilyInformationDialogType';
  public static SAVE_FAMILY_INFORMATION_IN_XML: string = 'SaveFamilyInformationInXml';

  public static FAMILY_INFORMATION_ITEM: string = 'familyInformationItem';
  public static EDIT_FAMILY_INFORMATION_ITEM: string = 'editFamilyInformationItem';
  public static INPUT_DATA_FROM_ITEM: string = 'inputDataFromItem';
  public static FAMILY_INFORMATION_RESPONSE: string = 'familyInformationResponse';
  public static FAMILY_INFORMATION_DIALOG_WAS_CREATED: string = 'addFamilyInformationDialogWasCreated';

  public static IMPERIAL_HANGERS: string = '\\imperial\\hangers\\';
  public static METRIC_HANGERS: string = '\\metric\\hangers\\';

  public static ELECTRICAL_TYPE_ITEMS: string = 'ElectricalTypeItems';
  public static ADD_DEFAULT_ITEM: string = 'AddDefaultItem';
  public static METRIC: string = 'Metric';
  public static IMPORT_EXPORT_EXCEL_RESPONSE: string = 'ImportExportExcelResult';
  public static PARAMETER_TEXT_MULTIPLE_VALUES: string = 'Multiple values';

  //family information messages
  public static PLEASE_UPDATE_FAMILIES_AND_TRY_AGAIN: string = 'Please use updated families and try again.';
  public static PLEASE_ENTER_ID_FIELD: string = 'Please enter ID field.';
  public static CABLE_TRAY_ALREADY_EXISTS_IN_ANOTHER_SYSTEM: string =
    'Cable Tray Name already exists in another system. Please enter another name.';
  public static CONDUIT_ALREADY_EXISTS_IN_ANOTHER_SYSTEM: string =
    'Conduit Name already exists in this System. Please provide other name.';
  public static CABLE_TRAY_NAME_ALREADY_EXISTS_IN_REVIT: string = 'Cable tray name already exists in Revit.';
  public static THIS_FAMILY_IS_ALREADY_ADDED_IN_SYSTEM: string = 'This family is already added in system.';
  public static LENGTH_SHOULD_BE_GREATER_THAN_ZERO: string = 'Length should be greater than 0.';
  public static PLEASE_ENTER_CABLE_TRAY_NAME: string = 'Please enter Cable Tray Name.';
  public static FAILED_TO_IMPORT: string = 'Failed to import.';
  public static EXPORTED_SUCCESSFULLY: string = 'Successfully exported ';
  public static ASSIGN_PROJECT_PARAMETER_ERROR: string = 'Something went wrong. Please contact administrator.';
  public static MODIFY_PROJECT_PARAMS_ERROR = 'Please enter the values for the selected parameter';
  public static IMPORTED_SUCCESSFULLY = 'Data added successfully';
  public static DUPLICATE_PARAMETER_ERRORS = 'Please select unique project parameter.';
  public static INPUT_PARAMETER_NAME_ERROR = 'Please select project parameter(s).';
  public static INPUT_PARAMETER_VALUE_ERROR = 'Please enter value for project parameter.';

  //#endregion

  // add to system messages
  public static BACKUP_FAMILY: string = "Can't use backup family";
  public static NOT_METRIC_FAMILY: string = 'Please verify whether family is in Metric or not before adding';
  public static NOT_IMPERIAL_FAMILY: string = 'Please verify whether family is in Imperial or not before adding';
  public static FILE_NOT_AVAILABLE: string = 'File not available';
  public static INTERNET_CONNECTION: string = 'Connection to the internet is not detected and it is required';
  public static ALREADY_EXIST: string = 'This fitting is already present in selected system';
  public static BUILDING_LAYOUT_TAB: string = "Please add content to 'BuildingLayout' tab";
  public static ACCESORIES_CUSTOM_CONTENT_TAB: string = "Please add content to 'Accessories / CustomContent' tab";
  public static ASSEMBLIES_TAB: string = "Please add content to 'Assemblies' tab";
  public static CUSTOM_CONTENT_TAB: string = "Please add content to 'CustomContent' tab";
  public static ACCESORIES_TAB: string = "Please add content to 'Accessories' tab";
  public static CONDUIT_FIELD_FAB_TAB: string = "Please add content to 'Conduit/FieldFab' tab";
  public static LADDER_CABLE_TRAY_TAB: string = "Please add content to 'Ladder Cable Tray' tab";
  public static CLEARANCE_FITTINGS: string =
    'Clearance and non-Clearance type fittings/tray cannot be in the same system';
  public static CHANNEL_CABLE_TRAY: string = "Please add content to 'Channel Cable Tray' tab";
  public static WIRE_MESH_CABLE_TRAY: string = "Please add content to 'Wire Mesh Cable Tray / BusWay / WireWay' tab";
  public static FAMILY_NOT_FOUND: string = 'Family not found';
  public static UPDATED_FAMILIES: string = 'Please use updated families and try again';
  public static ERROR: string = 'Family cannot be null';
  public static WRONG_TAB: string = 'Please add content to the correct tab';
  public static JUNCTION_BOX: string = "Please add only junction boxes to 'Accessories' tab.";
  public static BUILDING_LAYOUT_FAMILY: string = 'This is not valid building data family.';
  public static PROJECT_ADDED_SUCCESSFULLY: string = 'Project added successfully';
  public static PROJECT_ALREADY_EXISTS: string = 'Project name already exists';
  public static NO_INTERNET: string = 'No internet connection';
  public static ERROR_OCCURED: string = 'Error occurred';
  public static SERVICE_UNAVAILABLE: string = 'Service is unavailable at this time. Please yry after some time.';
  //#endregion

  // System State Manager Keys
  public static Docked2Fitting: string = 'FromDockedModeToAddFittingMode';
  public static Fitting2Docked: string = 'FromAddFittingModeToDockedMode';
  public static Fitting2Manage: string = 'FromFittingModeToManageMode';
  public static Manage2Fitting: string = 'FromManageModeToAddFittingMode';
  public static GetSystems: string = 'GetSystems';
  public static HangerSpecification: string = 'hangerSpecifications';

  // Create/Remove/Rename System/Category Keys
  public static CategoryName = 'Category Name';
  public static SystemName = 'System Name';
  public static System = 'System';
  public static Category = 'Category';
  public static CreateCategoryRequestName = 'CreateCategory';
  public static RenameCategoryRequestName = 'RenameCategory';

  //Keys for message handler
  public static HandleWpfDialogs: string = 'HandleWPpfDialogs';
  public static RightClickDrawingCommand: string = 'OnRightClickDrawingCommand';
  public static DrawingCommand: string = 'OnDrawingCommand';
  public static CheckCustomContentFamilies: string = 'CheckIfMissingCustomFamilies';
  public static DownloadCustomContentFamilies: string = 'DownloadCustomContentFamilies';
  public static CheckMissingFamilies: string = 'CheckIfMissingFamilies';
  public static DownloadMissingFamilies: string = 'DownloadMissingFamilies';
  public static CheckUnreferencedFamilies: string = 'CheckIfUnreferencedFamilies';
  public static DownloadUnreferencedFamilies: string = 'DownloadUnreferencedFamilies';
  public static CloseBtnClick: string = 'CloseBtnClick';
  public static ApplyBtnClick: string = 'ApplyBtnClick';
  public static UpdateRetainValue: string = 'UpdateRetainValue';
  public static UpdateIsIgnoreValue: string = 'UpdateIsIgnoreValue';
  public static ValidateSelection: string = 'ValidateSelection';
  public static InitializeData: string = 'InitializeData';
  public static ChangeDialogDimensions: string = 'ChangeDialogDimensions';
  public static HangerSpecifications: string = 'hangerSpecifications';
  public static GetCategories: string = 'GetCategories';
  public static OnApplyClick: string = 'OnApplyClick';
  public static OnFolderPickerClick: string = 'OnFolderPickerClick';
  public static GetFittingsBySystemNameAndCategory: string = 'GetFittingsBySystemNameAndCategory';
  public static GetRootPath: string = 'GetRootPath';
  public static GetCircuitList: string = 'GetCircuitList';
  public static GetProjectList: string = 'GetProjectList';
  public static GetWireSpecList: string = 'GetWireSpecList';
  public static GetProcessStatus: string = 'GetProcessStatus';
  public static CheckPanelSystem: string = 'CheckPanelSystem';
  public static GetPanelList: string = 'GetPanelList';
  public static UpdateIsHangerNeeded: string = 'UpdateIsHangerNeeded';
  public static UpdateIsClearance: string = 'UpdateIsClearance';
  public static ProcessFittingsOnly: string = 'OnProcessFittingsOnly';
  public static rootPath: string = 'rootPath';
  public static SelectionExists: string = 'SelectionExists';
  public static DownloadFitting: string = 'DownloadFitting';
  public static SetRemoveDefaultFitting: string = 'SetRemoveDefaultFitting';
  public static EnableDisableFitting: string = 'EnableDisableFitting';
  public static DeleteItem: string = 'DeleteItem';
  public static CheckInvalidShortcuts: string = 'CheckInvalidShortcuts';
  public static GetConfigurationLocation: string = 'GetConfigurationLocationPath';
  public static OnApplyPreferencesClick: string = 'OnApplyPreferencesClick';
  public static OnApplyShortcutsClick: string = 'OnApplyShortcutsClick';
  public static LoadSystemModifiersKeys: string = 'LoadSystemModifiersKeys';
  public static LoadSystem: string = 'LoadSystem';
  public static OnImportClick: string = 'OnImportClick';
  public static OnBrowseClick: string = 'OnBrowseClick';
  public static ChangeHeight: string = 'ChangeHeight';
  public static ChangeHeightAndWidth = 'ChangeHeightAndWidth';
  public static OnApplyButtonClick: string = 'OnApplyButtonClick';
  public static OnToolBeltItemClick: string = 'OnToolBeltItemClick';
  public static OnCloseWindow: string = 'OnCloseWindow';
  public static OnClosePopupAction: string = 'OnClosePopupAction';
  public static GetCurateGroups: string = 'GetCurateGroups';
  public static GetInstallTypes: string = 'GetInstallTypes';
  public static GetManufacturers: string = 'GetManufacturers';
  public static GetProductTypes: string = 'GetProductTypes';
  public static GetSubProductTypes: string = 'GetSubProductTypes';
  public static GetMaterialTypes: string = 'GetMaterialTypes';
  public static GetTreeViewRootDirectory: string = 'GetTreeViewRootDirectory';
  public static UpdateNodeOnExpansionChanged: string = 'UpdateNodeOnExpansionChanged';
  public static LogicToExecuteForPasteItems: string = 'LogicToExecuteForPasteItems';
  public static LogicToExecuteForCopyCategory: string = 'LogicToExecuteForCopyCategory';
  public static CheckForDuplicateItemsInDestForCopyCategory: string = 'CheckForDuplicateItemsInDestForCopyCategory';
  public static CheckIfClearanceTypeMatchForBothSystems: string = 'CheckIfClearanceTypeMatchForBothSystems';
  public static CheckForDuplicateItems: string = 'CheckForDuplicateItems';
  public static GetProjectsList: string = 'GetProjectsList';
  public static AddProject: string = 'AddProject';
  public static OnAddProjectClick: string = 'OnAddProjectClick';
  public static ApplyPanelDataLogic: string = 'ApplyPanelDataLogic';
  public static GetVisibleInvisibleSystems: string = 'GetVisibleInvisibleSystems';
  public static OnExportButtonClicked: string = 'OnExportButtonClicked';
  public static ConfigurationLocationDialogName: string = 'Change Configuration Location';
  public static GetAllImportSystems = 'GetAllImportSystems';
  public static GetSystemsFromConfiguration = 'GetSystemsFromConfiguration';
  public static OnSystemManagerItemClick = 'OnSystemManagerItemClick';
  public static ImportSystemsLogic = 'ImportSystemsLogic';
  public static DuplicateSystemRequestName = 'DuplicateSystem';
  public static OnCreateSystemDialogClick = 'OnCreateSystemDialogClick';
  public static OnRenameSystemDialogClick = 'OnRenameSystemDialogClick';
  public static ReadParametersFromDocument: string = 'ReadParametersFromDocument';
  public static OnModifyMenuItemClick: string = 'OnModifyMenuItemClick';
  public static ImportExcelClick: string = 'ImportExcelClick';
  public static ExportExcelClick: string = 'ExportExcelClick';
  public static SaveReorderedSystems = 'SaveReorderedSystems';
  public static RotateElement = 'OnRotateElement';
  public static ShiftSegment = 'OnShiftSegment';
  public static ProcessEnable = 'OnProcessingEnabled';
  public static ShowNonStandardCall = 'OnShowNonStandard';
  public static GetWorksharingStatus = 'GetWorksharingStatus';

  //general Keys
  public static ConduitId: string = 'ConduitId';
  public static AddDataParameters: string = 'Add Data Parameters';
  public static ConvertSystem: string = 'Convert System';
  public static PlaceCouplings: string = 'Place Couplings';
  public static Convert: string = 'Convert';
  public static Place: string = 'Place';
  public static Conduit: string = 'Conduit';
  public static FieldFabConduit: string = 'FieldFabConduit';
  public static ProcessFittingsOnlyKey: string = 'Process Fittings Only';
  public static ShowNonStandard: string = 'Show Non Standard';
  public static ProcessEnabled: string = 'Processing Enabled';
  public static Left: string = 'Left';
  public static Right: string = 'Right';

  //Keys for right click menu options
  public static DownloadLatestFitting: string = 'download latest fitting';
  public static SetAsDefault: string = 'set as default';
  public static RemoveDefault: string = 'remove default';
  public static Copy: string = 'copy';
  public static Edit: string = 'edit';
  public static Duplicate: string = 'duplicate';
  public static Enable: string = 'enable';
  public static Disable: string = 'disable';
  public static Delete: string = 'delete';
  public static ShowInEnclosingFolder: string = 'show in enclosing folder';
  public static CreateSystem: string = 'Create System';
  public static RenameSystem: string = 'Rename System';
  public static RemoveSystem: string = 'Remove System';
  public static CreateCategory: string = 'Create Category';
  public static RemoveCategory: string = 'Remove Category';
  public static RenameCategory: string = 'Rename Category';
  public static CopyCategoryToSystem: string = 'Copy Category to System';
  public static ShowInEnclosingFolderLabel: string = 'Show in Enclosing Folder';
  public static TakeOffAsMultiRackHanger: string = 'Take Off as MultiRack Hanger';
  public static PlaceHanger: string = 'Place Hanger';
  public static Dockable: string = 'Dockable';
  public static AddFittings: string = 'AddFittings';
  public static ManageMode: string = 'ManageMode';
  public static CopyMenu: string = 'Copy';
  public static DeleteMenu: string = 'Delete';
  public static DownloadLatestFittingMenu: string = 'Download Latest Fitting';
  public static ElectricalTypeItems: string = 'ElectricalTypeItems';
  public static AddDefaultItem: string = 'AddDefaultItem';
  public static DuplicateMenu: string = 'Duplicate';
  public static CustomContent: string = 'CustomContent';
  public static TakeOff = 'Take Off';
  public static Assemblies: string = 'Assemblies';
  public static MultiPort: string = 'MultiPort';
  public static TwoPointSaddle: string = 'Two Point Saddle';
  public static Kick90 = 'Kick 90';
  public static TakeOffCutIn = 'Take Off-Cut In';
  public static LadderCableTrayTee = 'LadderCableTrayTee';
  public static ChannelCableTrayTee = 'ChannelCableTrayTee';
  public static Saddle = 'saddle';
  public static ConduitCategory = 'Conduit';
  public static Stub = 'stub';
  public static EnableMenu = 'Enable';
  public static EditMenu = 'Edit';
  public static RemoveDefaultMenu = 'Remove default';
  public static SetAsDefaultMenu = 'Set as default';
  public static DisableMenu = 'Disable';
  public static BuildingLayoutCategory = 'BuildingLayout';
  public static FieldFabConduitCategory = 'FieldFabConduit';

  //keys for copy fittings
  public static CopiedItems = 'copiedItems';
  public static DuplicateItemsUpdate = 'duplicateItemsUpdate';
  public static ReplaceItemsUpdate = 'replaceItemsUpdate';
  public static SrcCopiedItems = 'srcCopiedItems';
  public static IsCustomContent = 'isCustomContent';
  public static CanExecutePasteLogic = 'canExecutePasteLogic';
  public static ReplaceItemTitle = 'Replace Item';
  public static ReplaceItemContent = 'Do you wish to replace the ';
  public static FittingsBelogsTo = "Fittings belong to '";
  public static PleasePasteIn = "' tab. Please paste in '";

  //Keys for copy category
  public static CopyCategoryReplaceDuplicate: string = 'copyCategoryReplaceDuplicate';
  public static CopyCategoryIsHangerSetUp: string = 'copyCategoryIsHangerSetUp';
  public static ShowHangerSetUp: string = 'showHangerSetUp';
  public static BuildingLayout: string = 'buildinglayout';
  public static CopyCategory: string = 'copyCategory';

  //Keys for messages
  public static TitleForUnableToDownloadLatestFitting: string = 'Unable to download latest fitting';
  public static BodyForUnableToDownloadLatestFitting: string =
    this.TitleForUnableToDownloadLatestFitting + '. Please contact administrator';
  public static TitleForDefaultPosition: string = 'Setting default position';
  public static BodyForUnavailableDefaultPosition: string = ' not available to set Default Position.';
  public static BodyForNoSystemDef: string = 'No SystemDef available.';
  public static BodyForErrorDefaultPosition: string =
    'Error encountered while setting default position. Please try again.';
  public static TitleForDisableEnablePosition: string = 'Enable/disable position';
  public static BodyForErrorDisableEnablePosition: string = 'Error encountered while disable/enable. Please try again.';
  public static ProcessEnabledStop: string = 'To resume, toggle "Processing Enabled" in your Toolbelt';
  public static ProcessEnabledTitle: string = 'Processing is paused';
  public static AssemblySelected: string =
    'The current selection contains one or more assemblies. Please disassemble or redefine the selection.';
  public static RotateElementIncorrectStructure: string = 'Please select proper structure for rotation.';
  public static RotateElementInvalidSelection: string =
    'Coupling besides the fitting/straight should be selected for rotation.';
  public static ShiftElementFieldFabSelected: string = "Can't move FieldFabConduit.";

  //Keys for messages for Apply Panel/Circuit Data from toolbelt
  public static SelectApplyPanelSelectionRequired: string = 'Structure Selection Required';
  public static SelectApplyPanelSelectionMismatch: string = 'Selection mismatch';
  public static SelectApplyPanelSelectionStructure: string = 'Please select some structure.';
  public static SelectApplyPanelSelectConduit: string = 'Please select conduits and try again.';
  public static SelectApplyPanelSuccessfully: string = 'Panel/Circuit Data successfully applied.';
  public static SelectFittingToApply: string = 'Please select fittings to Apply Panel/Circuit Data.';

  //Keys for messages for Apply Panel/Circuit Data from Dockable
  public static SelectDockableApplyPanelErrorTitle: string = 'Panel/Circuit Data failed';
  public static SelectDockableApplyPanelErrorBody: string = 'Invalid fitting(s) selection to Apply Panel/Circuit Data';
  public static SelectDockableApplyPanelApplied: string = 'Panel/Circuit Data applied';
  public static SelectDockableApplyPanelAppliedBody: string = 'Panel/Circuit Data applied for fitting(s) successfully.';

  //Keys for messages for Apply Wire Fill Spec Data from Dockable
  public static SelectDockableApplyWireFillErrorBody: string = 'Invalid fitting(s) selection to Apply Wire Fill Spec';
  public static SelectDockableApplyWireFillAppliedBody: string = 'Wire Fill Spec applied for';
  public static SelectDockableApplyWireFillAppliedWithFittingCount: string = 'fitting(s) successfully.';
  public static SelectDockableApplyWireFillErrorTitle: string = 'Wire Fill Spec failed';
  public static SelectDockableApplyWireFillApplied: string = 'Wire Fill Spec applied';

  //Keys for common messages for Apply Data from Dockable
  public static SelectDockableDataSelectConduitBody: string =
    'Selection has cable trays, please select conduits only and try again.';
  public static SelectDockableDataSelectCableBody: string =
    'Selection has conduits, please select cable trays only and try again.';

  //Keys for messages for copy fitting in manage mode
  public static CustomContentFitting = 'Fittings belong to CustomContent tab. Please paste in CustomContent tab.';
  public static BothSelectedSystemSame: string =
    'Fittings are copied from selected system. Please paste in another system.';
  public static ClearanceSystemTypeMisMatch: string =
    'Clearance and non-Clearance type fittings/trays cannot be in the same system.';
  public static DoReplaceExistingItem: string = "'already exists. Do you want to replace?";
  public static CategoryMismatched: string = "Fittings belong to '";
  public static CategoryMismatchedPart: string = "' tab.Please paste in '";
  public static CategoryMismatchedPart2: string = "' tab.";

  //Keys for messages for copy category in manage mode
  public static CopyCategoryClearanceSystemTypeMisMatchTitle: string = 'Cannot paste in different type trays';
  public static CopyCategorySameSystem: string = 'The selected category already exists in the destination system.';
  public static CopyCategoryAlreadyExistPart: string = 'Some straight(s) or fitting(s) already exist in';
  public static CopyCategoryMismatched: string = 'The selected items must be copied to the ';
  public static CopyCategoryMismatchedPart: string = ' category.';
  public static CopyCategoryDoReplaceExistingPart: string = 'Do you want to replace?';
  public static CopyCategoryDoReplaceExistingTitle: string = 'Some fitting(s) exist';
  public static CopyCategoryDoReplaceExistingBody: string = "'Do you wish to replace the' ";
  public static HangerSetUpAlertBody: string =
    'To use the hangers in this system you will need to set them up, would you like to do this now?';
  public static HangerSetUpAlertTitle: string = 'Specification details missing';

  public static NameMustNotStartWithNumber: string = 'Name must start with alphabetic character';
  public static TitleForDeleteFitting: string = 'Delete Process';
  public static TitleForUnableDelete: string = 'At least one ';
  public static BodyForDeleteFitting: string = 'Do you want to delete?';
  public static BodyForUnableDelete: string = "Can't delete ";
  public static BodyForErrorDelete: string = 'Error encountered while deleting. Please try again.';
  public static ErrorCategoryOptions = 'Some error occurred. Please try again.';
  public static SystemExportSuccess: string = 'SysQue Systems exported successfully';
  public static NoSysQueSystem: string = 'Please select SysQue Systems';
  public static NameAlreadyExists = ' name already exists';
  public static GenericTab = 'Generic Tab name not allowed in CustomContent';
  public static SystemError = 'System option error';

  // Keys for System Manager
  public static ContainmentKey: string = 'Containment';
  public static AllSystemKey: string = 'All Systems';
  public static DialogName: string = 'System Manager';
  public static ColumnsName: string[] = ['Order', 'Visible', 'Description'];
  public static ChangesSaveSuccessfully = 'Changes have been applied successfully';
  public static ReorderingFailed = 'Unable to save system order changes';

  // Keys for Change Configuration Location
  public static PathLabel: string = 'Current path';

  //#region Import System(s) Dialog

  public static ImportSystemTitle = 'Import System(s)';
  public static ErrorSystems = 'Error';
  public static ImportSystemFailed = 'Import System(s) failed';
  public static CheckSystemName = 'Please verify system name(s)';
  public static SystemNameExistsInConfiguration = 'System name already exist in Configuration';
  public static NameAlreadyInUse = 'Name is already in use';
  public static Exist = 'exist';
  public static Alphabet = 'alphabet';
  public static Same = 'same';

  //#endregion

  //#region Buttons name

  public static ScheduleButton = 'Schedule name';
  public static ImportButton = 'Import';
  public static ApplyButton: string = 'Apply';
  public static RevertButton: string = 'Revert to default';
  public static ImportSystemsButton: string = 'Import System(s)';
  public static ExportButton: string = 'Export System(s)';
  public static CancelRequestButton: string = 'Cancel Request';
  public static AddSystemButton: string = 'Add System';
  public static CancelButton: string = 'Cancel';
  public static CreateButton = 'Create';
  public static DuplicateButton = 'Duplicate';

  //#endregion

  //#region System Manager context menu

  public static DuplicateMenuItem = 'Duplicate';
  public static RenameMenuItem = 'Rename';
  public static SetComponentPriorityMenuItem = '"Set Component Priority"';
  public static DeleteMenuItem = 'Delete';

  //#endregion

  //#region Worksharing alerts

  public static WorksharingSyncNecessaryBody =
    'SysQue has made changes to your electrical elements. ' +
    'If you have other users that will require the use of SysQue Electrical elements, it is recommended that you Sync ' +
    'your project to Central and relinquish your elements before continuing.';
  public static WorksharingSyncNecessaryTitle = 'New changes in the model';

  public static WorksharingProgressTitle = 'Synchronizing Generics';
  public static WorksharingProgressBody = 'Includes Generic families, SysQue Connect, Annotations and Materials';

  public static DuplicationDefaultTypeNotFoundTitle = 'Default Conduit/CableTray type not available';
  public static DuplicationDefaultTypeNotFoundBody = //todo check if there is a selected system and display message -> the selected system
    ' does not have a Revit default system type to start from. ' +
    'Please create one by drawing a standard Revit Conduit/CableTray and try again.';

  //#endregion
}

// map between routing and the dialog name
// for allowing a call like: http://localhost:4200/dialog/about-dialog
// this will be called from backend to get the specific dialog
// and show it in wpf
export const dialogMap = new Map<string, string>([
  ['about-dialog', GlobalConstants.ABOUT_ELECTRICAL_NAME_DIALOG],
  ['import-schedule-dialog', GlobalConstants.IMPORT_SCHEDULE_NAME_DIALOG],
  ['create-system-dialog', GlobalConstants.CREATE_SYSTEM_NAME_DIALOG],
  ['rename-system-dialog', GlobalConstants.RENAME_SYSTEM_NAME_DIALOG],
  ['remove-system-dialog', GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG],
  ['create-category-dialog', GlobalConstants.CREATE_CATEGORY_NAME_DIALOG],
  ['rename-category-dialog', GlobalConstants.RENAME_CATEGORY_NAME_DIALOG],
  ['remove-category-dialog', GlobalConstants.REMOVE_CATEGORY_NAME_DIALOG],
  ['apply-panel-data-dialog', GlobalConstants.APPLY_PANEL_DATA_NAME_DIALOG],
  ['configuration-location-dialog', GlobalConstants.CONFIGURATION_LOCATION_NAME_DIALOG],
  ['place-coupling-dialog', GlobalConstants.PLACE_COUPLING_DIALOG],
  ['convert-system-dialog', GlobalConstants.CONVERT_SYSTEM_DIALOG],
  ['apply-conduit-id', GlobalConstants.APPLY_CONDUIT_ID_DIALOG],
  ['apply-equipment-device-id', GlobalConstants.APPLY_EQUIPMENT_ID_DIALOG],
  ['add-fitting', GlobalConstants.ADD_FITTING_DIALOG],
  ['annotation-settings-dialog', GlobalConstants.ANNOTATION_SETTINGS_DIALOG],
  ['specification-settings-dialog', GlobalConstants.SPECIFICATION_SETTINGS_DIALOG],
  ['electrical-settings-dialog', GlobalConstants.ELECTRICAL_SETTINGS_DIALOG],
  ['cable-tray-family-information-dialog', GlobalConstants.CABLE_TRAY_FAMILY_INFORMATION_DIALOG],
  ['conduit-family-information-dialog', GlobalConstants.CONDUIT_FAMILY_INFORMATION_DIALOG],
  ['junction-box-family-information-dialog', GlobalConstants.JUNCTION_BOX_FAMILY_INFORMATION_DIALOG],
  ['field_fab-family-information-dialog', GlobalConstants.FIELD_FAB_FAMILY_INFORMATION_DIALOG],
  ['system-manager-dialog', GlobalConstants.SYSTEM_MANAGER_DIALOG],
  ['add-new-project-dialog', GlobalConstants.ADD_NEW_PROJECT_DIALOG],
  ['exceeding-max-angle', GlobalConstants.PROJECT_DATA_DIALOG],
  ['import-systems-dialog', GlobalConstants.IMPORT_SYSTEMS_DIALOG],
  ['field-fab-marks', GlobalConstants.FIELDFAB_MARKS_DIALOG],
  ['conduit-run-edit', GlobalConstants.CONDUITRUN_EDIT_DIALOG],
  ['align-couplings', GlobalConstants.ALIGN_COUPLINGS_DIALOG],
  ['object-unite', GlobalConstants.OBJECT_UNITE_DIALOG],
  ['duplicate-system-dialog', GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG],
  ['assign-project-data', GlobalConstants.ASSIGN_PROJECT_DIALOG],
]);
