import { Component, inject, OnInit, computed, CUSTOM_ELEMENTS_SCHEMA, viewChild, signal, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditFacade, BulkEditGridOptions, computeRowStateHash } from '@hcworkspace/electricaldomain/bulkedit/data-access'
import { ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { RowClickEvent, EditorPreparingEvent } from 'devextreme/ui/data_grid';
import CustomStore from 'devextreme/data/custom_store';
import { firstValueFrom } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'ed-bulkedit-cable',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule, BulkEditGridComponent],
  templateUrl: './bulkedit-cable.component.html',
  styleUrls: ['./bulkedit-cable.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditCableComponent implements OnInit {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);

  bulkCablesSignal = this.bulkEditFacade.bulkCablesSignal;
  bulkCablesLoadedSignal = this.bulkEditFacade.bulkCablesLoadedSignal;

  bulkEditGrid = viewChild(BulkEditGridComponent);

  // Currently selected row's cable ID
  selectedCableId = signal<string | null>(null);

  /**
   * Observable of rowOptions — only needed for the CustomStore's async load().
   * Signals can't be awaited, so we convert once here.
   */
  private rowOptions$ = toObservable(this.bulkEditFacade.rowOptionsSignal);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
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
          lookupMap.set(opt.value, `${opt.description} - ${opt.material}`);
        }
      }
    }
    return lookupMap;
  });

  gridDataSource = computed(() =>
    this.bulkCablesSignal().map((cable) => ({
      id: cable.id ?? '',
      name: cable.name ?? '',
      description: cable.description ?? '',
      // Store the numeric cable type ID for lookup-based editing
      cableTypeId: cable.cableType?.id ?? null,
      // Keep the display-only description for the initial render (before options are fetched)
      cableTypeDescription: cable.cableTypeDisplayName?.descriptionDisplayName ?? '',
      cableTypeMaterial: cable.cableTypeDisplayName?.materialDisplayName ?? '',
      installationMethod: cable.installationMethodDisplayName ?? '',
      connectionType: cable.connectionTypeDisplayName ?? '',
      length: cable.cableLength?.length ?? null,
      temperature: cable.cableThermalSettings?.temperature ?? null,
      sizeDisplayName: cable.sizeDisplayName ?? '',
      configuration: cable.configurationDisplayName ?? '',
    }))
  );

  gridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    columns: [
      {
        dataField: 'name',
        caption: 'Name',
        allowEditing: true,
        sortOrder: 'asc', // Initial sort by name ascending
        sortIndex: 0 // Make it the primary sort column
      },
      { dataField: 'description', caption: 'Description', allowEditing: true },
      {
        dataField: 'cableTypeId',
        caption: 'Cable Type',
        allowEditing: true,
        width: 450,
        minWidth: 350,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        // Use calculateDisplayValue so the grid always shows readable text,
        // even when the lookup dataSource hasn't been populated yet for that row
        calculateDisplayValue: (rowData: any) => {
          // First, try to resolve from the cached options lookup map
          const lookupMap = this.cableTypeLookupMap();
          if (rowData.cableTypeId != null && lookupMap.has(rowData.cableTypeId)) {
            return lookupMap.get(rowData.cableTypeId)!;
          }
          // Fallback to the pre-computed display string from the bulk-cables response
          return rowData.cableTypeDescription || '';
        },
      },
      { dataField: 'cableTypeMaterial', caption: 'Material', allowEditing: false },
      { dataField: 'installationMethod', caption: 'Installation Method', allowEditing: false },
      { dataField: 'connectionType', caption: 'Connection Type', allowEditing: false },
      { dataField: 'length', caption: 'Length', allowEditing: true },
      { dataField: 'temperature', caption: 'Temperature', allowEditing: true },
      { dataField: 'sizeDisplayName', caption: 'Size', allowEditing: false },
      { dataField: 'configuration', caption: 'Configuration', allowEditing: false },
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
    width: '90%',
    onRowUpdated: (event) => this.onRowUpdated(event),
    onRowUpdating: (event) => this.onRowUpdating(event),
    onEditorPreparing: (event) => this.onEditorPreparing(event),
  };

  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId) {
      this.bulkEditFacade.getBulkCables(projectId);
    }
  }

  onRowClicked(event: RowClickEvent): void {
    if (!event.data) return;

    const cableId = event.data.id as string;
    const stateHash = computeRowStateHash(event.data);
    const currentState = this.buildViewCableFromRow(event.data);

    this.selectedCableId.set(cableId);

    // Only dispatches an API call if the stateHash differs from the cached one
    this.bulkEditFacade.getRowCableOptionsWithCurrentState(this.projectId, cableId, stateHash, currentState);
  }

    /**
   * Dynamically sets the dropdown dataSource for the cableTypeId column
   * when the editor is about to open. This ensures the lookup reflects
   * the options fetched for the specific row being edited.
   */
  onEditorPreparing(event: EditorPreparingEvent): void {
    if (event.parentType !== 'dataRow') return;

    if (event.dataField === 'cableTypeId') {
      const cableId = event.row?.data?.id as string;
      if (!cableId) return;

      // Ensure options are being fetched
      const stateHash = computeRowStateHash(event.row?.data ?? {});
      const currentState = this.buildViewCableFromRow(event.row?.data ?? {});
      // Fire outside DevExtreme cycle
      setTimeout(() => {
        this.bulkEditFacade.getRowCableOptionsWithCurrentState(this.projectId, cableId, stateHash, currentState);
      });

      // Build a stub item for the current value so the editor can resolve it
      // immediately — prevents the "Select..." flash while options are loading
      const currentCableTypeId = event.row?.data?.cableTypeId as number | null;
      const currentDisplayText = this.resolveDisplayText(event.row?.data);

      // Always open the editor — the CustomStore will wait for data
      // (The CustomStore will resolve immediately if cached, or wait for the API response)
      event.editorOptions = {
        ...event.editorOptions,
        dataSource: this.createCableTypeCustomStore(cableId, currentCableTypeId, currentDisplayText),
        valueExpr: 'value',
        displayExpr: 'description',
        searchEnabled: true,
      };
    }
  }

  onRowUpdated(event: any): void {
    console.log('Column edited:', event);
  }

  onRowUpdating(event: any): void {
    console.log("Row updating:", event);
  }

  //
  // Private helpers
  //

  /**
   * Resolves the display text for the current cable type from the row data.
   * Checks the lookup map first, then falls back to the row's display names.
   */
  private resolveDisplayText(rowData: any): string {
    if (!rowData) return '';
    const lookupMap = this.cableTypeLookupMap();
    if (rowData.cableTypeId != null && lookupMap.has(rowData.cableTypeId)) {
      return lookupMap.get(rowData.cableTypeId)!;
    }
    const desc = rowData.cableTypeDescription || '';
    const mat = rowData.cableTypeMaterial || '';
    return mat ? `${desc} - ${mat}` : desc;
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
    // TODO: we may need to add logic for rowData if we add other columns
    const viewCable: ViewCable = {
      id: cableId,
      name: rowData['name'] ?? originalCable?.name,
      description: rowData['description'] ?? originalCable?.description,
      cableType: rowData['cableTypeId'] != null
        ? { id: rowData['cableTypeId'] }
        : originalCable?.cableType,
      installationMethod: originalCable?.installationMethod,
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
      thermalInsulation: originalCable?.thermalInsulation,
      cableNeutralSetting: originalCable?.cableNeutralSetting,
      parallelCablesSettings: originalCable?.parallelCablesSettings,
      groupedCablesSettings: originalCable?.groupedCablesSettings,
      cpc: originalCable?.cpc,
    };

    return viewCable;
  }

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
          return Promise.resolve(this.mapOptions(cached.options.cableType.id.availableOptions));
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
            map((rowOpt) => this.mapOptions(rowOpt!.options!.cableType.id.availableOptions))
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
              description: `${found.description} - ${found.material}`,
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

  private mapOptions(availableOptions: any[]): { value: number; description: string }[] {
    return availableOptions
      .filter((opt: any) => opt.available)
      .map((opt: any) => ({
        value: opt.value,
        description: `${opt.description} - ${opt.material}`,
      }));
  }


}
