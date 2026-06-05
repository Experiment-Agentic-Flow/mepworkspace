import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { BulkEditApplyService, BulkEditColumnOptions, BulkEditFacade, BulkEditFilterProviderService, BulkEditGridOptions, DisplayableViewLoad, ViewLoadPatch } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { MaxDisconnectionTimeMode } from '@hcworkspace/electricaldomain/common/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import CustomStore from 'devextreme/data/custom_store';
import { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { firstValueFrom } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { mapExtraColumnsToGridOptions } from '../../utils/extraInfo.utils';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';

@Component({
  selector: 'ed-bulkedit-load',
  imports: [CommonModule, BulkEditGridComponent, TranslocoDirective],
  templateUrl: './bulkedit-load.component.html',
  styleUrls: ['./bulkedit-load.component.scss'],
})
export class BulkEditLoadComponent implements OnInit, OnDestroy {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly translocoService = inject(TranslocoService);
  private readonly filterProvider = inject(BulkEditFilterProviderService);
  private readonly applyService = inject(BulkEditApplyService);

  /** Observable of loadRowOptions — used by the CustomStore's async load(). */
  private readonly loadRowOptions$ = toObservable(this.bulkEditFacade.loadRowOptionsSignal);

  bulkLoadsSignal = this.bulkEditFacade.bulkLoadsSignal;
  bulkLoadsLoadedSignal = this.bulkEditFacade.bulkLoadsLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  private extraColumnsSignal = this.bulkEditFacade.extraColumnsSignal;
  private extraColumnsValuesSignal = this.bulkEditFacade.extraColumnsValuesSignal;

  private readonly bulkEditFilterSignal = signal<string[] | undefined>(undefined);

  // Track selected row keys for multi-edit propagation
  selectedRowKeys = signal<string[]>([]);

  /**
   * True when any background operation (batch update or batch apply)
   * is in progress. Used to lock the grid and prevent edits.
   */
  readonly gridLocked = computed(() =>
    this.bulkEditFacade.batchUpdatingLoadsSignal() || this.bulkEditFacade.batchApplyingLoadsSignal()
  );

  readonly gridLoadingMessage = computed(() => {
    if (this.bulkEditFacade.batchUpdatingLoadsSignal()) return this.translocoService.translate('bulkedit.window.updatingState');
    if (this.bulkEditFacade.batchApplyingLoadsSignal()) return this.translocoService.translate('bulkedit.window.applyingState');
    return false as const;
  });

  //Columns that support multi-edit propagation to other selected rows.
  private readonly multiEditColumns = ['name', 'description', 'loadTypeId', 'earthFaultValue'] as const;

  private readonly columnStrings = {
    name: this.translocoService.translate('bulkedit.load.columns.name'),
    description: this.translocoService.translate('bulkedit.load.columns.description'),
    loadType: this.translocoService.translate('bulkedit.load.columns.loadType'),
    isDomesticLighting: this.translocoService.translate('bulkedit.load.columns.isDomesticLighting'),
    socketUsedByInstructedOrSkilledPerson: this.translocoService.translate('bulkedit.load.columns.socketUsedByInstructedOrSkilledPerson'),
    socketNotInDwelling: this.translocoService.translate('bulkedit.load.columns.socketNotInDwelling'),
    socketUsedUnderSupervision: this.translocoService.translate('bulkedit.load.columns.socketUsedUnderSupervision'),
    socketIsForSpecificEquipment: this.translocoService.translate('bulkedit.load.columns.socketIsForSpecificEquipment'),
    installedInLocationWhichRequiresAfdd: this.translocoService.translate('bulkedit.load.columns.installedInLocationWhichRequiresAfdd'),
    lengthToFirstFitting: this.translocoService.translate('bulkedit.load.columns.lengthToFirstFitting'),
    designCurrent: this.translocoService.translate('bulkedit.load.columns.designCurrent'),
    powerFactor: this.translocoService.translate('bulkedit.load.columns.powerFactor'),
    thirdHarmonic: this.translocoService.translate('bulkedit.load.columns.thirdHarmonic'),
    earthFaultValue: this.translocoService.translate('bulkedit.load.columns.earthFaultValue'),
    isDuty: this.translocoService.translate('bulkedit.load.columns.isDuty'),
    diversityFactor: this.translocoService.translate('bulkedit.load.columns.diversityFactor'),
    connectionType: this.translocoService.translate('bulkedit.load.columns.connectionType'),
    maxCableSize: this.translocoService.translate('bulkedit.load.columns.maxCableSize'),
    useGlobalVoltageDropLimit: this.translocoService.translate('bulkedit.load.columns.useGlobalVoltageDropLimit'),
    voltageDropLimitPercentage: this.translocoService.translate('bulkedit.load.columns.voltageDropLimitPercentage'),
    duty: this.translocoService.translate('bulkedit.load.dutyOrStandby.duty'),
    standby: this.translocoService.translate('bulkedit.load.dutyOrStandby.standby'),
    yes: this.translocoService.translate('bulkedit.common.yes'),
    no: this.translocoService.translate('bulkedit.common.no'),
    auto: this.translocoService.translate('bulkedit.common.auto'),
  } as const;

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  readonly gridDataSource = computed(() =>
    this.bulkLoadsSignal().map((load) => {
      const displayable = load as DisplayableViewLoad;
      return {
        id: load.id ?? '',
        name: load.name ?? '',
        description: load.description ?? '',

        loadTypeId: load.loadType?.id ?? null,
        loadTypeDisplayName: displayable.displayableLoadType?.descriptionDisplayName ?? '',

        isDomesticLighting: (displayable.displayableLoadType?.isDomesticLightingAvailable ?? false)
          ? (load.loadType?.isDomesticLighting ?? null)
          : null,
        lengthToFirstFitting: (displayable.displayableLoadType?.lengthToFirstFittingAvailable ?? false)
          ? (load.loadType?.lengthToFirstFitting ?? null)
          : null,
        socketIsForSpecificEquipment: (displayable.displayableLoadType?.socketIsForSpecificEquipmentAvailable ?? false)
          ? (load.loadType?.socketIsForSpecificEquipment ?? null)
          : null,
        socketUsedByInstructedOrSkilledPerson: (displayable.displayableLoadType?.socketUsedByInstructedOrSkilledPersonAvailable ?? false)
          ? (load.loadType?.socketUsedByInstructedOrSkilledPerson ?? null)
          : null,
        socketUsedUnderSupervision: (displayable.displayableLoadType?.socketUsedUnderSupervisionAvailable ?? false)
          ? (load.loadType?.socketUsedUnderSupervision ?? null)
          : null,
        socketNotInDwelling: (displayable.displayableLoadType?.socketNotInDwellingAvailable ?? false)
          ? (load.loadType?.socketNotInDwelling ?? null)
          : null,

        connectionType: load.connectionType ?? null,
        connectionTypeDisplay: displayable.connectionTypeDisplayName ?? '',

        designCurrent: load.loading?.current ?? null,
        powerFactor: load.loading?.powerFactor ?? null,
        thirdHarmonic: load.loading?.thirdHarmonic ?? null,

        disconnectionTimeMode: load.disconnection?.maxDisconnectionTimeMode ?? null,
        disconnectionTime: load.disconnection?.disconnectionTime ?? null,
        earthFaultValue: this.encodeEarthFaultValue(load),
        earthFaultDisplay: load.disconnection?.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto
          ? (displayable.earthFaultDisconnectionTimeDisplayName?.maxDisconnectionTimeModeDisplayName ?? '')
          : (displayable.earthFaultDisconnectionTimeDisplayName?.disconnectionTimeDisplayNameValue ?? ''),

        diversityFactor: load.diversity?.diversityFactor ?? null,
        isDuty: load.diversity?.isDuty ?? null,

        maxCableSize: load.cableSizing?.maxCableSize ?? null,

        useGlobalVoltageDropLimit: load.voltageDrop?.useGlobalLimit ?? null,
        voltageDropLimitPercentage: load.voltageDrop?.limitPercentage ?? null,

        installedInLocationWhichRequiresAfdd: (displayable.displayableLoadType?.installedInLocationWhichRequiresAfddAvailable ?? false)
          ? (load.loadType?.installedInLocationWhichRequiresAfdd ?? null)
          : null,
        // Spread extra column values for this load row (keyed by column name)
        ...(this.extraColumnsValuesSignal()?.[load.id ?? ''] ?? {}),
      };
    })
  );

  /**
   * Converts extra columns from the store into grid column definitions.
   */
  private extraGridColumns = computed<BulkEditColumnOptions[]>(() => mapExtraColumnsToGridOptions(this.extraColumnsSignal()));

  private readonly baseGridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    paging: {
      enabled: true,
    },
    editing: {
      mode: 'cell',
      allowUpdating: true,
    },
    selection: {
      mode: 'multiple',
    },
    scrolling: {
      showScrollbar: 'onHover',
    },
    onEditorPreparing: (event: EditorPreparingEvent) => this.onEditorPreparing(event),
    onRowClick: (event: any) => this.onRowClick(event),
    onEditingStart: (event: any) => this.onEditingStart(event),
    onRowUpdating: (event: any) => this.onRowUpdating(event),
    onSelectionChanged: (event: any) => this.onSelectionChanged(event),
    columns: [
      {
        dataField: 'name',
        caption: this.columnStrings.name,
        dataType: 'string',
        allowEditing: true,
        width: 120,
        minWidth: 100,
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'description',
        caption: this.columnStrings.description,
        dataType: 'string',
        allowEditing: true,
        width: 130,
        minWidth: 120,
      },
      // ── Load Type
      {
        dataField: 'loadTypeId',
        caption: this.columnStrings.loadType,
        allowEditing: true,
        allowFiltering: true,
        allowHeaderFiltering: true,
        width: 200,
        minWidth: 150,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateFilterExpression: this.createLookupFilterExpression((rowData: any) => this.resolveLoadTypeDisplayText(rowData)),
        calculateDisplayValue: (rowData: any) => this.resolveLoadTypeDisplayText(rowData),
      },
      {
        dataField: 'isDomesticLighting',
        caption: this.columnStrings.isDomesticLighting,
        allowEditing: false,
        cssClass: 'narrow-column-header',
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'socketUsedByInstructedOrSkilledPerson',
        caption: this.columnStrings.socketUsedByInstructedOrSkilledPerson,
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'socketNotInDwelling',
        caption: this.columnStrings.socketNotInDwelling,
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'socketUsedUnderSupervision',
        caption: this.columnStrings.socketUsedUnderSupervision,
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'socketIsForSpecificEquipment',
        caption: this.columnStrings.socketIsForSpecificEquipment,
        allowEditing: false,
        cssClass: 'narrow-column-header',
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'installedInLocationWhichRequiresAfdd',
        caption: this.columnStrings.installedInLocationWhichRequiresAfdd,
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'lengthToFirstFitting',
        caption: this.columnStrings.lengthToFirstFitting,
        dataType: 'number',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90
      },
       // ── Loading
      { dataField: 'designCurrent', caption: this.columnStrings.designCurrent, dataType: 'number', allowEditing: false, width: 150, minWidth: 130 },
      { dataField: 'powerFactor',   caption: this.columnStrings.powerFactor, dataType: 'number', allowEditing: false, width: 110, minWidth: 90  },
      { dataField: 'thirdHarmonic', caption: this.columnStrings.thirdHarmonic, dataType: 'number', allowEditing: false, width: 140, minWidth: 120 },

      // ── Earth Fault Disconnection
      {
        dataField: 'earthFaultValue',
        caption: this.columnStrings.earthFaultValue,
        allowEditing: true,
        allowFiltering: true,
        allowHeaderFiltering: true,
        width: 180,
        minWidth: 150,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateFilterExpression: this.createLookupFilterExpression((rowData: any) => this.resolveEarthFaultDisplayText(rowData)),
        calculateDisplayValue: (rowData: any) => this.resolveEarthFaultDisplayText(rowData),
      },

      {
        dataField: 'isDuty',
        caption: this.columnStrings.isDuty,
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 90,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.duty },
            { value: false, text: this.columnStrings.standby },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      { dataField: 'diversityFactor', caption: this.columnStrings.diversityFactor, dataType: 'number', allowEditing: false, width: 120, minWidth: 100 },
      // ── Connection type
      {
        dataField: 'connectionType',
        caption: this.columnStrings.connectionType,
        allowEditing: false,
        width: 200,
        minWidth: 150,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => rowData.connectionTypeDisplay || '',
      },
      // ── Voltage Drop
      { dataField: 'maxCableSize', caption: this.columnStrings.maxCableSize, dataType: 'number', allowEditing: false, width: 140, minWidth: 120 },
      {
        dataField: 'useGlobalVoltageDropLimit',
        caption: this.columnStrings.useGlobalVoltageDropLimit,
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: this.columnStrings.yes },
            { value: false, text: this.columnStrings.no },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      { dataField: 'voltageDropLimitPercentage', caption: this.columnStrings.voltageDropLimitPercentage, dataType: 'number', allowEditing: false, width: 150, minWidth: 130 },
    ],
  };

  /**
   * Final grid options that merge the static base columns with dynamic extra columns.
   * Recomputed whenever extra columns change in the store.
   */
  readonly gridOptions = computed<BulkEditGridOptions>(() => {
    const extraCols = this.extraGridColumns();
    const allColumns = [...this.baseGridOptions.columns, ...extraCols];
        return {
      ...this.baseGridOptions,
      columns: allColumns,
    };
  });

  constructor() {
    this.filterProvider.requestFilter('load');
  
    this.filterProvider.filter$.pipe(takeUntilDestroyed()).subscribe((filter) => {
    this.bulkEditFilterSignal.set(filter?.include as string[] | undefined);

    if (this.projectId && this.filterProvider.shouldWaitForFilter && filter !== undefined && !this.isWaitingForFilterSignal()) {
         this.loadBulkLoads();
     }
    });

  }

  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId && !this.filterProvider.shouldWaitForFilter) {
      this.loadBulkLoads();
    }

    // Register load-specific apply handler
    this.applyService.register(() => this.applyLoadChanges());
  }

  ngOnDestroy(): void {
    this.applyService.unregister();
  }

  private loadBulkLoads(): void {
    this.bulkEditFacade.getBulkLoads(this.projectId, this.bulkEditFilterSignal());
  }

  /**
   * Fires on every selection changed (e.g. selecting a row via the checkbox from the first column)
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  onSelectionChanged(event: any): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const keys = (event.selectedRowKeys ?? []) as string[];
    this.selectedRowKeys.set(keys);

    // Only get options for individual checkbox clicks (1 row at a time).
    // Note: "Select All" checkbox is skipped to avoid N concurrent API calls.
    /**
     * Note: For now it is not required to fetch options on selection change,
     * because options are fetched on row click/edit which is the main entry point for users to interact with the options.
     * However, if we want to fetch options on selection change in the future, we can use the following code as a reference:
     * 
     * const newlySelected: string[] = (event.currentSelectedRowKeys ?? []) as string[];
     * if (newlySelected.length !== 1) return;
     * 
     * for (const loadId of newlySelected) {
     *   const rowData = this.gridDataSource().find((r) => r.id === loadId);
     *   if (rowData) {
     *     this.ensureRowOptionsLoaded(loadId, rowData);
     *   }
     * }
     */
  }

  /**
   * Fires on every row click.
   * In cell-edit mode, DevExtreme suppresses onRowClick when clicking editable cells
   * (the click is consumed by editor activation), so this only fires for non-editable cells.
   * Editable cells are covered by onEditingStart instead.
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  private onRowClick(event: any): void {
    if (event.rowType !== 'data') return;
    
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const loadId = event.data?.id as string;
    if (!loadId) return;
    
    this.ensureRowOptionsLoaded(loadId, event.data);
  }

  /**
   * Fires whenever a cell enters edit mode — covers all editable columns
   * (text, number, lookup).
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  private onEditingStart(event: any): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const loadId = event.data?.id as string;
    if (!loadId) return;

    this.ensureRowOptionsLoaded(loadId, event.data);
  }

  /**
   * Dynamically sets the dropdown dataSource for the combobox columns
   * when the editor is about to open. This ensures the lookup reflects
   * the options fetched for the specific row being edited.
   *
   * Note: ensureRowOptionsLoaded is already called by onEditingStart,
   * so we don't need to call it again here.
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  private onEditorPreparing(event: EditorPreparingEvent): void {
    if (event.parentType !== 'dataRow') return;

    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const loadId = event.row?.data?.id as string | undefined;
    if (!loadId) return;

    if (event.dataField === 'loadTypeId') {
      const currentLoadTypeId = event.row?.data?.loadTypeId as number | null;
      const currentDisplayText = this.resolveLoadTypeDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createLoadTypeCustomStore(loadId, currentLoadTypeId, currentDisplayText),
        searchEnabled: true,
        itemTemplate: (itemData: any, _itemIndex: number, itemElement: any) => {
          const line1 = document.createElement('div');
          line1.textContent = itemData.description ?? '';
          line1.style.whiteSpace = 'normal';  // Allow wrapping
          itemElement.appendChild(line1);
        },
      };
    }

    if (event.dataField === 'earthFaultValue') {
      const currentCompositeValue = event.row?.data?.earthFaultValue as string | null;
      const currentDisplayText = this.resolveEarthFaultDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createEarthFaultCustomStore(loadId, currentCompositeValue, currentDisplayText),
        searchEnabled: false,
      };
    }
  }

  /**
   * Fired before a cell edit is committed. Maps grid field changes
   * to a ViewLoadPatch and calls the batch update endpoint.
   * Also propagates changes to other selected rows if multi-edit applies.
   */
  private onRowUpdating(event: any): void {
    const loadId = event.key as string;
    if (!loadId) return;

    const newData = event.newData ?? {};
    const localChanges: Record<string, any> = {};

    // Name
    if ('name' in newData) {
      // No need to patch the name using the batchUpdateLoads endpoint
      // (calling "bulkEditFacade.updateBulkLoadRow" is sufficient)
      localChanges['name'] = newData.name;
    }

    // Description
    if ('description' in newData) {
      // No need to patch the description using the batchUpdateLoads endpoint
      // (calling "bulkEditFacade.updateBulkLoadRow" is sufficient)
      localChanges['description'] = newData.description;
    }

    // Step 1. Optimistic local update so the grid reflects the change immediately
    if (Object.keys(localChanges).length > 0) {
      this.bulkEditFacade.updateBulkLoadRow(loadId, localChanges);
    }

    const patch: ViewLoadPatch = {};

    const fieldsToAvoidForBatchUpdate = ['name', 'description'];
    const changedFieldToAvoidForBatchUpdate = fieldsToAvoidForBatchUpdate.some((f) => f in newData);

    let preEditViewLoad: ViewLoad | null = null;
    if (!changedFieldToAvoidForBatchUpdate) {
      // Capture the ORIGINAL load BEFORE any update
      // This is the pre-edit ViewLoad that the backend expects in the request body.
      const originalLoad = this.bulkLoadsSignal().find((l) => l.id === loadId);
      preEditViewLoad = this.stripDisplayProperties(originalLoad);
    }

    // Load Type
    if ('loadTypeId' in newData) {
      patch.loadType = { id: newData.loadTypeId };
    }

    // Earth Fault Disconnection Time
    if ('earthFaultValue' in newData) {
      const compositeValue = newData.earthFaultValue as string;
      const decoded = this.decodeEarthFaultValue(compositeValue);

      patch.disconnection = {
        maxDisconnectionTimeMode: decoded.maxDisconnectionTimeMode,
        disconnectionTime: decoded.disconnectionTime,
      };
    }

    // Step 2. Determine which multi-edit column was changed
    const changedMultiEditColumn = this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn
      && selectedKeys.includes(loadId)
      && selectedKeys.length > 1;

    // Step 3. Collect all load IDs and their pre-edit ViewLoads for the batch update
    const allAffectedLoadIds: string[] = [loadId];
    const allPreEditViewLoads: ViewLoad[] = preEditViewLoad ? [preEditViewLoad] : [];

    if (isMultiEdit) {
      const otherSelectedKeys = selectedKeys.filter((key) => key !== loadId);
      // Step 4. Propagate optimistic local changes to other selected rows
      for (const otherKey of otherSelectedKeys) {
        if (!changedFieldToAvoidForBatchUpdate) {
          const otherLoad = this.bulkLoadsSignal().find((l) => l.id === otherKey);
          if (!otherLoad) continue;

          // Capture pre-edit state before optimistic update
          const otherPreEdit = this.stripDisplayProperties(otherLoad);
          if (otherPreEdit) {
            allPreEditViewLoads.push(otherPreEdit);
          }
          allAffectedLoadIds.push(otherKey);
        } else {
          // Build local changes for the other row using the same values
          const otherLocalChanges: Record<string, any> = {};

          // Name
          if ('name' in newData) {
            otherLocalChanges['name'] = newData.name;
          }

          // Description
          if ('description' in newData) {
            otherLocalChanges['description'] = newData.description;
          }

          // Step 4.1. Optimistic local update so the grid reflects the change immediately
          if (Object.keys(otherLocalChanges).length > 0) {
            this.bulkEditFacade.updateBulkLoadRow(otherKey, otherLocalChanges);
          }
        }
      }
    }

    // Only proceed if there's actually a patch to send
    if (Object.keys(patch).length === 0) return;

    // 5. Call the batch update endpoint with ALL affected loads
    if (!changedFieldToAvoidForBatchUpdate && allPreEditViewLoads.length > 0) {
      this.bulkEditFacade.batchUpdateLoads(
        this.projectId,
        allPreEditViewLoads,
        patch
      );
    }
  }

  /**
   * Ensures row options are fetched for the given load row.
   * Deferred via setTimeout to avoid DevExtreme change-detection cycle issues.
   */
  private ensureRowOptionsLoaded(loadId: string, rowData: any): void {
    const stateHash = this.computeRowStateHash(rowData ?? {});
    const currentState = this.buildViewLoadFromRow(rowData ?? {});
    setTimeout(() => {
      this.bulkEditFacade.getRowLoadOptionsWithCurrentState(this.projectId, loadId, stateHash, currentState);
    });
  }

  private buildViewLoadFromRow(rowData: any): ViewLoad {
    const loadId = rowData['id'] as string;

    // Find the original load from the bulk loads list to get the full ViewLoad structure
    const originalLoad = this.bulkLoadsSignal().find((c) => c.id === loadId);

    const viewLoad: ViewLoad = {
      id: loadId,
      name: rowData['name'] ?? originalLoad?.name,
      description: rowData['description'] ?? originalLoad?.description,
      connectionType: rowData['connectionType'] != null
        ? rowData['connectionType']
        : originalLoad?.connectionType,
      loadType: (rowData['loadTypeId'] != null || rowData['isDomesticLighting'] != null ||
        rowData['lengthToFirstFitting'] != null || rowData['installedInLocationWhichRequiresAfdd'] != null ||
        rowData['socketIsForSpecificEquipment'] != null || rowData['socketUsedByInstructedOrSkilledPerson'] != null ||
        rowData['socketUsedUnderSupervision'] != null || rowData['socketNotInDwelling'] != null)
        ? {
          ...originalLoad?.loadType,
          ...(rowData['loadTypeId'] != null && { id: rowData['loadTypeId'] }),
          ...(rowData['isDomesticLighting'] != null && { isDomesticLighting: rowData['isDomesticLighting'] }),
          ...(rowData['lengthToFirstFitting'] != null && { lengthToFirstFitting: rowData['lengthToFirstFitting'] }),
          ...(rowData['installedInLocationWhichRequiresAfdd'] != null && { installedInLocationWhichRequiresAfdd: rowData['installedInLocationWhichRequiresAfdd'] }),
          ...(rowData['socketIsForSpecificEquipment'] != null && { socketIsForSpecificEquipment: rowData['socketIsForSpecificEquipment'] }),
          ...(rowData['socketUsedByInstructedOrSkilledPerson'] != null && { socketUsedByInstructedOrSkilledPerson: rowData['socketUsedByInstructedOrSkilledPerson'] }),
          ...(rowData['socketUsedUnderSupervision'] != null && { socketUsedUnderSupervision: rowData['socketUsedUnderSupervision'] }),
          ...(rowData['socketNotInDwelling'] != null && { socketNotInDwelling: rowData['socketNotInDwelling'] }),
        }
        : originalLoad?.loadType,
      loading: (rowData['designCurrent'] != null || rowData['powerFactor'] != null || rowData['thirdHarmonic'] != null)
        ? {
          ...originalLoad?.loading,
          ...(rowData['designCurrent'] != null && { current: rowData['designCurrent'] }),
          ...(rowData['powerFactor'] != null && { powerFactor: rowData['powerFactor'] }),
          ...(rowData['thirdHarmonic'] != null && { thirdHarmonic: rowData['thirdHarmonic'] }),
        }
        : originalLoad?.loading,
      disconnection: rowData['earthFaultValue'] != null
        ? (() => {
          const decoded = this.decodeEarthFaultValue(rowData['earthFaultValue']);
          return {
            maxDisconnectionTimeMode: decoded.maxDisconnectionTimeMode,
            disconnectionTime: decoded.disconnectionTime
              ?? originalLoad?.disconnection?.disconnectionTime ?? 0,
          };
        })()
        : originalLoad?.disconnection,
      diversity: (rowData['diversityFactor'] != null || rowData['isDuty'] != null)
        ? {
          ...originalLoad?.diversity,
          ...(rowData['diversityFactor'] != null && { diversityFactor: rowData['diversityFactor'] }),
          ...(rowData['isDuty'] != null && { isDuty: rowData['isDuty'] }),
        }
        : originalLoad?.diversity,
      cableSizing: rowData['maxCableSize'] != null
        ? { ...originalLoad?.cableSizing, maxCableSize: rowData['maxCableSize'] }
        : originalLoad?.cableSizing,
      voltageDrop: (rowData['useGlobalVoltageDropLimit'] != null || rowData['voltageDropLimitPercentage'] != null)
        ? {
          ...originalLoad?.voltageDrop,
          ...(rowData['useGlobalVoltageDropLimit'] != null && { useGlobalLimit: rowData['useGlobalVoltageDropLimit'] }),
          ...(rowData['voltageDropLimitPercentage'] != null && { limitPercentage: rowData['voltageDropLimitPercentage'] }),
        }
        : originalLoad?.voltageDrop,
    };

    return viewLoad;
  }

  /**
   * Strips display-only properties from a DisplayableViewLoad to produce a plain ViewLoad
   * suitable for sending to the batch update endpoint.
   */
  private stripDisplayProperties(load: any): ViewLoad | null {
    if (!load) return null;

    // TODO
    // TODO: Add more properties if required in the future
    // TODO
    const {
      connectionTypeDisplayName,
      earthFaultDisconnectionTimeDisplayName,
      displayableLoadType,
      ...viewLoad
    } = load;

    return viewLoad as ViewLoad;
  }

  /**
   * Creates a simple hash string from the relevant fields of a bulk-edit load row.
   * Used to detect whether the row state has changed since we last fetched options.
   */
  private computeRowStateHash(rowData: Record<string, any>): string {
    // Include only the fields that affect which options the backend returns
    // TODO
    // TODO: Add more properties if required in the future
    // TODO
    const relevantFields = {
      loadTypeId: rowData['loadTypeId'] ?? null,
    };
    return JSON.stringify(relevantFields);
  }

  /**
   * Wrap DevExtreme's filter hook so non-filterRow targets keep default behavior
   * while filter-row performs text search against the resolved display value.
   */
  private createLookupFilterExpression(displayResolver: (rowData: any) => string | null | undefined) {
    const component = this;
    return function (this: any, filterValue: unknown, selectedFilterOperation: string | null, target: string) {
      if (target !== 'filterRow') {
        return this.defaultCalculateFilterExpression?.(filterValue, selectedFilterOperation, target);
      }
      return component.calculateLookupTextFilterExpression(filterValue, target, displayResolver);
    };
  }

  /**
   * Builds a case-insensitive text filter function for lookup-like columns.
   * This keeps filter-row search working on display text instead of raw IDs/composite keys.
   */
  private calculateLookupTextFilterExpression(
    filterValue: unknown,
    _target: string,
    displayResolver: (rowData: any) => string | null | undefined
  ): any {
    if (filterValue == null || filterValue === '') return undefined;
    const searchText = String(filterValue).toLowerCase();
    return (rowData: any) => {
      const displayText = displayResolver(rowData) ?? '';
      return displayText.toLowerCase().includes(searchText);
    };
  }

  //
  // LoadType Method helper
  //

  /**
   * Resolves the display text for load type from the row data.
   */
  private resolveLoadTypeDisplayText(rowData: any): string {
    if (!rowData) return '';
    return rowData.loadTypeDisplayName || '';
  }

  //
  // Earth Fault Disconnection Time helper
  //

  /**
   * Encodes the load's earth fault setting as a composite string:
   * 'auto' or 'fixed:0.4'
   */
  private encodeEarthFaultValue(load: any): string | null {
    const setting = load.disconnection;
    if (!setting) return null;
    if (setting.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto) return 'auto';
    return `fixed:${setting.disconnectionTime}`;
  }

  /**
   * Resolves the display text for the earth fault column.
   */
  private resolveEarthFaultDisplayText(rowData: any): string {
    return rowData.earthFaultDisplay ?? '';
  }

  /**
   * Decodes a composite earth fault dropdown value back into EarthFaultDisconnectionTime fields.
   * "auto"      → { maxDisconnectionTimeMode: Auto, disconnectionTime: null }
   * "fixed:0.4" → { maxDisconnectionTimeMode: Fixed, disconnectionTime: 0.4 } (e.g.)
   */
  private decodeEarthFaultValue(compositeValue: string): {
    maxDisconnectionTimeMode: MaxDisconnectionTimeMode;
    disconnectionTime: number | null;
  } {
    if (compositeValue === 'auto') {
      return { maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Auto, disconnectionTime: null };
    }
    // e.g. "fixed:0.4"
    const time = parseFloat(compositeValue.split(':')[1]);
    return { maxDisconnectionTimeMode: MaxDisconnectionTimeMode.Fixed, disconnectionTime: time };
  }

  //
  // Load Type CustomStore
  //

  private createLoadTypeCustomStore(
    loadId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.loadRowOptionsSignal()[loadId];
        if (cached?.options?.loadType?.id?.availableOptions) {
          return Promise.resolve(this.mapOptions(cached.options.loadType.id.availableOptions));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText, disabled: false }]
          : [];

        return firstValueFrom(
          this.loadRowOptions$.pipe(
            map((opts) => opts[loadId]),
            filter((rowOpt) => !!rowOpt?.options?.loadType?.id?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapOptions(rowOpt!.options!.loadType!.id.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText, disabled: false });
        }
        return Promise.resolve(null);
      },
    });
  }

  private mapOptions(availableOptions: Array<{ value: number; description: string; available: boolean }>): { value: number; description: string; disabled: boolean }[] {
    return availableOptions.map((opt) => ({
      value: opt.value,
      description: opt.description,
      disabled: !opt.available,
    }));
  }

  //
  // Earth Fault Disconnection Time CustomStore
  //

  /**
   * Creates a DevExtreme CustomStore for the earth fault dropdown.
   * Falls back to a stub item while the API call is in-flight.
   */
  private createEarthFaultCustomStore(
    loadId: string,
    currentValue: string | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.loadRowOptionsSignal()[loadId];
        if (cached?.options?.disconnection) {
          return Promise.resolve(this.mapEarthFaultOptions(cached.options.disconnection));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        return firstValueFrom(
          this.loadRowOptions$.pipe(
            map((opts) => opts[loadId]),
            filter((rowOpt) => !!rowOpt?.options?.disconnection && !rowOpt.loading),
            map((rowOpt) => this.mapEarthFaultOptions(rowOpt!.options!.disconnection!))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: string) => {
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }
        return Promise.resolve(null);
      },
    });
  }

  /**
   * Maps EarthFaultDisconnectionTimeOptions into a flat dropdown list:
   * [Auto, ...fixedTimeOptions]
   */
  private mapEarthFaultOptions(opts: any): { value: string; description: string; disabled: boolean }[] {
    const items: { value: string; description: string; disabled: boolean }[] = [];

    items.push({ value: 'auto', description: this.columnStrings.auto, disabled: false });

    const availableOptions = opts.disconnectionTime?.availableOptions ?? [];
    for (const opt of availableOptions) {
      if (opt.value != null) {
        items.push({
          value: `fixed:${opt.value}`,
          description: opt.displayValue ?? `${opt.value}`,
          disabled: !opt.available,
        });
      }
    }

    return items;
  }


  /**
   * Collects all current states of the loads that were modified (as ViewLoad[])
   * and dispatches the batch-apply action to persist changes to the backend.
   */
  private applyLoadChanges(): void {
    const projectId = this.projectId;
    if (!projectId) return;

    const modifiedIds = this.bulkEditFacade.modifiedLoadIdsSignal();
    if (modifiedIds.length === 0) return; // nothing to apply

    const loads = this.bulkLoadsSignal();

    // Strip display-only properties to get plain ViewLoad[] for the API.
    // Only send loads that were actually modified since the last apply.
    const modifiedIdSet = new Set(modifiedIds);
    const proposedStates = loads
      .filter((load) => load.id != null && modifiedIdSet.has(String(load.id)))
      .map((load) => this.stripDisplayProperties(load))
      .filter((vl): vl is ViewLoad => vl !== null);

    if (proposedStates.length === 0) return;

    this.bulkEditFacade.batchApplyLoads(projectId, proposedStates);
  }

  /**
   * Callback function that is called whenever validation errors change in the grid.
   */
  onValidationErrorsChanged(hasErrors: boolean): void {
    this.bulkEditFacade.setValidationErrors(hasErrors);
  }
}
