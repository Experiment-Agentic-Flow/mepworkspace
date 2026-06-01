import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { BulkEditColumnOptions, BulkEditExtraInfoProviderService, BulkEditFacade, BulkEditFilterProviderService, BulkEditGridOptions, DisplayableViewLoad } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { MaxDisconnectionTimeMode } from '@hcworkspace/electricaldomain/common/data-access';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import CustomStore from 'devextreme/data/custom_store';
import { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { firstValueFrom } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'ed-bulkedit-load',
  imports: [CommonModule, BulkEditGridComponent, TranslocoDirective],
  templateUrl: './bulkedit-load.component.html',
  styleUrls: ['./bulkedit-load.component.scss'],
})
export class BulkEditLoadComponent implements OnInit {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly translocoService = inject(TranslocoService);
  private readonly filterProvider = inject(BulkEditFilterProviderService);
  private readonly extraInfoProvider = inject(BulkEditExtraInfoProviderService);

  /** Observable of loadRowOptions — used by the CustomStore's async load(). */
  private readonly loadRowOptions$ = toObservable(this.bulkEditFacade.loadRowOptionsSignal);

  bulkLoadsSignal = this.bulkEditFacade.bulkLoadsSignal;
  bulkLoadsLoadedSignal = this.bulkEditFacade.bulkLoadsLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  private extraColumnsSignal = this.bulkEditFacade.extraColumnsSignal;
  private extraColumnsValuesSignal = this.bulkEditFacade.extraColumnsValuesSignal;

  private readonly bulkEditFilterSignal = signal<string[] | undefined>(undefined);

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
  private extraGridColumns = computed<BulkEditColumnOptions[]>(() => {
    const extraCols = this.extraColumnsSignal();
    if (!extraCols?.length) return [];
    return extraCols.map(col => ({
      dataField: col.dataField ?? col.colId ?? '',
      caption: col.caption ?? col.dataField ?? '',
      cssClass: `column-header${col.allowEditing ? '' : ' readonly-column-header'}`,
      allowEditing: col.allowEditing ?? false,
      allowFiltering: col.allowFiltering ?? true,
      allowSorting: col.allowSorting ?? true,
      width: col.width ?? 120,
      minWidth: 80,
      visibleIndex: col.visibleIndex ?? Number.MAX_SAFE_INTEGER,
    }));
  });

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
    columns: [
      {
        dataField: 'name',
        caption: this.columnStrings.name,
        dataType: 'string',
        allowEditing: false,
        width: 120,
        minWidth: 100,
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'description',
        caption: this.columnStrings.description,
        dataType: 'string',
        allowEditing: false,
        width: 130,
        minWidth: 120,
      },
      // ── Load Type
      {
        dataField: 'loadTypeId',
        caption: this.columnStrings.loadType,
        allowEditing: false,
        width: 200,
        minWidth: 150,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => rowData.loadTypeDisplayName || '',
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
        calculateDisplayValue: (rowData: any) => rowData.earthFaultDisplay || '',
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
    const totalWidth = allColumns.reduce((sum, col) => sum + ((col.width as number) ?? 100), 0) + 70;
    return {
      ...this.baseGridOptions,
      columns: allColumns,
      width: totalWidth,
    };
  });

  constructor() {
    this.filterProvider.requestFilter('load');

    this.filterProvider.filter$.pipe(takeUntilDestroyed()).subscribe((filter) => {
      this.bulkEditFilterSignal.set(filter?.include as string[] | undefined);

      if (this.projectId && this.filterProvider.shouldWaitForFilter && filter !== undefined) {
        this.loadBulkLoads();
      }
    });

  }

  ngOnInit(): void {
    
    const projectId = this.projectId;
    if (projectId && !this.filterProvider.shouldWaitForFilter) {
      this.loadBulkLoads();
    }
  }

  private loadBulkLoads(): void {
    this.bulkEditFacade.getBulkLoads(this.projectId, this.bulkEditFilterSignal());
  }

  private onEditorPreparing(event: EditorPreparingEvent): void {
    if (event.dataField !== 'earthFaultValue') return;

    const loadId = event.row?.data?.id as string | undefined;
    if (!loadId) return;

    const currentCompositeValue = event.row?.data?.earthFaultValue as string | null;
    const currentDisplayText = event.row?.data?.earthFaultDisplay as string ?? '';

    //todo: add all the other column editing options

    event.editorOptions = {
      ...event.editorOptions,
      dataSource: this.createEarthFaultCustomStore(loadId, currentCompositeValue, currentDisplayText),
      searchEnabled: false,
    };
  }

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
   * Builds a minimal ViewLoad from a grid row for the options API call.
   */
  private buildViewLoad(rowData: any): any {
    //todo: add proper implementation for all the columns
    return {
      id: rowData?.id,
      disconnection: rowData?.disconnectionTime != null
        ? { maxDisconnectionTimeMode: rowData.disconnectionTimeMode, disconnectionTime: rowData.disconnectionTime }
        : null,
    };
  }

  /**
   * Fires on every row click (non-editable cells).
   * Editable cells are covered by onEditingStart instead.
   */
  private onRowClick(event: any): void {
    if (event.rowType !== 'data') return;
    const loadId = event.data?.id as string;
    //todo: add  if (this.gridLocked())...
    if (!loadId) return;
    this.ensureRowOptionsLoaded(loadId, event.data);
  }

  /**
   * Fires whenever a cell enters edit mode.
   */
  private onEditingStart(event: any): void {
    const loadId = event.data?.id as string;
    if (!loadId) return;
    //todo: add if (this.gridLocked()) ...
    this.ensureRowOptionsLoaded(loadId, event.data);
  }

  /**
   * Ensures row options are fetched for the given load row.
   * Deferred via setTimeout to avoid DevExtreme change-detection cycle issues.
   */
  private ensureRowOptionsLoaded(loadId: string, rowData: any): void {
    const currentState = this.buildViewLoad(rowData ?? {});
    const stateHash = (rowData?.earthFaultValue as string) ?? 'none';
    setTimeout(() => {
      this.bulkEditFacade.getRowLoadOptionsWithCurrentState(this.projectId, loadId, stateHash, currentState);
    });
  }
}
