import {
  AllowanceType,
  CableEuroClassification,
  CableLength,
  CableOptions,
  Cpc,
  GroupingArrangement,
  ReducedNeutral,
  ViewCable,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { CalculateCurrentRequest, LoadOptions, ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';
import {
  DiversityBreakdownByPhase,
  DistributionBoardOptions,
  ViewDistributionBoard,
} from '@hcworkspace/electricaldomain/distributionboard/data-access';
import {
  CellPreparedEvent,
  ContentReadyEvent,
  EditCanceledEvent,
  EditingStartEvent,
  EditorPreparingEvent,
  FocusedCellChangedEvent,
  OptionChangedEvent,
  RowUpdatedEvent,
  RowUpdatingEvent,
  RowValidatingEvent,
  SavedEvent,
  SelectionChangedEvent,
} from 'devextreme/ui/data_grid';
import {
  ApplyResponse,
  DeviceCombination,
  DeviceCombinationOptions,
  DeviceOptions,
  ElectricalConnectionType,
  MaxDisconnectionTimeMode,
  Regulation,
} from '@hcworkspace/electricaldomain/common/data-access';

export interface BulkEditEntity {
  id: string | number; // Primary ID
  name: string;
}

export type EarthFaultSelectivityDeviceField = 'ocpd' | 'rcd';

export type EarthFaultSelectivityRowData = Pick<
  DisplayableDeviceCombination,
  'ownerId' | 'ocpd' | 'rcd' | 'ocpdOptions' | 'rcdOptions'
>;

export type RcdSelectionRowData = Pick<DisplayableDeviceCombination, 'hasRcd'>;

export type BulkEditFilterOperation =
  | '='
  | '<>'
  | '<'
  | '<='
  | '>'
  | '>='
  | 'between'
  | 'contains'
  | 'notcontains'
  | 'startswith'
  | 'endswith'
  | 'anyof'
  | 'noneof';

type BulkEditCellTemplate = string | ((container: HTMLElement, cellInfo: any) => void);

export interface BulkEditColumnOptions {
  dataField?: string; // Optional because group headers don't have dataFields
  caption?: string;
  dataType?: 'string' | 'number' | 'boolean' | 'date' | 'datetime';
  width?: number | string;
  minWidth?: number;
  allowEditing?: boolean;
  disable?: boolean;
  allowFiltering?: boolean;
  allowHeaderFiltering?: boolean;
  filterOperations?: BulkEditFilterOperation[];
  allowSorting?: boolean;
  sortOrder?: 'asc' | 'desc';
  sortIndex?: number;
  visible?: boolean;
  cellTemplate?: BulkEditCellTemplate;
  editCellTemplate?: string;
  lookup?: {
    dataSource: any[] | (() => any[]);
    valueExpr: string;
    displayExpr: string;
  };
  headerFilter?: {
    dataSource?: any;
    search?: { enabled?: boolean; searchExpr?: string | string[] };
  };
  validationRules?: any[];
  columns?: BulkEditColumnOptions[]; // Added to allow nesting/grouping
  cssClass?: string;
  headerCellTemplate?: any;
  calculateCellValue?: (rowData: any) => any;
  calculateDisplayValue?: (rowData: any) => string;
  calculateSortValue?: (rowData: any) => any;
  calculateFilterExpression?: (filterValue: any, selectedFilterOperation: string | null, target: string) => any;
  setCellValue?: (newData: any, value: any, currentRowData: any) => void;
  alignment?: 'left' | 'center' | 'right'; // Optional: align column content width numbers to be centralized
  editorOptions?: Record<string, any>;
  fixed?: boolean;
  fixedPosition?: 'left' | 'right';
  visibleIndex?: number;
}

export interface BulkEditGridOptions {
  columnFixing?: {
    enabled: boolean;
  };
  columns: BulkEditColumnOptions[];
  keyExpr?: string;
  dataSource?: any[];

  editing?: {
    mode?: 'cell' | 'batch' | 'row' | 'form' | 'popup';
    allowUpdating?: boolean;
    allowAdding?: boolean;
    allowDeleting?: boolean;
  };

  selection?: {
    mode?: 'single' | 'multiple' | 'none';
    showCheckBoxesMode?: 'always' | 'none' | 'onClick' | 'onLongTap';
    allowSelectAll?: boolean;
  };

  scrolling?: {
    mode?: 'standard' | 'virtual' | 'infinite';
    showScrollbar?: 'always' | 'never' | 'onHover' | 'onScroll';
    rowRenderingMode?: 'standard' | 'virtual';
  };

  filterRow?: {
    visible?: boolean;
    showOperationChooser?: boolean;
  };
  headerFilter?: {
    visible?: boolean;
  };

  showBorders?: boolean;
  showColumnLines?: boolean;
  showRowLines?: boolean;
  rowAlternationEnabled?: boolean;
  allowColumnResizing?: boolean;
  allowColumnReordering?: boolean;
  allowColumnFiltering?: boolean;
  allowColumnSorting?: boolean;
  columnMinWidth?: number;
  columnAutoWidth?: boolean;
  wordWrapEnabled?: boolean;
  height?: string | number;
  width?: string | number;

  paging?: {
    enabled?: boolean;
    pageSize?: number;
  };

  pager?: {
    visible?: boolean;
    showPageSizeSelector?: boolean;
    allowedPageSizes?: number[];
    showNavigationButtons?: boolean;
    showInfo?: boolean;
    infoText?: string;
  };

  sorting?: {
    mode?: 'single' | 'multiple' | 'none';
  };

  columnChooser?: {
    enabled?: boolean;
    mode?: 'dragAndDrop' | 'select';
    title?: string;
    width?: number;
    height?: number;
  };

  onCellValueChanged?: (event: any) => void;
  onCellPrepared?: (event: CellPreparedEvent) => void;
  onEditingStart?: (event: EditingStartEvent) => void;
  onEditorPreparing?: (event: EditorPreparingEvent) => void;
  onRowClick?: (event: any) => void;
  onCellClick?: (event: any) => void;
  onRowUpdating?: (event: RowUpdatingEvent) => void;
  onRowUpdated?: (event: RowUpdatedEvent) => void;
  onSelectionChanged?: (event: SelectionChangedEvent) => void;
  onContentReady?: (event: ContentReadyEvent) => void;
  onFilterChanged?: (event: any) => void;
  onOptionChanged?: (event: OptionChangedEvent) => void;
  onSaved?: (event: SavedEvent) => void;
  onEditCanceled?: (event: EditCanceledEvent) => void;
  onFocusedCellChanged?: (event: FocusedCellChangedEvent) => void;
  onRowValidating?: (event: RowValidatingEvent) => void;
}

export interface BulkEditChangeEvent {
  column: string; //affected column
  currentValue: any; //the new value set for the specific column
  previousValues: Map<string | number, any>;
  affectedKeys: (string | number)[];
  sourceKey: string | number;
}

/** Mirrors the backend DisplayableViewCable (extends ViewCable with display names). */
export interface DisplayableViewCable extends ViewCable {
  connectionTypeDisplayName?: string | null;
  cableTypeDisplayName?: DisplayableCableType | null;
  sizeDisplayName?: string | null;
  installationMethodDisplayName?: string | null;
  cableMaterialDisplayName?: string | null;
  cableLengthDisplayName?: DisplayableCableLength | null;
  euroClassificationDisplayName?: DisplayableCableEuroClassification | null;
  earthFaultDisconnectionTimeDisplayName?: DisplayableEarthFaultDisconnectionTime | null;
  cableNeutralSettingDisplayName?: DisplayableCableNeutral | null;
  cpcDisplayName?: DisplayableCpc | null;
  lastVerifiedDateTimeUtcDisplayName?: string | null;
  displayableCableThermalInsulation?: DisplayableCableThermalInsulation | null;
  cableThermalSettingsDisplayName?: DisplayableCableThermalSettings | null;
  displayableComplianceRules?: DisplayableComplianceRules | null;
  displayableInGroundProperties?: DisplayableInGroundProperties | null;
  displayableConfiguration?: DisplayableConfiguration | null;
  displayableConduitTrunkingMaterial?: DisplayableConduitTrunkingMaterial | null;
  displayableParallelCablesSettings?: DisplayableParallelCablesSettings | null;
  displayableGroupedCablesSettings?: DisplayableGroupedCablesSettings | null;
  displayableCableCalculation?: DisplayableCableCalculation | null;
}

export interface DisplayableCableType {
  descriptionDisplayName?: string | null;
  materialDisplayName?: string | null;
  codesDisplayName?: string | null;
}

export interface DisplayableCableLength {
  lengthValidation?: NumberValidation | null;
  overrideDesignAllowanceTypeDisplayName?: string | null;
}

export interface NumberValidation {
  mustBeInteger?: boolean | null;
  minValue?: number | null;
  minValueInclusive?: boolean | null;
  maxValue?: number | null;
  maxValueInclusive?: boolean | null;
}

export interface DisplayableCableEuroClassification {
  euroClassDisplayName?: string | null;
  smokeProductionDisplayName?: string | null;
  acidityDisplayName?: string | null;
  flamingDropletsDisplayName?: string | null;
}

export interface DisplayableEarthFaultDisconnectionTime {
  maxDisconnectionTimeModeDisplayName?: string | null;
  disconnectionTimeDisplayNameValue?: string | null;
}

export interface DisplayableCableNeutral {
  reducedNeutralDisplayName?: string | null;
  reducedNeutralSizeIdDisplayName?: string | null;
  available?: boolean | null;
}

export interface DisplayableCpc {
  separateConductorSizeDisplayName?: string | null;
}

export interface DisplayableCableThermalInsulation {
  available?: boolean | null;
  distanceValidation?: NumberValidation | null;
  overrideCiValidation?: NumberValidation | null;
}

export interface DisplayableCableThermalSettings {
  available?: boolean | null;
  isInGround?: boolean | null;
  temperatureValidation?: NumberValidation | null;
}

export interface DisplayableComplianceRules {
  availableInCeilingsOrFloors?: boolean | null;
  availableInWallsOrPartitions?: boolean | null;
}

export interface DisplayableInGroundProperties {
  depthOfLayAvailable?: boolean | null;
  depthOfLayValidation?: NumberValidation | null;
  biccInGroundThermalResistivityAvailable?: boolean | null;
  biccInGroundThermalResistivityValidation?: NumberValidation | null;
  standardInGroundThermalResistivityAvailable?: boolean | null;
}

export interface DisplayableConfiguration {
  available?: boolean | null;
  configurationDisplayName?: string | null;
}

export interface DisplayableConduitTrunkingMaterial {
  available?: boolean | null;
  conduitTrunkingMaterialDisplayName?: string | null;
}

export interface DisplayableParallelCablesSettings {
  noInParallelValidation?: NumberValidation | null;
  isSpacedMoreThanTwoAvailable?: boolean | null;
}

export interface DisplayableGroupedCablesSettings {
  noInGroupValidation?: NumberValidation | null;
  groupingArrangementAvailable?: boolean | null;
  groupingArrangementDisplayName?: string | null;
  noOfSupportsAvailable?: boolean | null;
  spacingModeSelectionAvailable?: boolean | null;
}

export interface DisplayableCableCalculation {
  calculatedPhaseSizeDisplayName?: string | null;
  calculatedNeutralSizeDisplayName?: string | null;
  calculatedSeparateCpcSizeDisplayName?: string | null;
}

/**
 * Cached load options for a bulk-edit row.
 * The stateHash is a fingerprint of the ViewLoad currentState
 * so we know when to re-fetch.
 */
export interface BulkEditLoadRowOptions {
  loadId: string;
  stateHash: string | null;
  options: LoadOptions | null;
  loading: boolean;
  error?: string | null;
}

/**
 * Cached cable options for a bulk-edit row.
 * The stateHash is a fingerprint of the ViewCable currentState
 * so we know when to re-fetch.
 */
export interface BulkEditCableRowOptions {
  cableId: string;
  stateHash: string | null;
  options: CableOptions | null;
  loading: boolean;
  error?: string | null;
}

/**
 * Cached distribution board options for a bulk-edit row.
 * The stateHash is a fingerprint of the ViewDistributionBoard currentState
 * so we know when to re-fetch.
 */
export interface BulkEditDistributionBoardRowOptions {
  distributionBoardId: string;
  stateHash: string | null;
  options: DistributionBoardOptions | null;
  loading: boolean;
  error?: string | null;
}

//
// Batch Update Models
//

// Patch object for ViewCable — all properties nullable for partial updates.
// TODO
// TODO: detail all the properties so that they match with the backend
// TODO
export interface ViewCablePatch {
  name?: string | null;
  description?: string | null;
  connectionType?: ElectricalConnectionType | null;
  cableType?: { id?: number | null } | null;
  size?: { id?: number | null; isAuto?: boolean | null } | null;
  installationMethod?: { id?: number | null } | null;
  configuration?: number | null;
  cableMaterial?: number | null;
  conduitTrunkingMaterial?: number | null;
  cableLength?: CableLength | null;
  cableThermalSettings?: { temperature?: number | null } | null;
  cableNeutralSetting?: { reducedNeutral?: ReducedNeutral | null; reducedNeutralSizeId?: number | null } | null;
  thermalInsulation?: {
    distance?: number | null;
    shouldOverrideCi?: boolean | null;
    overrideCi?: number | null;
  } | null;
  earthFaultDisconnectionTime?: {
    maxDisconnectionTimeMode?: MaxDisconnectionTimeMode | null;
    disconnectionTime?: number | null;
  } | null;
  complianceRules?: {
    concealedInCeilingsOrFloorsComplianceRule?: {
      compliesTo5226201Or5226204?: boolean | null;
    } | null;
    concealedInWallsOrPartitionsComplianceRule?: {
      compliesTo5226202Or5226203?: boolean | null;
      compliesTo5226204?: boolean | null;
    } | null;
  } | null;
  euroClassification?: CableEuroClassification | null;
  inGroundProperties?: { depthOfLay?: number | null; soilThermalResistivity?: number | null } | null;
  parallelCablesSettings?: { noInParallel?: number | null; isSpacedMoreThanTwo?: boolean | null } | null;
  groupedCablesSettings?: {
    noInGroup?: number | null;
    groupingArrangement?: GroupingArrangement | null;
    noOfSupports?: number | null;
    spacing?: number | null;
  } | null;
  cpc?: Cpc | null;
}

// Request body for PATCH batchupdate/{projectId}
export interface BatchUpdateCablesRequest {
  cables: ViewCable[];
  activeCableId: string | null;
  patch: ViewCablePatch;
}

// Request body for PATCH batchupdate/{projectId}
export interface BatchUpdateDeviceCombinationRequest {
  devicesToUpdate: DisplayableDeviceCombination[];
  appliedStates: DisplayableDeviceCombination[];
}

export interface BatchUpdateDeviceCombinationResult {
  currentState: DisplayableDeviceCombination | null; // server-computed full row after merge
  //refusedFields: string[];   // fields the server rejected (e.g., user tried to set RCD but OCPD has it built-in)
  validations: string[]; // validation messages for this row
  coercedChanges: string[]; // fields the server changed beyond what was requested
}

// A single cable result inside the batch response.
export interface BatchUpdateCableResult {
  cableId: string;
  currentState: DisplayableViewCable | null;
  refusedFields: string[];
  validations: string[];
  coercedChanges: string[];
}

// Response from PATCH batchupdate/{projectId}
export interface BatchUpdateCablesResponse {
  results: BatchUpdateCableResult[];
  activeCableOptions: CableOptions | null;
}

// Response from PATCH batchupdate/{projectId}
export interface BatchUpdateDeviceCombinationResponse {
  results: BatchUpdateDeviceCombinationResult[];
}

// Response from POST cable/batchapply/{projectId}
export interface ApplyResponseForMultipleCables {
  // Whether the overall apply operation succeeded.
  success: boolean;

  // General messages from the apply operation.
  messages: string[];

  // Warnings keyed by cable ID.
  warningsByCableId: { [cableId: string]: string[] };

  // Errors keyed by cable ID.
  errorsByCableId: { [cableId: string]: string[] };

  // Cable IDs that were successfully updated.
  updatedCableIds: string[];

  // Cable IDs that failed to update.
  failedCableIds: string[];

  // Event IDs to emit back to the host application.
  eventIds: string[];
}

export interface ApplyResponseForMultipleLoads {
  // Whether the overall apply operation succeeded.
  success: boolean;

  // General messages from the apply operation.
  messages: string[];

  // Warnings keyed by load ID.
  warningsByLoadId: { [loadId: string]: string[] };

  // Errors keyed by load ID.
  errorsByLoadId: { [loadId: string]: string[] };

  // Load IDs that were successfully updated.
  updatedLoadIds: string[];

  // Load IDs that failed to update.
  failedLoadIds: string[];

  // Event IDs to emit back to the host application.
  eventIds: string[];
}

// The filter object sent from the host application to the bulk edit web view, containing include/exclude filters.
export interface BulkEditFilter {
  include?: any;
  exclude?: any;
}

export interface DesignAllowance {
  overrideDesignAllowance: number | null;
  overrideDesignAllowanceType: AllowanceType | null;
  shouldOverrideDesignAllowance: boolean | null;
}

//#region Bulk protective devices types

export interface DisplayableDeviceCombination extends DeviceCombination {
  ownerId?: string;
  displayableOwnerName?: string;
  locationId?: string;
  protectedComponentId?: string;
  protectedComponentName?: string;
  hasRcd?: boolean;
  hasAfdd?: boolean;
  ocpdOptions?: DeviceOptions | null;
  afddOptions?: DeviceOptions | null;
  rcdOptions?: DeviceOptions | null;
}

export interface ProtectiveDeviceCombinationBulkResponse {
  devices: DisplayableDeviceCombination[];
  regulation: Regulation;
}

export interface BulkEditProtectiveDeviceRowOptions {
  ownerId: string;
  stateHash: string | null;
  options: DeviceCombinationOptions | null;
  loading: boolean;
  error?: string | null;
}

export interface DeviceOwnershipFilter {
  ownerId: string;
  locationId?: string;
}

/**
 * Response from POST protectiveDevice/batchapply/{projectId}
 */
export interface ApplyResponseForMultipleProtectiveDevices extends ApplyResponse {
  warningsByProtectiveDeviceId: { [protectiveDeviceId: string]: string[] };
  errorsByProtectiveDeviceId: { [protectiveDeviceId: string]: string[] };
  updatedProtectiveDeviceIds: string[];
  failedProtectiveDeviceIds: string[];
}

/**
 * The result of a batch apply operation for protective devices.
 */
export interface BatchUpdateProtectiveDevicesResponse {
  results: BatchUpdateProtectiveDeviceResult[];
}

/**
 * The result for a protective device inside the batch apply response.
 */
export interface BatchUpdateProtectiveDeviceResult {
  ownerId: string;
  locationId: string;
  currentState: DisplayableDeviceCombination | null;
  refusedFields: string[];
  validations: string[];
  coercedChanges: string[];
}

//#endregion

/** Mirrors the backend DisplayableViewLoad (extends ViewLoad with display names). */
export interface DisplayableViewLoad extends ViewLoad {
  connectionTypeDisplayName?: string | null;
  earthFaultDisconnectionTimeDisplayName?: DisplayableEarthFaultDisconnectionTime | null;
  displayableLoadType?: DisplayableLoadType | null;
  displayableDiversityFactor?: DisplayableDiversityFactor | null;
  displayableTruePower?: DisplayableTruePower | null;
  displayableLoading?: DisplayableLoading | null;
  displayableVoltageDropPercentage?: number | null;
  displayableMaxCableSize?: DisplayableMaxCableSize | null;
}

export interface DisplayableMaxCableSize {
  maxCableSizeDisplayValue?: string | null;
  isConnectedToCable?: boolean | null;
  isAutoCableSize?: boolean | null;
  fixedCableSizeDisplayValue?: string | null;
}

export interface BatchCalculateCurrentRequestItem extends CalculateCurrentRequest {
  loadId: string;
}

export interface BatchCalculateCurrentRequest {
  items: BatchCalculateCurrentRequestItem[];
}

export interface BatchCalculateCurrentResultItem {
  loadId: string;
  currentValue: number;
}

export interface BatchCalculateCurrentResponse {
  results: BatchCalculateCurrentResultItem[];
}

export interface DisplayableDiversityFactor {
  diversityFactorValidation?: NumberValidation | null;
  calculatedDiversityFactor?: number | null;
}

export interface DisplayableDomesticLighting {
  domesticLightingValue?: boolean | null;
  available?: boolean | null;
}

export interface DisplayableSocketIsForSpecificEquipment {
  socketIsForSpecificEquipmentValue?: boolean | null;
  available?: boolean | null;
}

export interface DisplayableSocketUsedUnderSupervision {
  socketUsedUnderSupervisionValue?: boolean | null;
  available?: boolean | null;
}

export interface DisplayableIs30mARcdRequired {
  is30mARcdRequiredValue?: boolean | null;
  available?: boolean | null;
}

export interface DisplayableLoadType {
  descriptionDisplayName?: string | null;
  domesticLighting?: DisplayableDomesticLighting | null;
  lengthToFirstFittingAvailable?: boolean | null;
  lengthToFirstFittingValidation?: NumberValidation | null;
  installedInLocationWhichRequiresAfddAvailable?: boolean | null;
  socketIsForSpecificEquipment?: DisplayableSocketIsForSpecificEquipment | null;
  socketUsedByInstructedOrSkilledPersonAvailable?: boolean | null;
  socketUsedUnderSupervision?: DisplayableSocketUsedUnderSupervision | null;
  socketNotInDwellingAvailable?: boolean | null;
  is30mARcdRequired?: DisplayableIs30mARcdRequired | null;
}

export interface DisplayableTruePower {
  available?: boolean | null;
  truePowerValidation?: NumberValidation | null;
  calculatedTruePowerValue?: number | null;
  calculatedTruePowerDisplayValue?: number | null;
  voltage?: number | null;
}

export interface DisplayableLoading {
  currentValidation?: NumberValidation | null;
  currentDecimalPlaces?: number | null;
  currentIsCalculated?: boolean | null;
  powerFactorValidation?: NumberValidation | null;
  thirdHarmonicValidation?: NumberValidation | null;
}

export interface CustomColumn {
  colId?: string;
  dataField?: string;
  caption?: string;
  dataType?: 'string' | 'number' | 'boolean' | 'date' | 'datetime';
  width?: number;
  allowEditing?: boolean;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  visibleIndex?: number;
}

export interface BulkEditExtraColumnInfo {
  Name?: string;
  Values?: Record<string, any>;
  ColumnIndex?: number;
  Caption?: string;
  Width?: number;
}

export interface BulkEditExtraInfo {
  Columns?: BulkEditExtraColumnInfo[];
}

//
// Batch Update Models for Loads
//

// Patch object for ViewLoad — all properties nullable for partial updates.
export interface ViewLoadPatch {
  connectionType?: ElectricalConnectionType | null;
  loadType?: {
    id?: number | null;
    isDomesticLighting?: boolean | null;
    lengthToFirstFitting?: number | null;
    installedInLocationWhichRequiresAfdd?: boolean | null;
    socketIsForSpecificEquipment?: boolean | null;
    socketUsedByInstructedOrSkilledPerson?: boolean | null;
    socketUsedUnderSupervision?: boolean | null;
    socketNotInDwelling?: boolean | null;
  } | null;
  loading?: { current?: number | null; powerFactor?: number | null; thirdHarmonic?: number | null } | null;
  disconnection?: {
    maxDisconnectionTimeMode?: MaxDisconnectionTimeMode | null;
    disconnectionTime?: number | null;
  } | null;
  diversity?: { diversityFactor?: number | null; isDuty?: boolean | null } | null;
  cableSizing?: { maxCableSize?: number | null } | null;
  voltageDrop?: { limitPercentage?: number | null; useGlobalLimit?: boolean | null } | null;
}

// Request body for PATCH load/batchupdate/{projectId}
export interface BatchUpdateLoadsRequest {
  loads: ViewLoad[];
  activeLoadId: string | null;
  patch: ViewLoadPatch;
}

// A single load result inside the batch response.
export interface BatchUpdateLoadResult {
  loadId: string;
  currentState: DisplayableViewLoad | null;
  refusedFields: string[];
  validations: string[];
  coercedChanges: string[] | null;
}

// Response from PATCH load/batchupdate/{projectId}
export interface BatchUpdateLoadsResponse {
  results: BatchUpdateLoadResult[];
  activeLoadOptions: LoadOptions | null;
}

/* Mirrors the backend DisplayableViewDistributionBoard.cs (extends ViewDistributionBoard with display names). */
export interface DisplayableViewDistributionBoard extends ViewDistributionBoard {
  connectionTypeDisplayName?: string | null;
  diversityModeDisplayName?: string | null;
  diversityBreakdownByPhaseDisplayName?: string | null;
  demandThresholdDisplayName?: string | null;
  displayableNoOfWays?: DisplayableNumericProperty | null;
  displayableManualDiversity?: DisplayableManualDiversity | null;
}

export interface BulkEditDistributionBoardRow extends DisplayableViewDistributionBoard {
  manualDiversityL1?: number | null;
  manualDiversityL2?: number | null;
  manualDiversityL3?: number | null;
}

export interface ApplyResponseForMultipleBoards {
  // General messages from the apply operation.
  messages: string[];

  // Warnings keyed by distribution board ID.
  warningsByBoardId: { [distributionBoardId: string]: string[] };

  // Errors keyed by distribution board ID.
  errorsByBoardId: { [distributionBoardId: string]: string[] };

  // Distribution board IDs that were successfully updated.
  updatedBoardIds: string[];

  // Distribution board IDs that failed to update.
  failedBoardIds: string[];

  // Event IDs to emit back to the host application.
  eventIds: string[];

  // Whether the overall apply operation succeeded.
  success: boolean;
}

export interface BatchUpdateDistributionBoardsRequest {
  distributionBoards: ViewDistributionBoard[];
  activeDistributionBoardId: string | null;
  patch: ViewDistributionBoardPatch;
}

export interface BatchUpdateDistributionBoardResult {
  boardId: string;
  currentState: DisplayableViewDistributionBoard | null;
  refusedFields: string[];
  validations: string[];
  coercedChanges: string[] | null;
}

export interface BatchUpdateDistributionBoardsResponse {
  results: BatchUpdateDistributionBoardResult[];
  activeDistributionBoardOptions: DistributionBoardOptions | null;
}

export interface ViewDistributionBoardPatch {
  connectionType?: ElectricalConnectionType | null;
  diversityMode?: string | null;
  diversityBreakdownByPhase?: DiversityBreakdownByPhase | string | null;
  demandThreshold?: number | null;
  noOfWays?: number | null;
}

export interface DisplayableDistributionBoard extends ViewDistributionBoard {
  id?: string;
  name?: string;
  discriminator?: string;
  description?: string;
  connectionTypeDisplayName?: string;
  diversityModeDisplayName?: string;
}

export interface DisplayableNumericProperty {
  available?: boolean | null;
  validation?: NumberValidation | null;
}

export interface DisplayableManualDiversity {
  l1?: DisplayableNumericProperty | null;
  l2?: DisplayableNumericProperty | null;
  l3?: DisplayableNumericProperty | null;
}
