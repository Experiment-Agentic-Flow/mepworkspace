import { Component, inject, OnInit, OnDestroy, computed, CUSTOM_ELEMENTS_SCHEMA, viewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditFacade, BulkEditGridOptions, ViewCablePatch, BulkEditApplyService, DisplayableViewCable, BulkEditFilterProviderService } from '@hcworkspace/electricaldomain/bulkedit/data-access'
import { ViewCable, ReducedNeutral, NeutralSizeConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import CustomStore from 'devextreme/data/custom_store';
import { firstValueFrom } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'ed-bulkedit-cable',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule, BulkEditGridComponent],
  templateUrl: './bulkedit-cable.component.html',
  styleUrls: ['./bulkedit-cable.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditCableComponent implements OnInit, OnDestroy {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly applyService = inject(BulkEditApplyService);
  private readonly filterProvider = inject(BulkEditFilterProviderService);

  bulkCablesSignal = this.bulkEditFacade.bulkCablesSignal;
  bulkCablesLoadedSignal = this.bulkEditFacade.bulkCablesLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  bulkEditGrid = viewChild(BulkEditGridComponent);

  // Track selected row keys for multi-edit propagation
  selectedRowKeys = signal<string[]>([]);

  bulkEditFilter: string[] | undefined = undefined;

  /**
   * True when any background operation (batch update or batch apply)
   * is in progress. Used to lock the grid and prevent edits.
   */
  readonly gridLocked = computed(() =>
    this.bulkEditFacade.batchUpdatingSignal() || this.bulkEditFacade.batchApplyingSignal()
  );

  readonly gridLoadingMessage = computed(() => {
    if (this.bulkEditFacade.batchApplyingSignal()) return 'Applying changes…';
    if (this.bulkEditFacade.batchUpdatingSignal()) return 'Updating…';
    return false as const;
  });
  
  /**
   * Columns that support multi-edit propagation to other selected rows.
   */
  private readonly multiEditColumns = ['name', 'description', 'cableTypeId', 'installationMethodId','cableNeutralSettingValue', 'length', 'temperature', 'ciMode', 'ciOverride'] as const;

  /**
   * Observable of rowOptions — only needed for the CustomStore's async load().
   * Signals can't be awaited, so we convert once here.
   */
  private rowOptions$ = toObservable(this.bulkEditFacade.rowOptionsSignal);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  constructor() {
     /**
     * In order to wire up the filter provider, we need to request the filter and subscribe to the observable which gets updated when the filter is provided.
     * The BulkEditFilterProviderService handles the logic of whether to actually wait for the filter or not based on the query param, so we can call requestFilter unconditionally here.
     */
    this.filterProvider.requestFilter("cable");
    this.filterProvider.filter$.pipe(takeUntilDestroyed()).subscribe((filter) => {
      this.bulkEditFilter = filter?.include as string[] | undefined;
      // Only call the API when it should wait for the filter and we have received the filter signal. If shouldWaitForFilter is false, it means we are not waiting for a filter and can call the API immediately on init (see ngOnInit). 
      // If shouldWaitForFilter is true but we haven't received the filter signal yet, we should not call the API until we receive the signal to avoid calling the API with an incomplete filter.
      if (this.projectId && this.filterProvider.shouldWaitForFilter && !this.isWaitingForFilterSignal()) {
        this.bulkEditFacade.getBulkCables(this.projectId, this.bulkEditFilter);
      }
     })
  }

  /**
   * Build a lookup map: cableTypeId → display string, from ALL cached row options.
   * This allows the grid to resolve a numeric cableTypeId to a readable label
   * even when the row is not actively selected/edited.
   */
  private cableTypeLookupMap = computed(() => {
    const allRowOptions = this.bulkEditFacade.rowOptionsSignal();
    const lookupMap = new Map<number, string>();

    for (const cableId of Object.keys(allRowOptions)) {
      const opts = allRowOptions[cableId]?.options?.cableType?.id?.availableOptions;
      if (!opts) continue;
      for (const opt of opts) {
        if (!lookupMap.has(opt.value)) {
          lookupMap.set(opt.value, this.formatCableTypeDisplay(opt.description, opt.material, opt.codes));
        }
      }
    }
    return lookupMap;
  });

  /**
   * Build a lookup map: installationMethodId → display string, from ALL cached row options.
   */
  private installationMethodLookupMap = computed(() => {
    const allRowOptions = this.bulkEditFacade.rowOptionsSignal();
    const lookupMap = new Map<number, string>();

    for (const cableId of Object.keys(allRowOptions)) {
      const opts = allRowOptions[cableId]?.options?.installationMethod?.id?.availableOptions;
      if (!opts) continue;
      for (const opt of opts) {
        if (!lookupMap.has(opt.value)) {
          lookupMap.set(opt.value, opt.description);
        }
      }
    }
    return lookupMap;
  });

  /**
   * Build a lookup map: composite neutral value → display string, from ALL cached row options.
   * Composite key format: "type:0" for Auto, "type:1" for Double, "size:25" for Manual sizes.
   */
  private cableNeutralLookupMap = computed(() => {
    const allRowOptions = this.bulkEditFacade.rowOptionsSignal();
    const lookupMap = new Map<string, string>();

    for (const cableId of Object.keys(allRowOptions)) {
      const neutralOpts = allRowOptions[cableId]?.options?.cableNeutralSetting;
      if (!neutralOpts) continue;

      // Add Auto and Double from reducedNeutral options
      const rnOpts = neutralOpts.reducedNeutral?.availableOptions;
      if (rnOpts) {
        for (const opt of rnOpts) {
          if (opt.value === ReducedNeutral.Auto || opt.value === ReducedNeutral.Double) {
            const key = `type:${opt.value}`;
            if (!lookupMap.has(key)) {
              lookupMap.set(key, opt.displayValue ?? '');
            }
          }
        }
      }

      // Add size options
      const sizeOpts = neutralOpts.reducedNeutralSizeId?.availableOptions;
      if (sizeOpts) {
        for (const opt of sizeOpts) {
          if (opt.value != null) {
            const key = `size:${opt.value}`;
            if (!lookupMap.has(key)) {
              lookupMap.set(key, opt.displayValue ?? '');
            }
          }
        }
      }
    }
    return lookupMap;
  });

  gridDataSource = computed(() =>
    this.bulkCablesSignal().map((cable) => ({
      // TODO
      // TODO: add more properties
      // TODO
      id: cable.id ?? '',
      name: cable.name ?? '',
      description: cable.description ?? '',

      // Store the numeric cable type ID for lookup-based editing
      cableTypeId: cable.cableType?.id ?? null,
      // Keep the display-only description for the initial render (before options are fetched)
      cableTypeDescription: cable.cableTypeDisplayName?.descriptionDisplayName ?? '',
      cableTypeMaterial: cable.cableTypeDisplayName?.materialDisplayName ?? '',
      cableTypeCodes: cable.cableTypeDisplayName?.codesDisplayName ?? '',

      // Store the numeric installation method ID for lookup-based editing
      installationMethodId: cable.installationMethod?.id ?? null,
      // Keep the display-only description for initial render
      installationMethodDescription: cable.installationMethodDisplayName ?? '',

      connectionType: cable.connectionTypeDisplayName ?? '',
      length: cable.cableLength?.length ?? null,
      temperature: cable.cableThermalSettings?.temperature ?? null,
      sizeDisplayName: cable.sizeDisplayName ?? '',
      configuration: cable.configurationDisplayName ?? '',

      // Composite neutral setting value for the dropdown
      cableNeutralSettingValue: this.encodeCableNeutralValue(cable),
      // Display-only fields for initial render (before options loaded)
      cableNeutralSettingDisplay: this.getCableNeutralInitialDisplay(cable),
      // Whether the neutral setting is available for this cable
      cableNeutralSettingAvailable: cable.cableNeutralSettingDisplayName?.available ?? false,

      // Ci (thermal insulation correction factor)
      ciAvailable: cable.isCableThermalInsulationAvailable ?? false,
      ciMode: (cable.isCableThermalInsulationAvailable ?? false)
        ? (cable.thermalInsulation?.shouldOverrideCi ? 'Manual' : 'Auto')
        : null,
      ciOverride: (cable.isCableThermalInsulationAvailable ?? false)
        ? (cable.thermalInsulation?.overrideCi ?? null)
        : null,
    }))
  );

  gridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    columns: [
  // TODO
  // TODO: add more properties
  // TODO
  {
    dataField: 'name',
    caption: 'Name',
    allowEditing: true,
    width: 160,
    minWidth: 120,
    sortOrder: 'asc', // Initial sort by name ascending
    sortIndex: 0 // Make it the primary sort column
  },
  {
    dataField: 'description',
    caption: 'Description',
    allowEditing: true,
    width: 180,
    minWidth: 120,
  },
  {
    dataField: 'cableTypeId',
    caption: 'Cable Type',
    allowEditing: true,
    width: 280,
    minWidth: 200,
    lookup: {
      dataSource: [],
      valueExpr: 'value',
      displayExpr: 'description',
    },
    // Use calculateDisplayValue so the grid always shows readable text,
    // even when the lookup dataSource hasn't been populated yet for that row
    calculateDisplayValue: (rowData: any) => this.resolveCableTypeDisplayText(rowData),
  },
  {
    dataField: 'installationMethodId',
    caption: 'Installation Method',
    allowEditing: true,
    width: 260,
    minWidth: 180,
    lookup: {
      dataSource: [],
      valueExpr: 'value',
      displayExpr: 'description',
    },
    calculateDisplayValue: (rowData: any) => this.resolveInstallationMethodDisplayText(rowData),
  },
  {
    dataField: 'ciMode',
    caption: 'Ci Mode',
    allowEditing: true,
    width: 110,
    minWidth: 90,
    lookup: {
      dataSource: [
        { value: 'Auto', description: 'Auto' },
        { value: 'Manual', description: 'Manual' },
      ],
      valueExpr: 'value',
      displayExpr: 'description',
    },
    calculateDisplayValue: (rowData: any) => {
      if (!rowData?.ciAvailable) return '';
      return rowData.ciMode ?? '';
    },
  },
  {
    dataField: 'ciOverride',
    caption: 'Ci',
    allowEditing: true,
    width: 80,
    minWidth: 60,
    dataType: 'number',
    alignment: 'center',
    calculateDisplayValue: (rowData: any) => {
      if (!rowData?.ciAvailable) return '';
      if (rowData.ciMode !== 'Manual') return '';  // Auto → blank for now
      return rowData.ciOverride != null ? rowData.ciOverride : '';
    },
  },
  {
    dataField: 'cableNeutralSettingValue',
    caption: 'Neutral Conductor Sizing',
    allowEditing: true,
    width: 220,
    minWidth: 160,
    lookup: {
      dataSource: [],
      valueExpr: 'value',
      displayExpr: 'description',
    },
    calculateDisplayValue: (rowData: any) => this.resolveCableNeutralDisplayText(rowData),
  },
  {
    dataField: 'connectionType',
    caption: 'Connection Type',
    allowEditing: false,
    width: 160,
    minWidth: 120,
  },
  {
    dataField: 'length',
    caption: 'Length',
    allowEditing: true,
    width: 90,
    minWidth: 70,
    alignment: 'center',
  },
  {
    dataField: 'temperature',
    caption: 'Temperature',
    allowEditing: true,
    width: 110,
    minWidth: 80,
    alignment: 'center'
  },
  {
    dataField: 'sizeDisplayName',
    caption: 'Size',
    allowEditing: false,
    width: 100,
    minWidth: 80,
  },
  {
    dataField: 'configuration',
    caption: 'Configuration',
    allowEditing: false,
    width: 140,
    minWidth: 100,
  },
],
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
    width: '100%',
    height: 'auto',
    onRowClick: (event) => this.onRowClick(event),
    onRowUpdating: (event) => this.onRowUpdating(event),
    onEditingStart: (event) => this.onEditingStart(event),
    onEditorPreparing: (event) => this.onEditorPreparing(event),
    onSelectionChanged: (event) => this.onSelectionChanged(event),
  };

  ngOnInit(): void {
    const projectId = this.projectId;
    // If shouldWaitForFilter is false, it means we are not waiting for a filter and can call the API immediately on init. 
    // If shouldWaitForFilter is true, we should wait for the filter signal before calling the API, which is handled in the filter$ subscription in the constructor.
    if (projectId && !this.filterProvider.shouldWaitForFilter) {
      this.bulkEditFacade.getBulkCables(projectId);
    }

    // Register cable-specific apply handler
    this.applyService.register(() => this.applyCableChanges());
  }

   ngOnDestroy(): void {
    this.applyService.unregister();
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
     * for (const cableId of newlySelected) {
     *   const rowData = this.gridDataSource().find((r) => r.id === cableId);
     *   if (rowData) {
     *     this.ensureRowOptionsLoaded(cableId, rowData);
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
  onRowClick(event: any): void {
    if (event.rowType !== 'data') return;

    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const cableId = event.data?.id as string;
    if (!cableId) return;

    this.ensureRowOptionsLoaded(cableId, event.data);
  }

  /**
   * Fires whenever a cell enters edit mode — covers all editable columns
   * (text, number, lookup).
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  onEditingStart(event: any): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const cableId = event.data?.id as string;
    if (!cableId) return;

    this.ensureRowOptionsLoaded(cableId, event.data);
  }

  /**
   * Dynamically sets the dropdown dataSource for the cableTypeId/installationMethodId columns
   * when the editor is about to open. This ensures the lookup reflects
   * the options fetched for the specific row being edited.
   *
   * Note: ensureRowOptionsLoaded is already called by onEditingStart,
   * so we don't need to call it again here.
   * 
   * Note: This is blocked when a update/apply batch operation is in progress.
   */
  onEditorPreparing(event: EditorPreparingEvent): void {
    if (event.parentType !== 'dataRow') return;

    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }

    const cableId = event.row?.data?.id as string;
    if (!cableId) return;

    if (event.dataField === 'cableTypeId') {
      const currentCableTypeId = event.row?.data?.cableTypeId as number | null;
      const currentDisplayText = this.resolveCableTypeDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createCableTypeCustomStore(cableId, currentCableTypeId, currentDisplayText),
        valueExpr: 'value',
        displayExpr: 'description',
        searchEnabled: true,
        itemTemplate: (itemData: any, _itemIndex: number, itemElement: any) => {
          const line1 = document.createElement('div');
          line1.textContent = itemData.descriptionLine ?? itemData.description ?? '';
          itemElement.appendChild(line1);
    
          const materialWithCodesLineText = itemData.materialWithCodesLine ?? '';
          if (materialWithCodesLineText) {
            const line2 = document.createElement('div');
            line2.textContent = materialWithCodesLineText;
            line2.style.fontSize = '0.85em';
            line2.style.opacity = '0.7';
            itemElement.appendChild(line2);
          }
        },
      };
    }

    if (event.dataField === 'installationMethodId') {
      const currentInstMethodId = event.row?.data?.installationMethodId as number | null;
      const currentDisplayText = this.resolveInstallationMethodDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createInstallationMethodCustomStore(cableId, currentInstMethodId, currentDisplayText),
        valueExpr: 'value',
        displayExpr: 'description',
        searchEnabled: true,
      };
    }

    if (event.dataField === 'cableNeutralSettingValue') {
      const available = this.isCableNeutralAvailable(cableId, event.row?.data?.cableNeutralSettingAvailable);
      if (!available) {
        event.cancel = true;
        return;
      }

      const currentCompositeValue = event.row?.data?.cableNeutralSettingValue as string | null;
      const currentDisplayText = this.resolveCableNeutralDisplayText(event.row?.data);

      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createCableNeutralCustomStore(cableId, currentCompositeValue, currentDisplayText),
        valueExpr: 'value',
        displayExpr: 'description',
        searchEnabled: true,
      };
    }

    if (event.dataField === 'ciMode' || event.dataField === 'ciOverride') {
      const available = this.isCiAvailable(cableId, event.row?.data?.ciAvailable);
      if (!available) {
        event.cancel = true;
        return;
      }
    }
    
    if (event.dataField === 'ciOverride') {
      if (event.row?.data?.ciMode !== 'Manual') {
        event.cancel = true;
        return;
      }
    }
  }

  /**
   * Fired before a cell edit is committed. Maps grid field changes
   * to a ViewCablePatch and calls the batch update endpoint.
   * Also propagates changes to other selected rows if multi-edit applies.
   */
  onRowUpdating(event: any): void {
    const cableId = event.key as string;
    if (!cableId) return;

    const newData = event.newData ?? {};
    const patch: ViewCablePatch = {};
    const localChanges: Record<string, any> = {};

    // Capture the ORIGINAL cable BEFORE any  update 
    // This is the pre-edit ViewCable that the backend expects in the request body.
    const originalCable = this.bulkCablesSignal().find((c) => c.id === cableId);
    const preEditViewCable = this.stripDisplayProperties(originalCable);

    // Cable Type
    if ('cableTypeId' in newData) {
      patch.cableType = { id: newData.cableTypeId };
    
      // Look up raw option data for accurate description/material
      let description = '';
      let material = '';
      let codes: string[] = [];
      const allRowOptions = this.bulkEditFacade.rowOptionsSignal();
      for (const key of Object.keys(allRowOptions)) {
        const found = allRowOptions[key]?.options?.cableType?.id?.availableOptions?.find(
          (o: any) => o.value === newData.cableTypeId
        );
        if (found) {
          description = found.description ?? '';
          material = found.material ?? '';
          codes = found.codes ?? [];
          break;
        }
      }
    
      localChanges['cableType'] = { id: newData.cableTypeId };
      localChanges['cableTypeDisplayName'] = {
        descriptionDisplayName: description,
        materialDisplayName: material,
        codesDisplayName: codes.length ? codes.map((c: string) => `(${c})`).join(' ') : '',
      };
    }

    // Installation Method
    if ('installationMethodId' in newData) {
      patch.installationMethod = { id: newData.installationMethodId };

      const lookupMap = this.installationMethodLookupMap();
      localChanges['installationMethod'] = { id: newData.installationMethodId };
      localChanges['installationMethodDisplayName'] = lookupMap.get(newData.installationMethodId) ?? '';
    }

    // Cable Length
    if ('length' in newData) {
      patch.cableLength = { length: newData.length };

      localChanges['cableLength'] = {
        ...originalCable?.cableLength,
        length: newData.length,
      };
    }

    // Name
    if ('name' in newData) {
      // No need to patch the name using the batchUpdateCables endpoint (Step 1 is sufficient)
      localChanges['name'] = newData.name;
    }

    // Description
    if ('description' in newData) {
      // No need to patch the description using the batchUpdateCables endpoint (Step 1 is sufficient)
      localChanges['description'] = newData.description;
    }

    // Temperature
    if ('temperature' in newData) {
      patch.cableThermalSettings = { temperature: newData.temperature };

      localChanges['cableThermalSettings'] = {
        ...originalCable?.cableThermalSettings,
        temperature: newData.temperature,
      };
    }

    // Cable Neutral Setting
    if ('cableNeutralSettingValue' in newData) {
      const compositeValue = newData.cableNeutralSettingValue as string;
      const decoded = this.decodeCableNeutralValue(compositeValue);

      patch.cableNeutralSetting = {
        reducedNeutral: decoded.reducedNeutral,
        reducedNeutralSizeId: decoded.reducedNeutralSizeId,
      };

      localChanges['cableNeutralSetting'] = {
        reducedNeutral: decoded.reducedNeutral,
        reducedNeutralSizeId: decoded.reducedNeutralSizeId
          ?? originalCable?.cableNeutralSetting?.reducedNeutralSizeId,
      };

      // Update the display name from the lookup
      const lookupMap = this.cableNeutralLookupMap();
      const displayText = lookupMap.get(compositeValue) ?? '';
      if (decoded.reducedNeutral === ReducedNeutral.Manual) {
        localChanges['cableNeutralSettingDisplayName'] = {
          ...originalCable?.cableNeutralSettingDisplayName,
          reducedNeutralSizeIdDisplayName: displayText,
        };
      } else {
        localChanges['cableNeutralSettingDisplayName'] = {
          ...originalCable?.cableNeutralSettingDisplayName,
          reducedNeutralDisplayName: displayText,
        };
      }
    }

    // Ci Mode
    if ('ciMode' in newData) {
      const isManual = newData.ciMode === 'Manual';
      patch.thermalInsulation = {
        shouldOverrideCi: isManual,
        // Remark: one could argue that this could be a feature,
        //         basically changing the Ci Mode in MultiEdit would have consequences for the Ci Override.
        //         but for now we are avoiding this part, in order to not cause confusion to the user.
        // When switching to Auto, clear the override; when switching to Manual, keep existing
        //overrideCi: isManual ? (originalCable?.thermalInsulation?.overrideCi ?? null) : null,
      };
    
      localChanges['thermalInsulation'] = {
        ...originalCable?.thermalInsulation,
        shouldOverrideCi: isManual,
      };
    }
    
    // Ci Override
    if ('ciOverride' in newData) {
      patch.thermalInsulation = {
        ...(patch.thermalInsulation ?? {}),
        shouldOverrideCi: true,
        overrideCi: newData.ciOverride,
      };
    
      localChanges['thermalInsulation'] = {
        ...originalCable?.thermalInsulation,
        shouldOverrideCi: true,
        overrideCi: newData.ciOverride,
      };
    }

    // Step 1. Optimistic local update so the grid reflects the change immediately
    if (Object.keys(localChanges).length > 0) {
      this.bulkEditFacade.updateBulkCableRow(cableId, localChanges);
    }

    // Step 2. Determine which multi-edit column was changed
    const changedMultiEditColumn = this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn
      && selectedKeys.includes(cableId)
      && selectedKeys.length > 1;

    // Step 3. Collect all cable IDs and their pre-edit ViewCables for the batch update
    const allAffectedCableIds: string[] = [cableId];
    const allPreEditViewCables: ViewCable[] = preEditViewCable ? [preEditViewCable] : [];

    const fieldsToAvoidForBatchUpdate = ['name', 'description'];
    const changedFieldToAvoidForBatchUpdate = fieldsToAvoidForBatchUpdate.some((f) => f in newData);

    if (isMultiEdit) {
      const otherSelectedKeys = selectedKeys.filter((key) => key !== cableId);
      // Step 4. Propagate optimistic local changes to other selected rows
      for (const otherKey of otherSelectedKeys) {
        if (!changedFieldToAvoidForBatchUpdate) {
          const otherCable = this.bulkCablesSignal().find((c) => c.id === otherKey);
          if (!otherCable) continue;

          // Skip rows where neutral setting is not available
          if ('cableNeutralSettingValue' in newData) {
            const otherAvailable = this.isCableNeutralAvailable(
              otherKey,
              (otherCable as any).cableNeutralSettingDisplayName?.available ?? false
            );
            if (!otherAvailable) continue;
          }

          // Skip rows where Ci is not available
          if ('ciMode' in newData || 'ciOverride' in newData) {
            const otherAvailable = this.isCiAvailable(
              otherKey,
              (otherCable as any).isCableThermalInsulationAvailable ?? false
            );
            if (!otherAvailable) continue;
          }

          // Capture pre-edit state before optimistic update
          const otherPreEdit = this.stripDisplayProperties(otherCable);
          if (otherPreEdit) {
            allPreEditViewCables.push(otherPreEdit);
          }
          allAffectedCableIds.push(otherKey);
        }
        else {
          // Build local changes for the other row using the same patch values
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
            this.bulkEditFacade.updateBulkCableRow(otherKey, otherLocalChanges);
          }
        }
      }
    }

    // Only proceed if there's actually a patch to send
    if (Object.keys(patch).length === 0) return;

    // 5. Call the batch update endpoint with ALL affected cables
    if (!changedFieldToAvoidForBatchUpdate && allPreEditViewCables.length > 0) {
      this.bulkEditFacade.batchUpdateCables(
        this.projectId,
        allPreEditViewCables,
        patch
      );
    }
  }

  //
  // Private helpers
  //

  /**
   * Formats the cable type display string as "Description Material Codes".
   * Handles missing/null values gracefully.
   */
  private formatCableTypeDisplay(description?: string, material?: string, codes?: string | string[]): string {
    const codesText = Array.isArray(codes)
      ? (codes.length ? ' ' + codes.map(c => `(${c})`).join(' ') : '')
      : (codes ? ' ' + codes : '');
    if (description && material) {
      return `${description} ${material} ${codesText}`;
    }
    return (description || material || '') + codesText;
  }

  private formatCableTypeMaterialWithCodes(material?: string, codes?: string[]): string {
    const codesText = codes?.length ? ' ' + codes.map(c => `(${c})`).join(' ') : '';
    return (material ?? '') + codesText;
  }

  /**
   * Resolves the display text for the current cable type from the row data.
   */
  private resolveCableTypeDisplayText(rowData: any): string {
    if (!rowData) return '';
    const lookupMap = this.cableTypeLookupMap();
    if (rowData.cableTypeId != null && lookupMap.has(rowData.cableTypeId)) {
      return lookupMap.get(rowData.cableTypeId)!;
    }
    const desc = rowData.cableTypeDescription || '';
    const mat = rowData.cableTypeMaterial || '';
    const codes = rowData.cableTypeCodes || '';
    return this.formatCableTypeDisplay(desc, mat, codes);
  }

  /**
   * Creates a simple hash string from the relevant fields of a bulk-edit cable row.
   * Used to detect whether the row state has changed since we last fetched options.
   */
  private computeRowStateHash(rowData: Record<string, any>): string {
    // Include only the fields that affect which options the backend returns
    // TODO
    // TODO: Add more properties
    // TODO
    const relevantFields = {
      cableTypeId: rowData['cableTypeId'] ?? null,
      installationMethodId: rowData['installationMethodId'] ?? null
    };
    return JSON.stringify(relevantFields);
  }

  /**
   * Ensures options are being fetched for the given row (deferred to avoid DevExtreme cycle issues).
   */
  private ensureRowOptionsLoaded(cableId: string, rowData: any): void {
    const stateHash = this.computeRowStateHash(rowData ?? {});
    const currentState = this.buildViewCableFromRow(rowData ?? {});
    setTimeout(() => {
      this.bulkEditFacade.getRowCableOptionsWithCurrentState(this.projectId, cableId, stateHash, currentState);
    });
  }

  /**
   * Resolves the display text for the current installation method from the row data.
   */
  private resolveInstallationMethodDisplayText(rowData: any): string {
    if (!rowData) return '';
    const lookupMap = this.installationMethodLookupMap();
    if (rowData.installationMethodId != null && lookupMap.has(rowData.installationMethodId)) {
      return lookupMap.get(rowData.installationMethodId)!;
    }
    return rowData.installationMethodDescription || '';
  }

  //
  // Cable Neutral Setting helpers
  //

  /**
   * Encodes the cable's neutral setting into a composite string key
   * for the dropdown: "type:0" (Auto), "type:1" (Double), "size:25" (Manual + sizeId)
   */
  private encodeCableNeutralValue(cable: DisplayableViewCable): string | null {
    const setting = cable.cableNeutralSetting;
    if (!setting) return null;
    if (!cable.cableNeutralSettingDisplayName?.available) return null;

    if (setting.reducedNeutral === ReducedNeutral.Auto || setting.reducedNeutral === ReducedNeutral.Double) {
      return `type:${setting.reducedNeutral}`;
    }
    // Manual → use the size ID
    return `size:${setting.reducedNeutralSizeId}`;
  }

  /**
   * Returns the display text for the neutral setting column from
   * DisplayableCableNeutral (before options are fetched).
   */
  private getCableNeutralInitialDisplay(cable: DisplayableViewCable): string {
    const display = cable.cableNeutralSettingDisplayName;
    if (!display?.available) return '';

    const setting = cable.cableNeutralSetting;
    if (!setting) return '';

    if (setting.reducedNeutral === ReducedNeutral.Auto || setting.reducedNeutral === ReducedNeutral.Double) {
      return display.reducedNeutralDisplayName ?? '';
    }
    return display.reducedNeutralSizeIdDisplayName ?? '';
  }

  /**
   * Resolves the display text for the neutral setting from either
   * the lookup map (options loaded) or the initial display data.
   */
  private resolveCableNeutralDisplayText(rowData: any): string {
    if (!rowData?.cableNeutralSettingAvailable) return '';

    const compositeValue = rowData.cableNeutralSettingValue as string | null;
    if (!compositeValue) return rowData.cableNeutralSettingDisplay ?? '';

    // Try the lookup map first (populated from fetched options)
    const lookupMap = this.cableNeutralLookupMap();
    if (lookupMap.has(compositeValue)) {
      return lookupMap.get(compositeValue)!;
    }

    // Fallback to the initial display text
    return rowData.cableNeutralSettingDisplay ?? '';
  }

  /**
   * Returns whether cableNeutralSetting is available for a given cable,
   * checking fetched options if available, otherwise falling back to the display model.
   */
  private isCableNeutralAvailable(cableId: string, fallbackAvailable: boolean): boolean {
    const opts = this.bulkEditFacade.rowOptionsSignal()[cableId]?.options?.cableNeutralSetting;
    if (opts) {
      return opts.showReducedNeutralSizeSettings ?? false;
    }
    return fallbackAvailable;
  }

  /**
   * Decodes a composite neutral dropdown value back into CableNeutral fields.
   * "type:0" → { reducedNeutral: Auto, reducedNeutralSizeId: null }
   * "type:1" → { reducedNeutral: Double, reducedNeutralSizeId: null }
   * "size:25"   → { reducedNeutral: Manual, reducedNeutralSizeId: 25 }
   */
  private decodeCableNeutralValue(compositeValue: string): {
    reducedNeutral: ReducedNeutral;
    reducedNeutralSizeId: number | null;
  } {
    if (compositeValue.startsWith('type:')) {
      const enumValue = parseInt(compositeValue.split(':')[1], 10) as ReducedNeutral;
      return { reducedNeutral: enumValue, reducedNeutralSizeId: null };
    }
    // "size:25"
    const sizeId = parseInt(compositeValue.split(':')[1], 10);
    return { reducedNeutral: ReducedNeutral.Manual, reducedNeutralSizeId: sizeId };
  }




  /**
   * Finds the original DisplayableViewCable for a given cable ID
   * and builds a ViewCable from it (incorporating any grid edits from rowData).
   */
  private buildViewCableFromRow(rowData: Record<string, any>): ViewCable {
    const cableId = rowData['id'] as string;

    // Find the original cable from the bulk cables list to get the full ViewCable structure
    const originalCable = this.bulkCablesSignal().find((c) => c.id === cableId);

    // Build ViewCable using the original cable as the base,
    // overlaying any values the user may have edited in the grid
    // TODO
    // TODO: we may need to add logic for rowData if we add other columns
    // TODO
    const viewCable: ViewCable = {
      id: cableId,
      name: rowData['name'] ?? originalCable?.name,
      description: rowData['description'] ?? originalCable?.description,
      cableType: rowData['cableTypeId'] != null
        ? { id: rowData['cableTypeId'] }
        : originalCable?.cableType,
      installationMethod: rowData['installationMethodId'] != null
        ? { id: rowData['installationMethodId'] }
        : originalCable?.installationMethod,
      connectionType: originalCable?.connectionType,
      cableLength: rowData['length'] != null
        ? { ...originalCable?.cableLength, length: rowData['length'] }
        : originalCable?.cableLength,
      cableThermalSettings: rowData['temperature'] != null
        ? { ...originalCable?.cableThermalSettings, temperature: rowData['temperature'] }
        : originalCable?.cableThermalSettings,
      configuration: originalCable?.configuration,
      size: originalCable?.size,
      cableMaterial: originalCable?.cableMaterial,
      conduitTrunkingMaterial: originalCable?.conduitTrunkingMaterial,
      grouping: originalCable?.grouping,
      euroClassification: originalCable?.euroClassification,
      complianceRules: originalCable?.complianceRules,
      deratingOverrides: originalCable?.deratingOverrides,
      inGroundProperties: originalCable?.inGroundProperties,
      thermalInsulation: (rowData['ciMode'] != null || rowData['ciOverride'] != null)
        ? {
            ...originalCable?.thermalInsulation,
            shouldOverrideCi: rowData['ciMode'] === 'Manual',
            overrideCi: rowData['ciOverride'] ?? originalCable?.thermalInsulation?.overrideCi ?? 0,
          } as any
        : originalCable?.thermalInsulation,
      cableNeutralSetting: rowData['cableNeutralSettingValue'] != null
        ? (() => {
            const decoded = this.decodeCableNeutralValue(rowData['cableNeutralSettingValue']);
            return {
              reducedNeutral: decoded.reducedNeutral,
              reducedNeutralSizeId: decoded.reducedNeutralSizeId
                ?? originalCable?.cableNeutralSetting?.reducedNeutralSizeId ?? 0,
            };
          })()
        : originalCable?.cableNeutralSetting,
      parallelCablesSettings: originalCable?.parallelCablesSettings,
      groupedCablesSettings: originalCable?.groupedCablesSettings,
      cpc: originalCable?.cpc,
    };

    return viewCable;
  }

  /**
   * Strips display-only properties from a DisplayableViewCable,
   * returning a plain ViewCable suitable for the API request body.
   */
  private stripDisplayProperties(cable: any): ViewCable | null {
    if (!cable) return null;

    const {
      connectionTypeDisplayName,
      cableTypeDisplayName,
      sizeDisplayName,
      installationMethodDisplayName,
      configurationDisplayName,
      cableMaterialDisplayName,
      conduitTrunkingMaterialDisplayName,
      cableLengthDisplayName,
      euroClassificationDisplayName,
      earthFaultDisconnectionTimeDisplayName,
      cableNeutralSettingDisplayName,
      groupedCablesSettingsDisplayName,
      cpcDisplayName,
      lastVerifiedDateTimeUtcDisplayName,
      ...viewCable
    } = cable;

    return viewCable as ViewCable;
  }

  /**
   * Collects all current states of the cables that were modified (as ViewCable[])
   * and dispatches the batch-apply action to persist changes to the backend.
   */
  private applyCableChanges(): void {
    const projectId = this.projectId;
    if (!projectId) return;

    const modifiedIds = this.bulkEditFacade.modifiedCableIdsSignal();
    if (modifiedIds.length === 0) return; // nothing to apply

    const cables = this.bulkCablesSignal();

    // Strip display-only properties to get plain ViewCable[] for the API
    // Only send cables that were actually modified since the last apply
    const modifiedIdSet = new Set(modifiedIds);
    const proposedStates = cables
      .filter((cable) => cable.id != null && modifiedIdSet.has(cable.id))
      .map((cable) => this.stripDisplayProperties(cable))
      .filter((vc): vc is ViewCable => vc !== null);

    if (proposedStates.length === 0) return;

    this.bulkEditFacade.batchApplyCables(projectId, proposedStates);
  }

  private isCiAvailable(cableId: string, fallbackAvailable: boolean): boolean {
    const opts = this.bulkEditFacade.rowOptionsSignal()[cableId]?.options?.thermalInsulation;
    if (opts) {
      return opts.distance?.available ?? false;
    }
    
    return fallbackAvailable;
  }

  //
  // Cable Type CustomStore
  //

  /**
   * Creates a DevExtreme CustomStore for the Cable Type dropdown editor.
   *
   * Why this pattern?
   * - When the dropdown opens, DevExtreme needs to show the current value immediately (no "Select..." flash).
   * - The full list of options may not be available yet (API call in progress).
   * - This store returns a "stub" item for the current value so the editor can resolve it instantly.
   * - Once the API responds, the store resolves with the full list of options.
   *
   * How it works:
   * - load(): Returns a Promise of the dropdown items.
   *   - If options are already cached, resolves immediately with the full list.
   *   - If not, returns a stub item for the current value, and waits for the API response.
   *   - Uses firstValueFrom to "wait for the first valid result" from the observable.
   *   - .catch(() => stubItem) ensures that if the observable errors, the stub item is returned.
   * - byKey(): Returns a Promise for a single item (by value).
   *   - Used by DevExtreme to resolve the display text for the current value.
   *   - If the full list is available, finds the item in the options.
   *   - If not, returns the stub item for the current value.
   *   - Ensures the editor always shows the correct text, even before the full list loads.
   */
  private createCableTypeCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        // 1. Try to resolve immediately from cache (full options already loaded)
        const allRowOptions = this.bulkEditFacade.rowOptionsSignal();
        const cached = allRowOptions[cableId];

        if (cached?.options?.cableType?.id?.availableOptions) {
          // Full list is ready, resolve immediately
          return Promise.resolve(this.mapCableTypeOptions(cached.options.cableType.id.availableOptions));
        }

        // 2. Build a stub item for the current value so the editor can resolve it instantly
        // This prevents the "Select..." flash while waiting for the API
        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        // 3. Wait for the real options to arrive (API response)
        // - firstValueFrom converts an observable stream (which can emit many values over time) into a single Promise (which resolves once). 
        //   DevExtreme's CustomStore.load() requires a Promise, so this is the bridge.
        //   Without it, the observable would keep emitting every time the store changes — but we only need the first valid result.
        // - filter: Only passes when options are loaded and not loading
        // - map: Transforms to dropdown format
        // - .catch(() => stubItem): If the observable errors, fallback to stub item
        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.cableType?.id?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapCableTypeOptions(rowOpt!.options!.cableType.id.availableOptions))
          )
        ).catch(() => stubItem);
      },
      // byKey: Used by DevExtreme to resolve the display text for the current value
      // Ensures the editor always shows the correct text, even before the full list loads
      byKey: (key: number) => {
        // 1. Try to resolve from the full options (if loaded)
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        const opts = cached?.options?.cableType?.id?.availableOptions;
        if (opts) {
          const found = opts.find((o: any) => o.value === key);
          if (found) {
            return Promise.resolve({
              value: found.value,
              description: this.formatCableTypeDisplay(found.description, found.material, found.codes),
              descriptionLine: found.description ?? '',
              materialWithCodesLine: this.formatCableTypeMaterialWithCodes(found.material, found.codes),
            });
          }
        }

        // 2. Fallback: Return the stub item for the current value
        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }

        // 3. If not found, return null (DevExtreme will show nothing)
        return Promise.resolve(null);
      },
    });
  }

  private mapCableTypeOptions(availableOptions: any[]): {
    value: number;
    description: string;
    descriptionLine: string;
    materialWithCodesLine: string;
    disabled: boolean;
  }[] {
    return availableOptions.map((opt: any) => ({
      value: opt.value,
      description: this.formatCableTypeDisplay(opt.description, opt.material, opt.codes),
      descriptionLine: opt.description ?? '',
      materialWithCodesLine: this.formatCableTypeMaterialWithCodes(opt.material, opt.codes),
      disabled: !opt.available,
    }));
  }

  //
  // Installation Method CustomStore
  //

  private createInstallationMethodCustomStore(
    cableId: string,
    currentValue: number | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        if (cached?.options?.installationMethod?.id?.availableOptions) {
          return Promise.resolve(this.mapInstallationMethodOptions(cached.options.installationMethod.id.availableOptions));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.installationMethod?.id?.availableOptions && !rowOpt.loading),
            map((rowOpt) => this.mapInstallationMethodOptions(rowOpt!.options!.installationMethod!.id.availableOptions))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: number) => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        const opts = cached?.options?.installationMethod?.id?.availableOptions;
        if (opts) {
          const found = opts.find((o) => o.value === key);
          if (found) {
            return Promise.resolve({ value: found.value, description: found.description });
          }
        }

        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }

        return Promise.resolve(null);
      },
    });
  }

  private mapInstallationMethodOptions(availableOptions: any[]): { value: number; description: string }[] {
    return availableOptions.map((opt: any) => ({
      value: opt.value,
      description: opt.description,
    }));
  }

  //
  // Cable Neutral Setting CustomStore
  //

  private createCableNeutralCustomStore(
    cableId: string,
    currentValue: string | null,
    currentDisplayText: string
  ): CustomStore {
    return new CustomStore({
      key: 'value',
      loadMode: 'raw',
      load: () => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        const neutralOpts = cached?.options?.cableNeutralSetting;
        if (neutralOpts) {
          return Promise.resolve(this.mapCableNeutralOptions(neutralOpts));
        }

        const stubItem = currentValue != null && currentDisplayText
          ? [{ value: currentValue, description: currentDisplayText }]
          : [];

        return firstValueFrom(
          this.rowOptions$.pipe(
            map((opts) => opts[cableId]),
            filter((rowOpt) => !!rowOpt?.options?.cableNeutralSetting && !rowOpt.loading),
            map((rowOpt) => this.mapCableNeutralOptions(rowOpt!.options!.cableNeutralSetting!))
          )
        ).catch(() => stubItem);
      },
      byKey: (key: string) => {
        const cached = this.bulkEditFacade.rowOptionsSignal()[cableId];
        const neutralOpts = cached?.options?.cableNeutralSetting;
        if (neutralOpts) {
          const items = this.mapCableNeutralOptions(neutralOpts);
          const found = items.find((i) => i.value === key);
          if (found) return Promise.resolve(found);
        }

        if (key === currentValue && currentDisplayText) {
          return Promise.resolve({ value: currentValue, description: currentDisplayText });
        }

        return Promise.resolve(null);
      },
    });
  }

  /**
   * Maps NeutralSizeConductorOptions into a flat dropdown list:
   * [Auto, Double, ...manualSizes]
   *
   * Order: Auto first, then Double, then all neutral size options.
   */
  private mapCableNeutralOptions(opts: NeutralSizeConductorOptions): { value: string; description: string; disabled: boolean }[] {
    const items: { value: string; description: string; disabled: boolean }[] = [];

    // 1. Add Auto and Double from reducedNeutral options (in enum order: Auto=0, Double=1)
    const rnOpts = opts.reducedNeutral?.availableOptions ?? [];
    for (const opt of rnOpts) {
      if ((opt.value === ReducedNeutral.Auto || opt.value === ReducedNeutral.Double)) {
        items.push({ 
          value: `type:${opt.value}`, 
          description: opt.displayValue ?? '',
          disabled: !opt.available
        });
      }
    }

    // 2. Add manual size options
    const sizeOpts = opts.reducedNeutralSizeId?.availableOptions ?? [];
    for (const opt of sizeOpts) {
      if (opt.value != null) {
        items.push({
          value: `size:${opt.value}`,
          description: opt.displayValue ?? '',
          disabled: !opt.available
        });
      }
    }

    return items;
  }

}
