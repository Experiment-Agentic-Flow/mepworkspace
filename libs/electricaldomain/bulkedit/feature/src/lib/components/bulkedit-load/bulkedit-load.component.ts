import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { BulkEditFacade, BulkEditGridOptions, DisplayableViewLoad } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { MaxDisconnectionTimeMode } from '@hcworkspace/electricaldomain/common/data-access';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import CustomStore from 'devextreme/data/custom_store';
import { EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { firstValueFrom } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@Component({
  selector: 'ed-bulkedit-load',
  imports: [CommonModule, BulkEditGridComponent],
  templateUrl: './bulkedit-load.component.html',
  styleUrl: './bulkedit-load.component.scss',
})
export class BulkEditLoadComponent implements OnInit {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);

  /** Observable of loadRowOptions — used by the CustomStore's async load(). */
  private readonly loadRowOptions$ = toObservable(this.bulkEditFacade.loadRowOptionsSignal);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  readonly gridDataSource = computed(() =>
    this.bulkEditFacade.bulkLoadsSignal().map((load) => {
      const displayable = load as DisplayableViewLoad;
      return {
        id: load.id ?? '',
        name: load.name ?? '',
        description: load.description ?? '',

        loadTypeId: load.loadType?.id ?? null,
        loadTypeDisplayName: displayable.descriptionDisplayName ?? '',

        isDomesticLighting: load.loadType?.isDomesticLighting ?? null,
        isDomesticLightingAvailable: displayable.displayableLoadType?.isDomesticLightingAvailable ?? false,
        lengthToFirstFitting: load.loadType?.lengthToFirstFitting ?? null,
        lengthToFirstFittingAvailable: displayable.displayableLoadType?.lengthToFirstFittingAvailable ?? false,
        socketIsForSpecificEquipment: load.loadType?.socketIsForSpecificEquipment ?? null,
        socketIsForSpecificEquipmentAvailable: displayable.displayableLoadType?.socketIsForSpecificEquipmentAvailable ?? false,
        socketUsedByInstructedOrSkilledPerson: load.loadType?.socketUsedByInstructedOrSkilledPerson ?? null,
        socketUsedByInstructedOrSkilledPersonAvailable: displayable.displayableLoadType?.socketUsedByInstructedOrSkilledPersonAvailable ?? false,
        socketUsedUnderSupervision: load.loadType?.socketUsedUnderSupervision ?? null,
        socketUsedUnderSupervisionAvailable: displayable.displayableLoadType?.socketUsedUnderSupervisionAvailable ?? false,
        socketNotInDwelling: load.loadType?.socketNotInDwelling ?? null,
        socketNotInDwellingAvailable: displayable.displayableLoadType?.socketNotInDwellingAvailable ?? false,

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

        installedInLocationWhichRequiresAfdd: load.loadType?.installedInLocationWhichRequiresAfdd ?? null,
        installedInLocationWhichRequiresAfddAvailable: displayable.displayableLoadType?.installedInLocationWhichRequiresAfddAvailable ?? false,
      };
    })
  );

  readonly gridOptions: BulkEditGridOptions = {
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
      showScrollbar: 'never', 
    },
    height: '100%',
    onEditorPreparing: (event: EditorPreparingEvent) => this.onEditorPreparing(event),
    onRowClick: (event: any) => this.onRowClick(event),
    onEditingStart: (event: any) => this.onEditingStart(event),
    columns: [
      {
        dataField: 'name',
        caption: 'Name',
        dataType: 'string',
        allowEditing: false,
        width: 120,
        minWidth: 100,
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'description',
        caption: 'Description',
        dataType: 'string',
        allowEditing: false,
        width: 130,
        minWidth: 120,
      },
      // ── Load Type
      {
        dataField: 'loadTypeId',
        caption: 'Load Type',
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
        caption: 'Domestic Lighting',
        allowEditing: false,
        cssClass: 'narrow-column-header',
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.isDomesticLightingAvailable) return '';
          return rowData.isDomesticLighting != null ? (rowData.isDomesticLighting ? 'Yes' : 'No') : '';
        },
      },
      {
        dataField: 'socketUsedByInstructedOrSkilledPerson',
        caption: 'Socket — Instructed/Skilled Person',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.socketUsedByInstructedOrSkilledPersonAvailable) return '';
          return rowData.socketUsedByInstructedOrSkilledPerson != null ? (rowData.socketUsedByInstructedOrSkilledPerson ? 'Yes' : 'No') : '';
        },
      },
      {
        dataField: 'socketNotInDwelling',
        caption: 'Socket Not in Dwelling',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.socketNotInDwellingAvailable) return '';
          return rowData.socketNotInDwelling != null ? (rowData.socketNotInDwelling ? 'Yes' : 'No') : '';
        },
      },
      {
        dataField: 'socketUsedUnderSupervision',
        caption: 'Socket Under Supervision',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.socketUsedUnderSupervisionAvailable) return '';
          return rowData.socketUsedUnderSupervision != null ? (rowData.socketUsedUnderSupervision ? 'Yes' : 'No') : '';
        },
      },
      {
        dataField: 'socketIsForSpecificEquipment',
        caption: 'Socket for Specific Equipment',
        allowEditing: false,
        cssClass: 'narrow-column-header',
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.socketIsForSpecificEquipmentAvailable) return '';
          return rowData.socketIsForSpecificEquipment != null ? (rowData.socketIsForSpecificEquipment ? 'Yes' : 'No') : '';
        },
      },
      {
        dataField: 'installedInLocationWhichRequiresAfdd',
        caption: 'Requires AFDD Location',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.installedInLocationWhichRequiresAfddAvailable) return '';
          return rowData.installedInLocationWhichRequiresAfdd != null ? (rowData.installedInLocationWhichRequiresAfdd ? 'Yes' : 'No') : '';
        },
      },
      {
        dataField: 'lengthToFirstFitting',
        caption: 'Length to First Fitting (m)',
        dataType: 'number',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        calculateDisplayValue: (rowData: any) => {
          if (!rowData?.lengthToFirstFittingAvailable || !rowData?.isDomesticLighting) return '';
          return rowData.lengthToFirstFitting != null ? rowData.lengthToFirstFitting : '';
        },
      },
       // ── Loading
      { dataField: 'designCurrent', caption: 'Design Current (A)', dataType: 'number', allowEditing: false, width: 150, minWidth: 130 },
      { dataField: 'powerFactor',   caption: 'Power Factor',        dataType: 'number', allowEditing: false, width: 110, minWidth: 90  },
      { dataField: 'thirdHarmonic', caption: 'Third Harmonic (%)',   dataType: 'number', allowEditing: false, width: 140, minWidth: 120 },

      // ── Earth Fault Disconnection
      {
        dataField: 'earthFaultValue',
        caption: 'Earth Fault Disconnection Limit',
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
        caption: 'Duty / Standby',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 90,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: 'Duty' },
            { value: false, text: 'Standby' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      { dataField: 'diversityFactor', caption: 'Diversity', dataType: 'number', allowEditing: false, width: 120, minWidth: 100 },
      // ── Connection type
      {
        dataField: 'connectionType',
        caption: 'Connection Type',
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
      { dataField: 'maxCableSize', caption: 'Max Cable Size (mm²)', dataType: 'number', allowEditing: false, width: 140, minWidth: 120 },
      {
        dataField: 'useGlobalVoltageDropLimit',
        caption: 'Use Global VD Limit',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 110,
        minWidth: 90,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      { dataField: 'voltageDropLimitPercentage', caption: 'Voltage Drop Limit (%)', dataType: 'number', allowEditing: false, width: 150, minWidth: 130 },
    ],
  };

  ngOnInit(): void {
    this.gridOptions.width = this.gridOptions.columns
      .reduce((sum, col) => sum + ((col.width as number) ?? 100), 0) + 70; // 70 is for checkbox column which is 50 and 20 for last column in order not to clip it

    const projectId = this.projectId;
    if (projectId) {
      this.bulkEditFacade.getBulkLoads(projectId);
    }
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

    items.push({ value: 'auto', description: 'Auto', disabled: false });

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
