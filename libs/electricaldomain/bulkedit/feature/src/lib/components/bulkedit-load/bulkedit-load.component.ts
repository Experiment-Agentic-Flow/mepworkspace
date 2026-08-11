import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  BatchCalculateCurrentRequestItem,
  BulkEditApplyService,
  BulkEditColumnOptions,
  BulkEditFacade,
  BulkEditFilterProviderService,
  BulkEditGridOptions,
  DisplayableViewLoad,
  NumberValidation,
  ViewLoadPatch,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { MaxDisconnectionTimeMode } from '@hcworkspace/electricaldomain/common/data-access';
import { ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { filter, firstValueFrom, pairwise, skipWhile, take } from 'rxjs';
import { mapExtraColumnsToGridOptions } from '../../utils/extraInfo.utils';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { getConnectionTypeColumn, setupConnectionTypeEditorOptions } from '../common/bulkedit-connectiontype-helper';
import {
  decodeEarthFaultValue,
  encodeEarthFaultValue,
  getEarthFaultColumn,
  setupEarthFaultEditorOptions,
} from '../common/bulkedit-earthfault-helper';
import { LOAD_COLUMNS } from './bulkedit-load.constants';
import {
  getMaxCableSizeColumn,
  getMaxCableSizeDisplayText,
  isMaxCableSizeEditable,
  setupMaxCableSizeEditorOptions,
} from './cablesizing/bulkedit-cablesizing-helper';
import { getDiversityFactorColumn, getIsDutyColumn } from './diversity/bulkedit-diversity-helper';
import {
  getDesignCurrentColumn,
  getDesignCurrentValue,
  getPowerFactorColumn,
  getThirdHarmonicColumn,
  getTruePowerColumn,
  getTruePowerDisplayValue,
} from './loading/bulkedit-loading-helper';
import {
  getInstalledInLocationWhichRequiresAfddColumn,
  getIs30mARcdRequiredColumn,
  getIsDomesticLightingColumn,
  getLengthToFirstFittingColumn,
  getLoadTypeColumn,
  getSocketIsForSpecificEquipmentColumn,
  getSocketNotInDwellingColumn,
  getSocketUsedByInstructedOrSkilledPersonColumn,
  getSocketUsedUnderSupervisionColumn,
  setupLoadTypeEditorOptions,
} from './loadtype/bulkedit-loadtype-helper';
import { showToast } from '../common/helper';

@Component({
  selector: 'ed-bulkedit-load',
  imports: [CommonModule, BulkEditGridComponent, TranslocoDirective],
  templateUrl: './bulkedit-load.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  private readonly batchUpdating$ = toObservable(this.bulkEditFacade.batchUpdatingLoadsSignal);
  private readonly batchApplying$ = toObservable(this.bulkEditFacade.batchApplyingLoadsSignal);

  bulkLoadsSignal = this.bulkEditFacade.bulkLoadsSignal;
  bulkLoadsLoadedSignal = this.bulkEditFacade.bulkLoadsLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  private extraColumnsSignal = this.bulkEditFacade.extraColumnsSignal;
  private extraColumnsValuesSignal = this.bulkEditFacade.extraColumnsValuesSignal;
  private readonly interactiveDesignCurrentRowId = signal<string | null>(null);
  private readonly hasGridValidationErrors = signal(false);
  private readonly hasCalculatedValidationErrors = signal(false);

  private readonly bulkEditFilterSignal = signal<string[] | undefined>(undefined);

  // Track selected row keys for multi-edit propagation
  selectedRowKeys = signal<string[]>([]);
  bulkEditGrid = viewChild(BulkEditGridComponent);

  /**
   * True when any background operation (batch update or batch apply)
   * is in progress. Used to lock the grid and prevent edits.
   */
  readonly gridLocked = computed(
    () => this.bulkEditFacade.batchUpdatingLoadsSignal() || this.bulkEditFacade.batchApplyingLoadsSignal()
  );

  readonly gridLoadingMessage = computed(() => {
    if (this.bulkEditFacade.batchUpdatingLoadsSignal())
      return this.translocoService.translate('bulkedit.window.updatingState');
    if (this.bulkEditFacade.batchApplyingLoadsSignal())
      return this.translocoService.translate('bulkedit.window.applyingState');
    return false as const;
  });

  //Columns that support multi-edit propagation to other selected rows.
  private readonly multiEditColumns = [
    LOAD_COLUMNS.name,
    LOAD_COLUMNS.description,
    LOAD_COLUMNS.loadTypeId,
    LOAD_COLUMNS.earthFaultValue,
    LOAD_COLUMNS.isDuty,
    LOAD_COLUMNS.diversityFactor,
    LOAD_COLUMNS.connectionType,
    LOAD_COLUMNS.designCurrent,
    LOAD_COLUMNS.truePower,
    LOAD_COLUMNS.powerFactor,
    LOAD_COLUMNS.thirdHarmonic,
    LOAD_COLUMNS.lengthToFirstFitting,
    LOAD_COLUMNS.maxCableSize,
    LOAD_COLUMNS.isDomesticLighting,
    LOAD_COLUMNS.socketIsForSpecificEquipment,
    LOAD_COLUMNS.socketUsedUnderSupervision,
    LOAD_COLUMNS.applyGlobalLimit,
  ] as const;

  private readonly columnStrings = {
    name: this.translocoService.translate('bulkedit.load.columns.name'),
    description: this.translocoService.translate('bulkedit.load.columns.description'),
    loadType: this.translocoService.translate('bulkedit.load.columns.loadType'),
    isDomesticLighting: this.translocoService.translate('bulkedit.load.columns.isDomesticLighting'),
    socketUsedByInstructedOrSkilledPerson: this.translocoService.translate(
      'bulkedit.load.columns.socketUsedByInstructedOrSkilledPerson'
    ),
    socketNotInDwelling: this.translocoService.translate('bulkedit.load.columns.socketNotInDwelling'),
    socketUsedUnderSupervision: this.translocoService.translate('bulkedit.load.columns.socketUsedUnderSupervision'),
    socketIsForSpecificEquipment: this.translocoService.translate('bulkedit.load.columns.socketIsForSpecificEquipment'),
    installedInLocationWhichRequiresAfdd: this.translocoService.translate(
      'bulkedit.load.columns.installedInLocationWhichRequiresAfdd'
    ),
    lengthToFirstFitting: this.translocoService.translate('bulkedit.load.columns.lengthToFirstFitting'),
    designCurrent: this.translocoService.translate('bulkedit.load.columns.designCurrent'),
    powerFactor: this.translocoService.translate('bulkedit.load.columns.powerFactor'),
    thirdHarmonic: this.translocoService.translate('bulkedit.load.columns.thirdHarmonic'),
    truePower: this.translocoService.translate('bulkedit.load.columns.truePower'),
    earthFaultValue: this.translocoService.translate('bulkedit.load.columns.earthFaultValue'),
    isDuty: this.translocoService.translate('bulkedit.load.columns.isDuty'),
    diversityFactor: this.translocoService.translate('bulkedit.load.columns.diversityFactor'),
    connectionType: this.translocoService.translate('bulkedit.load.columns.connectionType'),
    maxCableSize: this.translocoService.translate('bulkedit.load.columns.maxCableSize'),
    applyGlobalLimit: this.translocoService.translate('bulkedit.load.columns.applyGlobalLimit'),
    voltageDropLimitPercentage: this.translocoService.translate('bulkedit.load.columns.voltageDropLimitPercentage'),
    is30mARcdRequired: this.translocoService.translate('bulkedit.load.columns.is30mARcdRequired'),
    duty: this.translocoService.translate('bulkedit.load.dutyOrStandby.duty'),
    standby: this.translocoService.translate('bulkedit.load.dutyOrStandby.standby'),
    yes: this.translocoService.translate('bulkedit.common.yes'),
    no: this.translocoService.translate('bulkedit.common.no'),
    auto: this.translocoService.translate('bulkedit.common.auto'),
    notApplicable: this.translocoService.translate('bulkedit.common.notApplicable'),
  } as const;

  private readonly tooltips = {
    socketUsedByInstructedOrSkilledPersonTooltip: this.translocoService.translate(
      'bulkedit.load.tooltips.socketUsedByInstructedOrSkilledPerson'
    ),
    socketIsForSpecificEquipmentTooltip: this.translocoService.translate(
      'bulkedit.load.tooltips.socketIsForSpecificEquipment'
    ),
    socketUsedUnderSupervisionTooltip: this.translocoService.translate(
      'bulkedit.load.tooltips.socketUsedUnderSupervision'
    ),
    socketNotInDwellingTooltip: this.translocoService.translate('bulkedit.load.tooltips.socketNotInDwelling'),
    designCurrentTooltip: this.translocoService.translate('bulkedit.load.tooltips.designCurrent'),
    installedInLocationWhichRequiresAfddTooltip: this.translocoService.translate(
      'bulkedit.load.tooltips.installedInLocationWhichRequiresAfdd'
    ),
  } as const;

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  readonly gridDataSource = computed(() =>
    this.bulkLoadsSignal().map((load) => {
      const displayable = load as DisplayableViewLoad;
      const maxCableSizeEditable = isMaxCableSizeEditable(displayable.displayableMaxCableSize);
      return {
        id: load.id ?? '',
        name: load.name ?? '',
        description: load.description ?? '',

        loadTypeId: load.loadType?.id ?? null,
        loadTypeDisplayName: displayable.displayableLoadType?.descriptionDisplayName ?? '',

        isDomesticLightingAvailable: displayable.displayableLoadType?.domesticLighting?.available ?? false,
        isDomesticLighting:
          (displayable.displayableLoadType?.domesticLighting?.available ?? false)
            ? (displayable.displayableLoadType?.domesticLighting?.domesticLightingValue ?? null)
            : null,
        lengthToFirstFitting:
          (displayable.displayableLoadType?.lengthToFirstFittingAvailable ?? false)
            ? (load.loadType?.lengthToFirstFitting ?? null)
            : null,
        lengthToFirstFittingAvailable: displayable.displayableLoadType?.lengthToFirstFittingAvailable ?? false,
        lengthToFirstFittingValidation: displayable.displayableLoadType?.lengthToFirstFittingValidation ?? null,
        socketIsForSpecificEquipmentAvailable:
          displayable.displayableLoadType?.socketIsForSpecificEquipment?.available ?? false,
        socketIsForSpecificEquipment:
          (displayable.displayableLoadType?.socketIsForSpecificEquipment?.available ?? false)
            ? (displayable.displayableLoadType?.socketIsForSpecificEquipment?.socketIsForSpecificEquipmentValue ?? null)
            : null,
        socketUsedByInstructedOrSkilledPerson:
          (displayable.displayableLoadType?.socketUsedByInstructedOrSkilledPersonAvailable ?? false)
            ? (load.loadType?.socketUsedByInstructedOrSkilledPerson ?? null)
            : null,
        socketUsedUnderSupervisionAvailable:
          displayable.displayableLoadType?.socketUsedUnderSupervision?.available ?? false,
        socketUsedUnderSupervision:
          (displayable.displayableLoadType?.socketUsedUnderSupervision?.available ?? false)
            ? (displayable.displayableLoadType?.socketUsedUnderSupervision?.socketUsedUnderSupervisionValue ?? null)
            : null,
        socketNotInDwelling:
          (displayable.displayableLoadType?.socketNotInDwellingAvailable ?? false)
            ? (load.loadType?.socketNotInDwelling ?? null)
            : null,

        connectionType: load.connectionType ?? null,
        connectionTypeDisplay: displayable.connectionTypeDisplayName ?? '',

        designCurrent: getDesignCurrentValue(load.loading?.current, displayable.displayableLoading),
        designCurrentIsCalculated: displayable.displayableLoading?.currentIsCalculated ?? true,
        designCurrentValidationInteractive: this.interactiveDesignCurrentRowId() === (load.id ?? ''),
        designCurrentValidation: displayable.displayableLoading?.currentValidation ?? null,
        truePower: getTruePowerDisplayValue(displayable.displayableTruePower, this.columnStrings.notApplicable),
        truePowerAvailable: displayable.displayableTruePower?.available ?? false,
        truePowerValidation: displayable.displayableTruePower?.truePowerValidation ?? null,
        powerFactor: load.loading?.powerFactor ?? null,
        powerFactorValidation: displayable.displayableLoading?.powerFactorValidation ?? null,
        thirdHarmonic: load.loading?.thirdHarmonic ?? null,
        thirdHarmonicValidation: displayable.displayableLoading?.thirdHarmonicValidation ?? null,

        disconnectionTimeMode: load.disconnection?.maxDisconnectionTimeMode ?? null,
        disconnectionTime: load.disconnection?.disconnectionTime ?? null,
        earthFaultValue: encodeEarthFaultValue(load.disconnection),
        earthFaultDisplay:
          load.disconnection?.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto
            ? (displayable.earthFaultDisconnectionTimeDisplayName?.maxDisconnectionTimeModeDisplayName ?? '')
            : (displayable.earthFaultDisconnectionTimeDisplayName?.disconnectionTimeDisplayNameValue ?? ''),

        diversityFactor: load.diversity?.isDuty
          ? (load.diversity?.diversityFactor ?? null)
          : (displayable.displayableDiversityFactor?.calculatedDiversityFactor ?? null),
        diversityFactorValidation: displayable.displayableDiversityFactor?.diversityFactorValidation ?? null,
        isDuty: load.diversity?.isDuty ?? null,

        maxCableSize: maxCableSizeEditable ? (load.cableSizing?.maxCableSize ?? null) : undefined,
        maxCableSizeDisplay: getMaxCableSizeDisplayText(displayable.displayableMaxCableSize),
        maxCableSizeAvailable: maxCableSizeEditable,

        applyGlobalLimit: load.voltageDrop?.useGlobalLimit ?? null,
        voltageDropLimitPercentage: displayable.displayableVoltageDropPercentage ?? null,

        installedInLocationWhichRequiresAfdd:
          (displayable.displayableLoadType?.installedInLocationWhichRequiresAfddAvailable ?? false)
            ? (load.loadType?.installedInLocationWhichRequiresAfdd ?? null)
            : null,

        is30mARcdRequired:
          (displayable.displayableLoadType?.is30mARcdRequired?.available ?? false)
            ? (displayable.displayableLoadType?.is30mARcdRequired?.is30mARcdRequiredValue ?? null)
            : null,

        // Spread extra column values for this load row (keyed by column name)
        ...(this.extraColumnsValuesSignal()?.[load.id ?? ''] ?? {}),
      };
    })
  );

  /**
   * Converts extra columns from the store into grid column definitions.
   */
  private extraGridColumns = computed<BulkEditColumnOptions[]>(() =>
    mapExtraColumnsToGridOptions(this.extraColumnsSignal())
  );

  private readonly baseGridOptions: BulkEditGridOptions = {
    keyExpr: LOAD_COLUMNS.id,
    columnFixing: {
      enabled: true,
    },
    paging: {
      enabled: true,
    },
    editing: {
      mode: 'cell',
      allowUpdating: true,
    },
    selection: {
      mode: 'multiple',
      showCheckBoxesMode: 'always',
    },
    scrolling: {
      showScrollbar: 'never',
    },
    onEditorPreparing: (event: EditorPreparingEvent) => this.onEditorPreparing(event),
    onRowClick: (event: any) => this.onRowClick(event),
    onCellClick: (event: any) => this.onCellClick(event),
    onEditingStart: (event: any) => this.onEditingStart(event),
    onRowUpdating: (event: any) => this.onRowUpdating(event),
    onSelectionChanged: (event: any) => this.onSelectionChanged(event),
    onCellPrepared: (event: any) => this.onCellPrepared(event),
    columns: [
      {
        dataField: LOAD_COLUMNS.name,
        caption: this.columnStrings.name,
        cssClass: 'column-header readonly-column-header',
        dataType: 'string',
        allowEditing: false,
        width: 120,
        minWidth: 100,
        sortOrder: 'asc',
        sortIndex: 0,
        fixed: true,
        fixedPosition: 'left',
      },
      {
        dataField: LOAD_COLUMNS.description,
        caption: this.columnStrings.description,
        cssClass: 'column-header',
        dataType: 'string',
        allowEditing: true,
        width: 130,
        minWidth: 120,
        fixed: true,
        fixedPosition: 'left',
      },
      // ── Load Type
      getLoadTypeColumn(this.columnStrings.loadType),
      getIsDomesticLightingColumn(this.columnStrings.isDomesticLighting, this.columnStrings.yes, this.columnStrings.no),
      getSocketUsedByInstructedOrSkilledPersonColumn(
        this.columnStrings.socketUsedByInstructedOrSkilledPerson,
        this.tooltips.socketUsedByInstructedOrSkilledPersonTooltip,
        this.columnStrings.yes,
        this.columnStrings.no
      ),
      getSocketNotInDwellingColumn(
        this.columnStrings.socketNotInDwelling,
        this.tooltips.socketNotInDwellingTooltip,
        this.columnStrings.yes,
        this.columnStrings.no
      ),
      getSocketUsedUnderSupervisionColumn(
        this.columnStrings.socketUsedUnderSupervision,
        this.tooltips.socketUsedUnderSupervisionTooltip,
        this.columnStrings.yes,
        this.columnStrings.no
      ),
      getSocketIsForSpecificEquipmentColumn(
        this.columnStrings.socketIsForSpecificEquipment,
        this.tooltips.socketIsForSpecificEquipmentTooltip,
        this.columnStrings.yes,
        this.columnStrings.no
      ),
      getInstalledInLocationWhichRequiresAfddColumn(
        this.columnStrings.installedInLocationWhichRequiresAfdd,
        this.tooltips.installedInLocationWhichRequiresAfddTooltip,
        this.columnStrings.yes,
        this.columnStrings.no
      ),
      getLengthToFirstFittingColumn(this.columnStrings.lengthToFirstFitting, this.translocoService),
      getIs30mARcdRequiredColumn(this.columnStrings.is30mARcdRequired, this.columnStrings.yes, this.columnStrings.no),

      // ── Loading
      getDesignCurrentColumn(
        this.columnStrings.designCurrent,
        this.tooltips.designCurrentTooltip,
        this.translocoService,
        (rowId) => this.interactiveDesignCurrentRowId() === (rowId != null ? String(rowId) : null)
      ),
      getTruePowerColumn(this.columnStrings.truePower, this.translocoService),
      getPowerFactorColumn(this.columnStrings.powerFactor, this.translocoService),
      getThirdHarmonicColumn(this.columnStrings.thirdHarmonic, this.translocoService),
      // ── Earth Fault Disconnection
      getEarthFaultColumn(this.columnStrings.earthFaultValue),
      // ── Diversity
      getIsDutyColumn(this.columnStrings.isDuty, this.columnStrings.duty, this.columnStrings.standby),
      getDiversityFactorColumn(this.columnStrings.diversityFactor, this.translocoService),
      // ── Connection type
      getConnectionTypeColumn(this.columnStrings.connectionType),
      // ── Voltage Drop
      getMaxCableSizeColumn(this.columnStrings.maxCableSize),
      {
        dataField: LOAD_COLUMNS.applyGlobalLimit,
        caption: this.columnStrings.applyGlobalLimit,
        cssClass: 'narrow-column-header',
        allowEditing: true,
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
        dataField: LOAD_COLUMNS.voltageDropLimitPercentage,
        caption: this.columnStrings.voltageDropLimitPercentage,
        cssClass: 'column-header readonly-column-header',
        dataType: 'number',
        allowEditing: false,
        width: 150,
        minWidth: 130,
      },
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

      if (
        this.projectId &&
        this.filterProvider.shouldWaitForFilter &&
        filter !== undefined &&
        !this.isWaitingForFilterSignal()
      ) {
        this.loadBulkLoads();
      }
    });
    /*
      Observe the batchApplyingSignal transition from true → false to know when the batch apply has completed 
      and repaint the grid to reflect any changes from the batch apply.
     */
    this.batchApplying$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => prev === true && curr === false),
        takeUntilDestroyed()
      )
      .subscribe(() => this.bulkEditGrid()?.repaint());

    /*
      Observe the batchUpdatingSignal transition from true → false (e.g. after batchCalculateCurrent completes).
      repaintChangesOnly can drop selection-column checkboxes during partial row repaints triggered by
      store-driven data changes, so a full repaint restores them.
     */
    this.batchUpdating$
      .pipe(
        pairwise(),
        filter(([prev, curr]) => prev === true && curr === false),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.syncCalculatedValidationErrors();
        this.bulkEditGrid()?.repaint();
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
   * Keeps calculated design-current validation interactive only while that cell is explicitly targeted.
   * This matches the standalone flow where users can recover by editing True Power or Power Factor.
   */
  private onCellClick(event: any): void {
    if (event.rowType !== 'data' || !event.data?.id) {
      this.interactiveDesignCurrentRowId.set(null);
      return;
    }

    const shouldValidateDesignCurrentInteractively = event.column?.dataField === LOAD_COLUMNS.designCurrent;

    this.interactiveDesignCurrentRowId.set(shouldValidateDesignCurrentInteractively ? String(event.data.id) : null);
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

    if (event.dataField === LOAD_COLUMNS.lengthToFirstFitting && !event.row?.data?.lengthToFirstFittingAvailable) {
      event.cancel = true;
      return;
    }

    setupLoadTypeEditorOptions(
      event,
      loadId,
      () => this.bulkEditFacade.loadRowOptionsSignal(),
      this.loadRowOptions$,
      (rowOpt) => rowOpt?.options?.loadType?.id?.availableOptions
    );

    setupEarthFaultEditorOptions(
      event,
      loadId,
      this.columnStrings.auto,
      () => this.bulkEditFacade.loadRowOptionsSignal(),
      this.loadRowOptions$,
      (rowOpt) => rowOpt?.options?.disconnection,
      false
    );

    setupConnectionTypeEditorOptions(
      event,
      loadId,
      () => this.bulkEditFacade.loadRowOptionsSignal(),
      this.loadRowOptions$,
      (rowOpt) => rowOpt?.options?.connectionType?.availableOptions
    );

    setupMaxCableSizeEditorOptions(
      event,
      loadId,
      () => this.bulkEditFacade.loadRowOptionsSignal(),
      this.loadRowOptions$,
      (rowOpt) => rowOpt?.options?.cableSizing?.maxCableSize?.availableOptions
    );
  }

  /**
   * Fired for every prepared cell. Applies conditional CSS classes based on row data.
   */
  private onCellPrepared(event: any): void {
    if (event.rowType !== 'data' || !event.data) return;

    if (
      event.column?.dataField === LOAD_COLUMNS.designCurrent &&
      this.hasCalculatedDesignCurrentValidationError(event.data)
    ) {
      event.cellElement.classList.add('bulkedit-invalid-cell');
    }

    // Apply readonly styling to cells
    if (
      (event.column?.dataField === LOAD_COLUMNS.diversityFactor && !event.data.isDuty) ||
      (event.column?.dataField === LOAD_COLUMNS.maxCableSize && !event.data.maxCableSizeAvailable) ||
      (event.column?.dataField === LOAD_COLUMNS.isDomesticLighting && !event.data.isDomesticLightingAvailable) ||
      (event.column?.dataField === LOAD_COLUMNS.socketIsForSpecificEquipment &&
        !event.data.socketIsForSpecificEquipmentAvailable) ||
      (event.column?.dataField === LOAD_COLUMNS.socketUsedUnderSupervision &&
        !event.data.socketUsedUnderSupervisionAvailable) ||
      (event.column?.dataField === LOAD_COLUMNS.truePower && !event.data.truePowerAvailable)
    ) {
      event.cellElement.classList.add('readonly-column-header');
      // Disable pointer events to prevent editor activation on click
      // So "onEditorPreparing" is not triggered for these cells and they remain non-editable
      event.cellElement.style.pointerEvents = 'none';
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
    if (LOAD_COLUMNS.name in newData) {
      // No need to patch the name using the batchUpdateLoads endpoint
      // (calling "bulkEditFacade.updateBulkLoadRow" is sufficient)
      localChanges[LOAD_COLUMNS.name] = newData.name;
    }

    // Description
    if (LOAD_COLUMNS.description in newData) {
      // No need to patch the description using the batchUpdateLoads endpoint
      // (calling "bulkEditFacade.updateBulkLoadRow" is sufficient)
      localChanges[LOAD_COLUMNS.description] = newData.description;
    }

    // Step 1. Optimistic local update so the grid reflects the change immediately
    if (Object.keys(localChanges).length > 0) {
      this.bulkEditFacade.updateBulkLoadRow(loadId, localChanges);
    }

    const patch: ViewLoadPatch = {};

    const fieldsToAvoidForBatchUpdate = [LOAD_COLUMNS.name, LOAD_COLUMNS.description, LOAD_COLUMNS.truePower];
    const changedFieldToAvoidForBatchUpdate = fieldsToAvoidForBatchUpdate.some((f) => f in newData);

    let preEditViewLoad: ViewLoad | null = null;
    if (!changedFieldToAvoidForBatchUpdate) {
      // Capture the ORIGINAL load BEFORE any update
      // This is the pre-edit ViewLoad that the backend expects in the request body.
      const originalLoad = this.bulkLoadsSignal().find((l) => l.id === loadId);
      preEditViewLoad = this.stripDisplayProperties(originalLoad);
    }

    // Load Type
    if (LOAD_COLUMNS.loadTypeId in newData) {
      patch.loadType = { ...patch.loadType, id: newData.loadTypeId };
    }

    // Is Domestic Lighting
    if (LOAD_COLUMNS.isDomesticLighting in newData) {
      patch.loadType = { ...patch.loadType, isDomesticLighting: newData.isDomesticLighting };
    }

    // Socket Is For Specific Equipment
    if (LOAD_COLUMNS.socketIsForSpecificEquipment in newData) {
      patch.loadType = { ...patch.loadType, socketIsForSpecificEquipment: newData.socketIsForSpecificEquipment };
    }

    // Socket Used Under Supervision
    if (LOAD_COLUMNS.socketUsedUnderSupervision in newData) {
      patch.loadType = { ...patch.loadType, socketUsedUnderSupervision: newData.socketUsedUnderSupervision };
    }

    // Length to First Fitting
    if (LOAD_COLUMNS.lengthToFirstFitting in newData) {
      patch.loadType = { ...patch.loadType, lengthToFirstFitting: newData.lengthToFirstFitting };
    }

    // Earth Fault Disconnection Time
    if (LOAD_COLUMNS.earthFaultValue in newData) {
      const compositeValue = newData.earthFaultValue as string;
      const decoded = decodeEarthFaultValue(compositeValue);

      patch.disconnection = {
        maxDisconnectionTimeMode: decoded.maxDisconnectionTimeMode,
        disconnectionTime: decoded.disconnectionTime,
      };
    }

    // Connection Type
    if (LOAD_COLUMNS.connectionType in newData) {
      patch.connectionType = newData.connectionType;
    }

    // Design Current
    if (LOAD_COLUMNS.designCurrent in newData) {
      patch.loading = { ...patch.loading, current: newData.designCurrent };
      // Optimistically update the value and clear the flag in one dispatch
      this.bulkEditFacade.updateBulkLoadRow(loadId, {
        designCurrent: newData.designCurrent,
        currentIsCalculated: false,
      } as any);
    }

    // Power Factor
    if (LOAD_COLUMNS.powerFactor in newData) {
      patch.loading = { ...patch.loading, powerFactor: newData.powerFactor };
    }

    // Third Harmonic
    if (LOAD_COLUMNS.thirdHarmonic in newData) {
      patch.loading = { ...patch.loading, thirdHarmonic: newData.thirdHarmonic };
    }

    // Diversity
    if (LOAD_COLUMNS.isDuty in newData) {
      patch.diversity = { ...patch.diversity, isDuty: newData.isDuty };
    }

    // Max Cable Size
    if (LOAD_COLUMNS.maxCableSize in newData) {
      patch.cableSizing = { maxCableSize: newData.maxCableSize };
    }

    // Apply Global Limit
    if (LOAD_COLUMNS.applyGlobalLimit in newData) {
      patch.voltageDrop = { ...patch.voltageDrop, useGlobalLimit: newData.applyGlobalLimit };
    }

    // When the value changes, automatically set isDuty to true (Duty mode)
    // to ensure the new diversity value is applied (not overridden by calculated standby value)
    if (LOAD_COLUMNS.diversityFactor in newData) {
      patch.diversity = {
        ...patch.diversity,
        isDuty: true, // Auto-set to Duty when changing diversity factor
        diversityFactor: newData.diversityFactor,
      };
    }

    // Step 2. Determine which multi-edit column was changed
    const changedMultiEditColumn = this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn && selectedKeys.includes(loadId) && selectedKeys.length > 1;

    // Step 3. Collect all the necessary data for an update
    const allPreEditViewLoads: ViewLoad[] = preEditViewLoad ? [preEditViewLoad] : [];

    const batchCalculateCurrentRequestItems: BatchCalculateCurrentRequestItem[] = [];
    if (LOAD_COLUMNS.truePower in newData) {
      const originalLoad = this.bulkLoadsSignal().find((l) => l.id === loadId);
      if (originalLoad) {
        batchCalculateCurrentRequestItems.push(
          this.buildBatchCalculateCurrentItem(loadId, newData.truePower, originalLoad)
        );
      }
    }

    if (isMultiEdit) {
      const otherSelectedKeys = selectedKeys.filter((key) => key !== loadId);
      // Step 4. Propagate optimistic local changes to other selected rows
      for (const otherKey of otherSelectedKeys) {
        if (!changedFieldToAvoidForBatchUpdate) {
          const otherLoad = this.bulkLoadsSignal().find((l) => l.id === otherKey);
          if (!otherLoad) continue;

          // Skip rows where Length To First Fitting, Max Cable Size, Domestic Lighting, or the two new socket fields are not available
          if (
            (LOAD_COLUMNS.lengthToFirstFitting in newData &&
              !otherLoad.displayableLoadType?.lengthToFirstFittingAvailable) ||
            (LOAD_COLUMNS.maxCableSize in newData &&
              !isMaxCableSizeEditable((otherLoad as DisplayableViewLoad).displayableMaxCableSize)) ||
            (LOAD_COLUMNS.isDomesticLighting in newData &&
              !(otherLoad as DisplayableViewLoad).displayableLoadType?.domesticLighting?.available) ||
            (LOAD_COLUMNS.socketIsForSpecificEquipment in newData &&
              !(otherLoad as DisplayableViewLoad).displayableLoadType?.socketIsForSpecificEquipment?.available) ||
            (LOAD_COLUMNS.socketUsedUnderSupervision in newData &&
              !(otherLoad as DisplayableViewLoad).displayableLoadType?.socketUsedUnderSupervision?.available)
          )
            continue;

          // Capture pre-edit state before optimistic update
          const otherPreEdit = this.stripDisplayProperties(otherLoad);
          if (otherPreEdit) {
            allPreEditViewLoads.push(otherPreEdit);
          }
        } else {
          // Build local changes for the other row using the same values
          const otherLocalChanges: Record<string, any> = {};

          // Name
          if (LOAD_COLUMNS.name in newData) {
            otherLocalChanges[LOAD_COLUMNS.name] = newData.name;
          }

          // Description
          if (LOAD_COLUMNS.description in newData) {
            otherLocalChanges[LOAD_COLUMNS.description] = newData.description;
          }

          // Track other load IDs for truePower batch calculate current (multi-edit)
          if (LOAD_COLUMNS.truePower in newData) {
            const otherLoad = this.bulkLoadsSignal().find((l) => l.id === otherKey);
            if (otherLoad?.displayableTruePower?.available) {
              batchCalculateCurrentRequestItems.push(
                this.buildBatchCalculateCurrentItem(otherKey, newData.truePower, otherLoad)
              );
            }
          }

          // Step 4.1. Optimistic local update so the grid reflects the change immediately
          if (Object.keys(otherLocalChanges).length > 0) {
            this.bulkEditFacade.updateBulkLoadRow(otherKey, otherLocalChanges);
          }
        }
      }
    }

    // Handle truePower: call batchCalculateCurrent instead of batchUpdateLoads
    if (LOAD_COLUMNS.truePower in newData) {
      if (batchCalculateCurrentRequestItems.length > 0) {
        this.bulkEditFacade.batchCalculateCurrent({ items: batchCalculateCurrentRequestItems });
      }
      return;
    }

    // Only proceed if there's actually a patch to send
    if (Object.keys(patch).length === 0) return;

    // 5. Call the batch update endpoint with ALL affected loads
    if (!changedFieldToAvoidForBatchUpdate && allPreEditViewLoads.length > 0) {
      this.bulkEditFacade.batchUpdateLoads(this.projectId, allPreEditViewLoads, patch);
    }
  }

  /**
   * Builds a single BatchCalculateCurrentRequestItem from a load's current state.
   */
  private buildBatchCalculateCurrentItem(
    loadId: string,
    truePower: number,
    load: ViewLoad
  ): BatchCalculateCurrentRequestItem {
    return {
      loadId,
      truePower,
      powerFactor: load.loading?.powerFactor ?? 0,
      nominalVoltage: (load as DisplayableViewLoad).displayableTruePower?.voltage ?? 0,
      connectionType: load.connectionType ?? 0,
    };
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
    const loadId = rowData[LOAD_COLUMNS.id] as string;

    // Find the original load from the bulk loads list to get the full ViewLoad structure
    const originalLoad = this.bulkLoadsSignal().find((c) => c.id === loadId);

    const viewLoad: ViewLoad = {
      id: loadId,
      name: rowData[LOAD_COLUMNS.name] ?? originalLoad?.name,
      description: rowData[LOAD_COLUMNS.description] ?? originalLoad?.description,
      connectionType:
        rowData[LOAD_COLUMNS.connectionType] != null
          ? rowData[LOAD_COLUMNS.connectionType]
          : originalLoad?.connectionType,
      loadType:
        rowData[LOAD_COLUMNS.loadTypeId] != null ||
        rowData[LOAD_COLUMNS.isDomesticLighting] != null ||
        rowData[LOAD_COLUMNS.lengthToFirstFitting] != null ||
        rowData[LOAD_COLUMNS.installedInLocationWhichRequiresAfdd] != null ||
        rowData[LOAD_COLUMNS.socketIsForSpecificEquipment] != null ||
        rowData[LOAD_COLUMNS.socketUsedByInstructedOrSkilledPerson] != null ||
        rowData[LOAD_COLUMNS.socketUsedUnderSupervision] != null ||
        rowData[LOAD_COLUMNS.socketNotInDwelling] != null
          ? {
              ...originalLoad?.loadType,
              ...(rowData[LOAD_COLUMNS.loadTypeId] != null && { id: rowData[LOAD_COLUMNS.loadTypeId] }),
              ...(rowData[LOAD_COLUMNS.isDomesticLighting] != null && {
                isDomesticLighting: rowData[LOAD_COLUMNS.isDomesticLighting],
              }),
              ...(rowData[LOAD_COLUMNS.lengthToFirstFitting] != null && {
                lengthToFirstFitting: rowData[LOAD_COLUMNS.lengthToFirstFitting],
              }),
              ...(rowData[LOAD_COLUMNS.installedInLocationWhichRequiresAfdd] != null && {
                installedInLocationWhichRequiresAfdd: rowData[LOAD_COLUMNS.installedInLocationWhichRequiresAfdd],
              }),
              ...(rowData[LOAD_COLUMNS.socketIsForSpecificEquipment] != null && {
                socketIsForSpecificEquipment: rowData[LOAD_COLUMNS.socketIsForSpecificEquipment],
              }),
              ...(rowData[LOAD_COLUMNS.socketUsedByInstructedOrSkilledPerson] != null && {
                socketUsedByInstructedOrSkilledPerson: rowData[LOAD_COLUMNS.socketUsedByInstructedOrSkilledPerson],
              }),
              ...(rowData[LOAD_COLUMNS.socketUsedUnderSupervision] != null && {
                socketUsedUnderSupervision: rowData[LOAD_COLUMNS.socketUsedUnderSupervision],
              }),
              ...(rowData[LOAD_COLUMNS.socketNotInDwelling] != null && {
                socketNotInDwelling: rowData[LOAD_COLUMNS.socketNotInDwelling],
              }),
            }
          : originalLoad?.loadType,
      loading:
        rowData[LOAD_COLUMNS.designCurrent] != null ||
        rowData[LOAD_COLUMNS.powerFactor] != null ||
        rowData[LOAD_COLUMNS.thirdHarmonic] != null
          ? {
              ...originalLoad?.loading,
              ...(rowData[LOAD_COLUMNS.designCurrent] != null && { current: rowData[LOAD_COLUMNS.designCurrent] }),
              ...(rowData[LOAD_COLUMNS.powerFactor] != null && { powerFactor: rowData[LOAD_COLUMNS.powerFactor] }),
              ...(rowData[LOAD_COLUMNS.thirdHarmonic] != null && {
                thirdHarmonic: rowData[LOAD_COLUMNS.thirdHarmonic],
              }),
            }
          : originalLoad?.loading,
      disconnection:
        rowData[LOAD_COLUMNS.earthFaultValue] != null
          ? (() => {
              const decoded = decodeEarthFaultValue(rowData[LOAD_COLUMNS.earthFaultValue]);
              return {
                maxDisconnectionTimeMode: decoded.maxDisconnectionTimeMode,
                disconnectionTime: decoded.disconnectionTime ?? originalLoad?.disconnection?.disconnectionTime ?? 0,
              };
            })()
          : originalLoad?.disconnection,
      diversity:
        rowData[LOAD_COLUMNS.diversityFactor] != null || rowData[LOAD_COLUMNS.isDuty] != null
          ? {
              ...originalLoad?.diversity,
              ...(rowData[LOAD_COLUMNS.diversityFactor] != null && {
                diversityFactor: rowData[LOAD_COLUMNS.diversityFactor],
              }),
              ...(rowData[LOAD_COLUMNS.isDuty] != null && { isDuty: rowData[LOAD_COLUMNS.isDuty] }),
            }
          : originalLoad?.diversity,
      cableSizing:
        rowData[LOAD_COLUMNS.maxCableSize] != null
          ? { ...originalLoad?.cableSizing, maxCableSize: rowData[LOAD_COLUMNS.maxCableSize] }
          : originalLoad?.cableSizing,
      voltageDrop:
        rowData[LOAD_COLUMNS.applyGlobalLimit] != null || rowData[LOAD_COLUMNS.voltageDropLimitPercentage] != null
          ? {
              ...originalLoad?.voltageDrop,
              ...(rowData[LOAD_COLUMNS.applyGlobalLimit] != null && {
                useGlobalLimit: rowData[LOAD_COLUMNS.applyGlobalLimit],
              }),
              ...(rowData[LOAD_COLUMNS.voltageDropLimitPercentage] != null && {
                limitPercentage: rowData[LOAD_COLUMNS.voltageDropLimitPercentage],
              }),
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
      displayableDiversityFactor,
      displayableVoltageDropPercentage,
      displayableTruePower,
      displayableLoading,
      displayableMaxCableSize,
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
      loadTypeId: rowData[LOAD_COLUMNS.loadTypeId] ?? null,
      connectionType: rowData[LOAD_COLUMNS.connectionType] ?? null,
      useGlobalVoltageDropLimit: rowData[LOAD_COLUMNS.applyGlobalLimit] ?? null,
      isDomesticLighting: rowData[LOAD_COLUMNS.isDomesticLighting] ?? null,
      socketIsForSpecificEquipment: rowData[LOAD_COLUMNS.socketIsForSpecificEquipment] ?? null,
      socketUsedUnderSupervision: rowData[LOAD_COLUMNS.socketUsedUnderSupervision] ?? null,
    };
    return JSON.stringify(relevantFields);
  }

  private syncCalculatedValidationErrors(): void {
    const hasCalculatedValidationErrors = this.gridDataSource().some((row) =>
      this.hasCalculatedDesignCurrentValidationError(row)
    );

    this.hasCalculatedValidationErrors.set(hasCalculatedValidationErrors);
    this.publishValidationErrors();
  }

  private publishValidationErrors(): void {
    this.bulkEditFacade.setValidationErrors(this.hasGridValidationErrors() || this.hasCalculatedValidationErrors());
  }

  private hasCalculatedDesignCurrentValidationError(rowData: Record<string, any>): boolean {
    const validation = rowData['designCurrentValidation'] as NumberValidation | null | undefined;
    if (!validation) return false;

    const value = rowData['designCurrent'];
    if (value == null || value === '') return false;

    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) return true;

    if (validation.mustBeInteger && !Number.isInteger(numericValue)) {
      return true;
    }

    if (validation.minValue != null) {
      const minValid = validation.minValueInclusive
        ? numericValue >= validation.minValue
        : numericValue > validation.minValue;
      if (!minValid) {
        return true;
      }
    }

    if (validation.maxValue != null) {
      const maxValid = validation.maxValueInclusive
        ? numericValue <= validation.maxValue
        : numericValue < validation.maxValue;
      if (!maxValid) {
        return true;
      }
    }

    return false;
  }

  //
  // CustomStores
  //

  /**
   * Collects all current states of the loads that were modified (as ViewLoad[])
   * and dispatches the batch-apply action to persist changes to the backend.
   */
  private async applyLoadChanges(): Promise<void> {
    const projectId = this.projectId;
    if (!projectId) return;

    const grid = this.bulkEditGrid()?.gridInstance;
    if (grid?.hasEditData()) {
      try {
        await grid.saveEditData();
        // hasEditData() returns true if there are unsaved changes in the grid, which can occur if validation errors prevent the save from completing.
        if (grid.hasEditData()) {
          showToast(this.translocoService.translate('bulkedit.common.validation.applyCanceledDueToValidationError'));
          return;
        }
        if (this.bulkEditFacade.batchUpdatingLoadsSignal()) {
          await firstValueFrom(
            this.batchUpdating$.pipe(
              /* 
                The guard makes skipWhile redundant in the normal flow( happy path: batchUpdating goes true → API call → batchUpdating goes false), 
                but it's a useful safeguard in case of unexpected state changes(
                e.g: the signal somehow emits false before true - a stale emission from toObservable's internal effect scheduler)
                */
              skipWhile((batchUpdateState) => !batchUpdateState),
              filter((batchUpdateState) => !batchUpdateState), // pass only the emission when batchUpdating goes back to false, indicating the batch update has completed
              take(1)
            )
          );
        }
      } catch (err) {
        throw err;
      }
      /* 
        Both batchUpdateLoadsFailure and batchUpdateLoadsSuccess set batchUpdatingLoads to false, so the error signal is checked 
        to determine if the batch update failed. Differentiate success vs failure cases after the batch update completes.
        Guard: if the batch update failed (batchUpdateLoadsFailure set batchUpdatingLoads: false but also sets an error state),
        don't proceed with apply.
      */
      if (this.bulkEditFacade.batchUpdateErrorSignal()) {
        console.error('Apply load changes: batch update error', this.bulkEditFacade.batchUpdateErrorSignal());
        return;
      }
    }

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
    this.hasGridValidationErrors.set(hasErrors);
    this.publishValidationErrors();
  }
}
