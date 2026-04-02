import {
  ContentReadyEvent,
  EditCanceledEvent,
  EditingStartEvent,
  EditorPreparingEvent,
  FocusedCellChangedEvent,
  OptionChangedEvent,
  RowUpdatedEvent,
  RowUpdatingEvent,
  SavedEvent,
  SelectionChangedEvent,
} from 'devextreme/ui/data_grid';
import { ViewCable, CableOptions, ReducedNeutral } from '@hcworkspace/electricaldomain/cable/data-access';

export interface BulkEditEntity {
  id: string | number; // Primary ID
  name: string;
}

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

export interface BulkEditColumnOptions {
  dataField: string;
  caption?: string;
  dataType?: 'string' | 'number' | 'boolean' | 'date' | 'datetime';
  width?: number | string;
  minWidth?: number;
  allowEditing?: boolean;
  allowFiltering?: boolean;
  allowHeaderFiltering?: boolean;
  filterOperations?: BulkEditFilterOperation[];
  allowSorting?: boolean;
  sortOrder?: 'asc' | 'desc';
  sortIndex?: number;
  visible?: boolean;
  cellTemplate?: string;
  editCellTemplate?: string;
  lookup?: {
    dataSource: any[] | (() => any[]);
    valueExpr: string;
    displayExpr: string;
  };
  headerFilter?: {
    dataSource?: any;
    search?: { enabled?: boolean };
  };
  validationRules?: any[];
  calculateCellValue?: (rowData: any) => any;
  calculateDisplayValue?: (rowData: any) => string;
  calculateFilterExpression?: (filterValue: any, selectedFilterOperation: string | null, target: string) => any;
  setCellValue?: (newData: any, value: any, currentRowData: any) => void;
}

export interface BulkEditGridOptions {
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
  onEditingStart?: (event: EditingStartEvent) => void;
  onEditorPreparing?: (event: EditorPreparingEvent) => void;
  onRowClick?: (event: any) => void;
  onRowUpdating?: (event: RowUpdatingEvent) => void;
  onRowUpdated?: (event: RowUpdatedEvent) => void;
  onSelectionChanged?: (event: SelectionChangedEvent) => void;
  onContentReady?: (event: ContentReadyEvent) => void;
  onFilterChanged?: (event: any) => void;
  onOptionChanged?: (event: OptionChangedEvent) => void;
  onSaved?: (event: SavedEvent) => void;
  onEditCanceled?: (event: EditCanceledEvent) => void;
  onFocusedCellChanged?: (event: FocusedCellChangedEvent) => void;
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
  connectionTypeDisplayName?: string;
  cableTypeDisplayName?: DisplayableCableType;
  sizeDisplayName?: string;
  installationMethodDisplayName?: string;
  configurationDisplayName?: string;
  cableMaterialDisplayName?: string;
  conduitTrunkingMaterialDisplayName?: string;
  cableLengthDisplayName?: DisplayableCableLength;
  euroClassificationDisplayName?: DisplayableCableEuroClassification;
  earthFaultDisconnectionTimeDisplayName?: DisplayableEarthFaultDisconnectionTime;
  cableNeutralSettingDisplayName?: DisplayableCableNeutral;
  groupedCablesSettingsDisplayName?: DisplayableGroupedCablesSettings;
  cpcDisplayName?: DisplayableCpc;
  lastVerifiedDateTimeUtcDisplayName?: string;
}

export interface DisplayableCableType {
  descriptionDisplayName?: string;
  materialDisplayName?: string;
  codesDisplayName?: string;
}

export interface DisplayableCableLength {
  overrideDesignAllowanceTypeDisplayName?: string;
}

export interface DisplayableCableEuroClassification {
  euroClassDisplayName?: string;
  smokeProductionDisplayName?: string;
  acidityDisplayName?: string;
  flamingDropletsDisplayName?: string;
}

export interface DisplayableEarthFaultDisconnectionTime {
  maxDisconnectionTimeModeDisplayName?: string;
}

export interface DisplayableCableNeutral {
  reducedNeutralDisplayName?: string;
  reducedNeutralSizeIdDisplayName?: string;
  available?: boolean;
}

export interface DisplayableGroupedCablesSettings {
  groupingArrangementDisplayName?: string;
}

export interface DisplayableCpc {
  separateConductorSizeDisplayName?: string;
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
  connectionType?: number | null;
  cableType?: { id?: number | null } | null;
  size?: { id?: number | null; isAuto?: boolean | null } | null;
  installationMethod?: { id?: number | null } | null;
  configuration?: number | null;
  cableMaterial?: number | null;
  conduitTrunkingMaterial?: number | null;
  cableLength?: { length?: number | null } | null;
  cableThermalSettings?: { temperature?: number | null } | null;
  cableNeutralSetting?: { reducedNeutral?: ReducedNeutral | null; reducedNeutralSizeId?: number | null } | null;
}

// Request body for PATCH batchupdate/{projectId}
export interface BatchUpdateCablesRequest {
  cables: ViewCable[];
  activeCableId: string | null;
  patch: ViewCablePatch;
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
}

// The filter object sent from the host application to the bulk edit web view, containing include/exclude filters.
export interface BulkEditFilter {
  include? : any;
  exclude? : any;
}