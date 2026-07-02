import { CommonModule } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, NgZone, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BulkEditApplyService,
  BulkEditColumnOptions,
  BulkEditDeviceQpProviderService,
  BulkEditFacade,
  BulkEditFilterProviderService,
  BulkEditGridOptions,
  DeviceOwnershipFilter,
  DisplayableDeviceCombination,
  EarthFaultSelectivityDeviceField,
  EarthFaultSelectivityRowData,
  RcdSelectionRowData,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { BulkEditComponent, BulkEditGridComponent, getTranslatedColumnCaption } from '@hcworkspace/electricaldomain/bulkedit/feature';
import {
  DeviceCombinationOptions,
  getCircuitProtectionDeviceType,
  getDeviceName,
  getDeviceUITypeName,
  LV_AFDD_USE_CASE,
  LV_OCPD_USE_CASE,
  LV_RCD_USE_CASE,
  ProtectiveDevice,
  ProtectivedeviceSelectorNavigationService,
  Regulation,
} from '@hcworkspace/electricaldomain/common/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { CellClickEvent, CellPreparedEvent, ContentReadyEvent, EditingStartEvent, EditorPreparingEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid';
import { AFDD, OCPD, RCD } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { mapExtraColumnsToGridOptions } from '../../utils/extraInfo.utils';
import { filter, pairwise } from 'rxjs';

@Component({
  selector: 'ed-bulkedit-protectivedevice',
  imports: [CommonModule, TranslocoDirective, BulkEditGridComponent],
  templateUrl: './bulkedit-protectivedevice.component.html',
  styleUrls: ['./bulkedit-protectivedevice.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditProtectiveDeviceComponent implements OnInit, OnDestroy {
  
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly navigationService = inject(ProtectivedeviceSelectorNavigationService);
  private readonly router = inject(Router);
  private readonly bulkEditComponent = inject(BulkEditComponent);
  private readonly applyService = inject(BulkEditApplyService);
  private readonly multiEditColumns: readonly string[] = ['displayableOwnerName', 'protectedComponentName', OCPD.toLowerCase(), RCD.toLowerCase(), AFDD.toLowerCase(), 'earthFaultSelectivity'];
  private readonly tooltipTextColumns = ['displayableOwnerName', 'protectedComponentName'] as const;
  private readonly tooltipResizeObservers = new Map<HTMLElement, ResizeObserver>();
  private readonly ngZone = inject(NgZone);
  private readonly translocoService = this.bulkEditComponent.translocoService;
  private readonly deviceQpProvider = inject(BulkEditDeviceQpProviderService);
  private readonly batchApplying$ = toObservable(this.bulkEditFacade.batchApplyingProtectiveDevicesSignal);

  readonly gridLocked = computed(() =>
    this.bulkEditFacade.batchUpdatingProtectiveDevicesSignal() || this.bulkEditFacade.batchApplyingProtectiveDevicesSignal()
  );

  readonly gridLoadingMessage = computed(() => {
    if (this.bulkEditFacade.batchUpdatingProtectiveDevicesSignal()) {
      return this.translocoService.translate('bulkedit.window.updatingState');
    }
    if (this.bulkEditFacade.batchApplyingProtectiveDevicesSignal()) {
      return this.translocoService.translate('bulkedit.window.applyingState');
    }
    return false as const;
  });

  /*
    DevExtreme can't deduplicate objects by reference. 
    Since ocpd data field is an object, a method was created to return unique {text, value} pairs for header filter based on the display value.
    But given the fact that the display values can be the same for different objects(e.g: identical OCPD), a Set is used to ensure unique display values are returned for the header filter.
   */
  readonly ocpdHeaderFilterDataSource = computed(() =>
    this.buildDeviceFilterDataSource(
      (row) => getDeviceName(row.ocpd, this.translocoService.translate("common.device.auto"), null)
    )
  );

  readonly rcdHeaderFilterDataSource = computed(() =>
    this.buildDeviceFilterDataSource(
      (row) => getDeviceName(row.rcd, this.translocoService.translate("common.device.auto"), null)
    )
  );

  readonly afddHeaderFilterDataSource = computed(() =>
    this.buildDeviceFilterDataSource(
      (row) => getDeviceName(row.afdd, this.translocoService.translate("common.device.auto"), null)
    )
  );

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }
  private readonly filterProvider = inject(BulkEditFilterProviderService);
  private readonly defaultColumnCaptions = {
    displayableOwnerName: 'Owner Name',
    protectedComponentName: 'Protected Component Name',
    ocpd: OCPD,
    earthFaultSelectivity: 'Earth Fault Selectivity',
    rcd: RCD,
    afdd: AFDD,
  } as const;

  bulkProtectiveDevicesSignal = this.bulkEditFacade.bulkProtectiveDevicesSignal;
  bulkProtectiveDevicesLoadedSignal = this.bulkEditFacade.bulkProtectiveDevicesLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  private extraColumnsSignal = this.bulkEditFacade.extraColumnsSignal;
  private extraColumnsValuesSignal = this.bulkEditFacade.extraColumnsValuesSignal;
  private readonly regulationSignal = this.bulkEditFacade.regulationSignal;
  
  private pendingBatchUpdate : {
    devices: DisplayableDeviceCombination[],
    perRowAppliedStates: DisplayableDeviceCombination[],
    selectedKeys: string[],
  } | null = null; 
  private readonly yesNoLookup = [
    { value: true, text: 'Yes' },
    { value: false, text: 'No' },
  ];
  private readonly regulation = computed(() => this.regulationSignal() ?? Regulation.Vde2023);

  bulkEditGrid = viewChild(BulkEditGridComponent);

  selectedRowKeys = signal<string[]>([]);

  bulkEditFilter: DeviceOwnershipFilter[] | undefined = undefined;

  gridDataSource = computed(() => {
    const devices = this.bulkProtectiveDevicesSignal();
    const extraValues = this.extraColumnsValuesSignal();
    return devices.map(device => ({
    ...device,
    compositeKey: `${device.ownerId.toString()}|${device.locationId}`,
    ...(extraValues?.[`${device.ownerId.toString()}|${device.locationId}`] ?? {}),
      } 
    ))
  });

  /**
   * Converts extra columns from the store into grid column definitions.
   */
  private extraGridColumns = computed<BulkEditColumnOptions[]>(() => mapExtraColumnsToGridOptions(this.extraColumnsSignal()));

  private readonly baseGridOptions: BulkEditGridOptions = {
    keyExpr: 'compositeKey',
    columns: [
      {
        dataField: 'displayableOwnerName',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.ownerName', this.defaultColumnCaptions.displayableOwnerName),
        allowEditing: false,
        allowFiltering: true,
        disable: true,
        width: 150,
        minWidth: 100,
        sortOrder: 'asc',
        sortIndex: 0,
        fixed: true,
        fixedPosition: 'left',
      },
      {
        dataField: 'protectedComponentName',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.protectedComponentName', this.defaultColumnCaptions.protectedComponentName),
        allowEditing: false,
        allowFiltering: true,
        visible: false,
        disable: true,
        width: 200,
        minWidth: 150,
        sortOrder: 'asc',
        sortIndex: 1,
        fixed: true,
        fixedPosition: 'left',
      },
      {
        dataField: 'earthFaultSelectivity',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.earthFaultSelectivity', this.defaultColumnCaptions.earthFaultSelectivity),
        headerCellTemplate: (container) => {
          const fullHeader = getTranslatedColumnCaption(
            this.translocoService,
            'protectiveDevice.columns.earthFaultSelectivity',
            this.defaultColumnCaptions.earthFaultSelectivity,
          );
          container.textContent = fullHeader;
          container.title = fullHeader;
        },
        cssClass: 'narrow-column-header',
        allowEditing: true,
        allowFiltering: true,
        width: 100,
        minWidth: 80,
        lookup: {
          dataSource: this.yesNoLookup,
          valueExpr: 'value',
          displayExpr: 'text',
        },
        calculateCellValue: (rowData) => this.getEarthFaultSelectivityValue(rowData),
        setCellValue: (newData, value, currentRowData) => this.setEarthFaultSelectivityValue(newData, currentRowData, value),
      },
      {
        dataField: OCPD.toLowerCase(),
        // OCPD's raw field value is an object(ProtectiveDevice), since DevExtreme sees objects it does not know how to render a text input(magnifiying glass filter)
        // Thefore, I force it the datatype to be string and use calculateDisplayValue to show the correct text in the cell, and calculateFilterExpression to enable filtering based on the display value. 
        dataType: 'string', 
        cellTemplate: ((container: HTMLElement, cellInfo: { data?: DisplayableDeviceCombination | null | undefined }): void => {
          const value = this.getProtectiveDeviceDisplayValue(cellInfo?.data, OCPD.toLowerCase() as 'ocpd');
          const hasDevice = Boolean(cellInfo?.data?.ocpd);

          container.textContent = '';

          const span = document.createElement('span');
          span.className = hasDevice ? 'protective-device-selector protective-device-selector--link' : 'protective-device-selector';
          span.textContent = value;
          container.addEventListener('mouseenter', () => {
            container.title = span.scrollWidth > container.clientWidth ? value : '';
          });
          container.appendChild(span);
        }) as BulkEditColumnOptions['cellTemplate'],
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.ocpd', this.defaultColumnCaptions.ocpd),
        allowEditing: false,
        allowFiltering: true,
        cssClass: 'protective-device-selector-cell',
        allowHeaderFiltering: true,
        width: 350,
        minWidth: 300,
        visible: this.deviceQpProvider.showOcpd(),
        calculateDisplayValue: (rowData) => this.getProtectiveDeviceDisplayValue(rowData, OCPD.toLowerCase() as EarthFaultSelectivityDeviceField),
        calculateFilterExpression: this.createLookupFilterExpression((rowData: any) => getDeviceName(rowData?.ocpd, this.translocoService.translate("common.device.auto") , null)),
        // The source is required for the header filter row lookup to work, even if the filter itself is not a dropdown. 
        // DevExtreme applies the filter expression function to the values in the data source to determine which rows match the filter.
        headerFilter: {
          dataSource: (options: any) => { options.dataSource = this.ocpdHeaderFilterDataSource()},
          // Enabling search on the header filter to allow users to easily find the desired OCPD, especially when there are many devices.
          search: { enabled: true, searchExpr: 'text'}
        }
      }, 
      {
        dataField: RCD.toLowerCase(),
        dataType: 'string',
        cellTemplate: ((container: HTMLElement, cellInfo: { data?: DisplayableDeviceCombination | null | undefined }): void => {
          const value = this.getProtectiveDeviceDisplayValue(cellInfo?.data, RCD.toLowerCase() as 'rcd');
          const hasDevice = Boolean(cellInfo?.data?.rcd);

          container.textContent = '';

          const span = document.createElement('span');
          span.className = hasDevice ? 'protective-device-selector protective-device-selector--link' : 'protective-device-selector';
          span.textContent = value;
          container.addEventListener('mouseenter', () => {
            container.title = span.scrollWidth > container.clientWidth ? value : '';
          });
          container.appendChild(span);
        }) as BulkEditColumnOptions['cellTemplate'],
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.rcd', this.defaultColumnCaptions.rcd),
        allowEditing: false,
        allowFiltering: true,
        cssClass: 'protective-device-selector-cell',
        width: 350,
        minWidth: 300,
        visible: this.deviceQpProvider.showRcd(),
        calculateDisplayValue: (rowData) => this.getProtectiveDeviceDisplayValue(rowData, RCD.toLowerCase() as EarthFaultSelectivityDeviceField),
        calculateFilterExpression: this.createLookupFilterExpression((rowData: any) => getDeviceName(rowData?.rcd, this.translocoService.translate("common.device.auto") , null)),
        headerFilter: {
          dataSource: (options: any) => { options.dataSource = this.rcdHeaderFilterDataSource()},
          search: { enabled: true, searchExpr: 'text'}
        }
      },
      {
        dataField: AFDD.toLowerCase(),
        dataType: 'string',
        cellTemplate: ((container: HTMLElement, cellInfo: { data?: DisplayableDeviceCombination | null | undefined }): void => {
          const value = this.getProtectiveDeviceDisplayValue(cellInfo?.data, AFDD.toLowerCase() as 'afdd');
          const hasDevice = Boolean(cellInfo?.data?.afdd);

          container.textContent = '';

          const span = document.createElement('span');
          span.className = hasDevice ? 'protective-device-selector protective-device-selector--link' : 'protective-device-selector';
          span.textContent = value;
          container.addEventListener('mouseenter', () => {
            container.title = span.scrollWidth > container.clientWidth ? value : '';
          });
          container.appendChild(span);
        }) as BulkEditColumnOptions['cellTemplate'],
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.afdd', this.defaultColumnCaptions.afdd),
        allowEditing: false,
        allowFiltering: true,
        cssClass: 'protective-device-selector-cell',
        width: 350,
        minWidth: 300,
        visible: this.deviceQpProvider.showAfdd(),
        calculateDisplayValue: (rowData) => this.getProtectiveDeviceDisplayValue(rowData, AFDD.toLowerCase() as EarthFaultSelectivityDeviceField),
        calculateFilterExpression: this.createLookupFilterExpression((rowData: any) => getDeviceName(rowData?.afdd, this.translocoService.translate("common.device.auto") , null)),
        headerFilter: {
          dataSource: (options: any) => { options.dataSource = this.afddHeaderFilterDataSource()},
          search: { enabled: true, searchExpr: 'text'}
        }
      },
    ],
    paging: {
      enabled: false,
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
    columnFixing: {
      enabled: true,
    },
    onRowUpdating: (event) => this.onRowUpdating(event),
    onCellPrepared: (event) => this.onCellPrepared(event),
    onEditingStart: (event) => this.onEditingStart(event),
    onEditorPreparing: (event) => this.onEditorPreparing(event),
    onSelectionChanged: (event) => this.onSelectionChanged(event),
    onCellClick: (event) => this.onCellClick(event),
    onContentReady: (event) => this.onContentReady(event),
  };

  /**
   * Final grid options that merge the static base columns with dynamic extra columns.
   */
  gridOptions = computed<BulkEditGridOptions>(() => {
    const extraCols = this.extraGridColumns();
    return {
      ...this.baseGridOptions,
      columns: [...this.baseGridOptions.columns, ...extraCols],
    };
  });

  constructor() {
    this.filterProvider.requestFilter('pd');
    this.filterProvider.filter$.pipe(takeUntilDestroyed()).subscribe((filter) => {
      this.bulkEditFilter = filter?.include as DeviceOwnershipFilter[] | undefined;
      // Only when the filter is received we should call the API to get the protective devices.
      if (this.projectId && this.filterProvider.shouldWaitForFilter && !this.isWaitingForFilterSignal() && this.navigationService.shouldLoadFresh()) {
        this.bulkEditFacade.getBulkProtectiveDevices(this.projectId, this.bulkEditFilter);
      }
     })

    this.navigationService.deviceCallerPath = `/bulkedit/${this.projectId}/pd`;

    if (this.navigationService.isReturningWithSelection()) {
      const targetRows = this.navigationService.bulkEditTargetRows;
      const deviceField = getDeviceUITypeName(this.navigationService.deviceType);

      // Collect the pre-edit DisplayableDeviceCombination for each target row
      const devices = this.bulkProtectiveDevicesSignal().filter(d => targetRows.some(row => row.ownerId === d.ownerId && row.locationId === d.locationId));

      const perRowAppliedStates = devices.map(device => {
        const existingDevice = device[deviceField.toLowerCase() as 'ocpd' | 'rcd' | 'afdd'];
        const newDevice = this.buildSelectedDevice(existingDevice?.id);

        return {
          ...device,
          ocpd: null,
          rcd: null,
          afdd: null,
          [deviceField.toLowerCase()]: newDevice,
          hasRcd: this.navigationService.hasRcd,
          hasAfdd: this.navigationService.hasAfdd,
        } as DisplayableDeviceCombination;
      });

      // Capture — don't dispatch yet (grid isn't rendered)
      this.pendingBatchUpdate = {
        devices,
        perRowAppliedStates,
        selectedKeys: [...this.navigationService.bulkEditSelectedKeys],
      };
    }
    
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
  }

  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId && this.navigationService.shouldLoadFresh() && !this.filterProvider.shouldWaitForFilter) {
      this.bulkEditFacade.getBulkProtectiveDevices(projectId, null);
    }

    this.applyService.register(() => this.applyDevicesChanges());
  }

  ngOnDestroy(): void {
    this.tooltipResizeObservers.forEach((observer) => observer.disconnect());
    this.tooltipResizeObservers.clear();
    this.applyService.unregister();
  }

  //#region Private Methods

  /**
   * Handles the row updating event from the data grid.
   * It updates the local state of the protective device based on the changes made in the grid.
   * If multiple rows are selected and the changed column is one of the multi-editable columns, it applies the same change to all selected rows.
   * @param event The row updating event containing information about the changes made to the row.
   */
  private onRowUpdating(event: RowUpdatingEvent): void {
    const compositeKey = event.key as string;
    if (!compositeKey) {
      return;
    }

    const [ownerId, locationId] = compositeKey.split('|');
    const newData = event.newData ?? {};
    const currentRow = this.bulkProtectiveDevicesSignal().find(
      (device) => device.ownerId?.toString() === ownerId && device.locationId?.toString() === locationId
    );
    const localChanges = this.getProtectiveDeviceChanges(newData, currentRow);

    if (Object.keys(localChanges).length === 0) {
      return;
    }

    // If the changed column is a multi-editable column and there are multiple selected rows including the current one,
    // apply the same change to all selected rows in a single dispatch to avoid a thundering herd of store updates.
    const changedMultiEditColumn = 'earthFaultSelectivity' in newData
      ? 'earthFaultSelectivity'
      : this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn && selectedKeys.includes(compositeKey) && selectedKeys.length > 1;

    if (isMultiEdit && changedMultiEditColumn === 'earthFaultSelectivity') {
      this.applyEarthFaultSelectivityMultiEdit(selectedKeys, newData);
      return;
    }

    const targetRows = 
      isMultiEdit
      ? selectedKeys.map((key) => {
        const [selOwnerId, selLocationId] = key.split('|');
        return { ownerId: selOwnerId, locationId: selLocationId };
      })
      : [{ ownerId, locationId }];
    this.bulkEditFacade.updateBulkProtectiveDeviceRow(targetRows, localChanges);
  }

  private applyEarthFaultSelectivityMultiEdit(selectedKeys: string[], newData: Record<string, any>): void {
    for (const key of selectedKeys) {
      const [ownerId, locationId] = key.split('|');
      const currentRow = this.bulkProtectiveDevicesSignal().find(
        (device) => device.ownerId?.toString() === ownerId && device.locationId?.toString() === locationId
      );
      const rowChanges = this.getProtectiveDeviceChanges(newData, currentRow);

      if (Object.keys(rowChanges).length === 0) {
        continue;
      }

      this.bulkEditFacade.updateBulkProtectiveDeviceRow([{ ownerId, locationId }], rowChanges);
    }
  }

  /**
   * Extracts the changes for the protective device from the new data provided by the grid.
   * @param newData The new data containing the changes made in the grid for a specific row.
   * @returns An object containing the changes for the protective device.
   */
  private getProtectiveDeviceChanges(newData: Record<string, any>, currentRow?: DisplayableDeviceCombination): Record<string, any> {
    const changes: Record<string, any> = {};
    const isEarthFaultSelectivityChange = 'earthFaultSelectivity' in newData;

    for (const column of this.multiEditColumns) {
      if (!(column in newData) || column === 'earthFaultSelectivity') {
        continue;
      }

      if (isEarthFaultSelectivityChange && [OCPD.toLowerCase(), RCD.toLowerCase()].includes(column)) {
        continue;
      }

      changes[column] = newData[column];
    }

    this.applyEarthFaultSelectivityChange(changes, newData, currentRow);

    return changes;
  }

  private applyEarthFaultSelectivityChange(
    changes: Record<string, any>,
    newData: Record<string, any>,
    currentRow: DisplayableDeviceCombination | undefined,
  ): void {
    if (!('earthFaultSelectivity' in newData)) {
      return;
    }

    const deviceField = this.getAvailableEarthFaultSelectivityDeviceField(currentRow);
    if (!deviceField || !currentRow?.[deviceField]) {
      return;
    }

    changes[deviceField] = {
      ...currentRow[deviceField],
      isExemptFromEarthFaultSelectivityChecks: Boolean(newData['earthFaultSelectivity']),
    };
  }

  /**
   * Handles the editor preparing event from the data grid.
   * It customizes the editor options for specific columns based on the protective device's available options.
   * @param event The editor preparing event containing information about the editor being prepared.
   */
  private onEditorPreparing(event: EditorPreparingEvent): void {
    if (this.gridLocked()) {
      event.cancel = true;
      return;
    }
    
    // Only customize the editor for data rows, not for header or other types of rows
    if (event.parentType !== 'dataRow') {
      return;
    }

    const ownerId = event.row?.data?.ownerId?.toString() as string | undefined;
    if (!ownerId) {
      return;
    }

    const protectiveDeviceOptions = this.getProtectiveDeviceOptions(ownerId);
    if (!protectiveDeviceOptions) {
      return;
    }

    if (event.dataField === 'hasRcd') {
      event.editorOptions = {
        ...event.editorOptions,
        disabled: protectiveDeviceOptions.ocpd?.hasRcd === undefined,
      };
    }

    if (event.dataField === 'hasAfdd') {
      event.editorOptions = {
        ...event.editorOptions,
        disabled: protectiveDeviceOptions.ocpd?.hasAfdd === undefined,
      };
    }

    if (event.dataField === 'locationId') {
      event.editorOptions = {
        ...event.editorOptions,
        disabled: protectiveDeviceOptions.conductor?.locationId === undefined,
      };
    }

    if (event.dataField === 'ownerId') {
      event.editorOptions = {
        ...event.editorOptions,
        disabled: protectiveDeviceOptions.conductor?.ownerId === undefined,
      };
    }

    if (event.dataField === 'earthFaultSelectivity') {
      event.editorOptions = {
        ...event.editorOptions,
        disabled: !this.isEarthFaultSelectivityEditable(event.row?.data),
      };
    }
  }

  private onCellPrepared(event: CellPreparedEvent): void {
    if (event.rowType !== 'data' || !event.cellElement) {
      return;
    }

    const cellElement = event.cellElement as HTMLElement;
    const dataField = event.column?.dataField?.toString().toLowerCase();

    if (dataField && this.tooltipTextColumns.includes(dataField as (typeof this.tooltipTextColumns)[number])) {
      this.bindTooltipToElement(cellElement, cellElement);
    }

    if (event.column?.dataField === 'earthFaultSelectivity') {
      const isEditable = this.isEarthFaultSelectivityEditable(
        event.data as EarthFaultSelectivityRowData | undefined,
      );

      cellElement.classList.toggle('readonly-column', !isEditable);
      cellElement.classList.remove('disabled-cell');

      if (!isEditable) {
        cellElement.removeAttribute('title');
        cellElement.setAttribute('aria-disabled', 'true');
        return;
      }

      cellElement.removeAttribute('title');
      cellElement.removeAttribute('aria-disabled');
    }
  }

  private onEditingStart(event: EditingStartEvent): void {
    if (
      event.column?.dataField === 'earthFaultSelectivity' &&
      !this.isEarthFaultSelectivityEditable(event.data as EarthFaultSelectivityRowData | undefined)
    ) {
      event.cancel = true;
      return;
    }

  }

  /**
   * Handles the selection changed event from the data grid.
   * It updates the local state of selected row keys based on the current selection in the grid.
   * @param event The selection changed event containing information about the current selection in the grid.
   */
  private onSelectionChanged(event: any): void {
    if(this.gridLocked()) {
      event.cancel = true;
      return;
    }
    const keys = (event.selectedRowKeys ?? []) as string[];
    this.selectedRowKeys.set(keys);
  }

  /**
   * Gets the current option payload for a protective device row keyed by owner ID.
   * Bulk protective device row options are stored separately from cable row options.
   */
  private getProtectiveDeviceOptions(ownerId: string): DeviceCombinationOptions | null {
    return this.bulkEditFacade.protectiveDeviceRowOptionsSignal()[ownerId]?.options ?? null;
  }

  private onCellClick(event: CellClickEvent): void {
    const dataField = event.column?.dataField?.toUpperCase() ?? '';

    if([OCPD, RCD, AFDD].includes(dataField)) {
      if (dataField === RCD && this.isRcdSelectionDisabled(event.data)) {
        return;
      }

      const device = event.data?.[dataField.toLowerCase()];
      // Early return if the clicked cell doesn't have a device, to avoid navigating to the selector unnecessarily
      if (!device) {
        return;
      }

      const selectedKeys = this.selectedRowKeys();

      /// If multiple rows are selected and the clicked cell's column is one that supports multi-edit, set the navigation service's target rows to all selected rows. 
      // Otherwise, set it to just the clicked row.
      if (selectedKeys.includes(event.data?.compositeKey ?? null) && selectedKeys.length > 1) {
        this.navigationService.bulkEditTargetRows = selectedKeys.map(key => { 
          const [ownerId, locationId] = key.split('|');
          return { ownerId, locationId };
        });
      }
      else {
        this.navigationService.bulkEditTargetRows = [{
          ownerId: event.data?.ownerId?.toString() ?? null,
          locationId: event.data?.locationId?.toString() ?? null,
        }];
      }

      this.navigationService.deviceType = getCircuitProtectionDeviceType(dataField);
      /* The device data is needed in the selector to be able to show the currently selected device and its details.
         The navigation.selectedDevice.id is sent further as part of the payload for the apply endpoint, so it needs to be set based on the clicked cell.
      */
      this.navigationService.selectedDevice = device;

      if(dataField === OCPD) {
        this.navigationService.deviceUseCase = LV_OCPD_USE_CASE;
      }
      else if(dataField === RCD) {
        this.navigationService.deviceUseCase = LV_RCD_USE_CASE;
      }
      else if(dataField === AFDD) {
        this.navigationService.deviceUseCase = LV_AFDD_USE_CASE;
      }

      this.navigationService.bulkEditSelectedKeys = [...this.selectedRowKeys()];

      const gridInstance = this.bulkEditGrid()?.gridInstance;
      if (gridInstance) {
        const columnCount = gridInstance.columnCount();
        // TODO Iterate only through the columns that were filtered instead of all columns.
        const savedFilters : Record<string, { filterValues? : any[]; filterValue?: any, selectedFilterOperation? : string}> = {};
        for (let i = 0; i < columnCount; i++) {
          const dataField = gridInstance.columnOption(i, 'dataField');
          const filterValues = gridInstance.columnOption(i, 'filterValues');
          const filterValue = gridInstance.columnOption(i, 'filterValue');
          const selectedFilterOperation = gridInstance.columnOption(i, 'selectedFilterOperation');
          if (filterValues || filterValue) {
            savedFilters[dataField] = { filterValues, filterValue, selectedFilterOperation };
          }
        }
        this.navigationService.bulkEditFilterState = savedFilters;
      }
      
      this.router.navigate(['/pd/selector'], {
        queryParams: { reg: this.regulation() },
        queryParamsHandling: 'merge'
      });
    }
  }

  private onContentReady(event : ContentReadyEvent): void {
    if (this.pendingBatchUpdate) {
      const { devices, perRowAppliedStates, selectedKeys } = this.pendingBatchUpdate;
      this.pendingBatchUpdate = null;

      this.bulkEditFacade.batchUpdateProtectiveDevices(this.projectId, devices, perRowAppliedStates);
      
      this.preserveGridSelection(event.component, selectedKeys);
      const updatedField = getDeviceUITypeName(this.navigationService.deviceType).toLowerCase();
      this.restoreFilterState(event.component, updatedField);
      return;
    }

    if (this.navigationService.isReturningWithCancel()) {
      this.preserveGridSelection(event.component, this.navigationService.bulkEditSelectedKeys);
      this.restoreFilterState(event.component);
    }
    Promise.resolve().then(() => this.navigationService.clearNavigationState());
  }

  private preserveGridSelection(component: ContentReadyEvent[`component`], keys: string[]): void {
    if(keys.length > 0) {
        component.selectRows(keys, false);
        this.selectedRowKeys.set(keys);
      }
  }

  private getProtectiveDeviceDisplayValue(
    rowData: DisplayableDeviceCombination | null | undefined,
    deviceField: 'ocpd' | 'rcd' | 'afdd',
  ): string {
    return getDeviceName(
      rowData?.[deviceField] ?? null,
      this.translocoService.translate('common.device.auto'),
      this.getDeviceOptions(rowData, deviceField)?.calculatedNominalRating ?? null,
    );
  }

  private getDeviceOptions(
    rowData: DisplayableDeviceCombination | null | undefined,
    deviceField: 'ocpd' | 'rcd' | 'afdd',
  ) {
    switch (deviceField) {
      case 'ocpd':
        return rowData?.ocpdOptions ?? null;
      case 'rcd':
        return rowData?.rcdOptions ?? null;
      case 'afdd':
        return rowData?.afddOptions ?? null;
      default:
        return null;
    }
  }

  private bindTooltipToElement(cellElement: HTMLElement, textElement: HTMLElement): void {
    this.tooltipResizeObservers.get(cellElement)?.disconnect();

    const applyTooltip = () => this.setTooltip(textElement);

    // Run outside NgZone since setTooltip only mutates DOM attributes, not Angular state.
    // This avoids unnecessary change detection cycles while staying explicit about timing.
    this.ngZone.runOutsideAngular(() => {
      requestAnimationFrame(applyTooltip);
    });

    const observer = new ResizeObserver(() => {
      this.ngZone.runOutsideAngular(applyTooltip);
    });
    observer.observe(cellElement);
    if (textElement !== cellElement) {
      observer.observe(textElement);
    }
    this.tooltipResizeObservers.set(cellElement, observer);
  }

  private setTooltip(element: HTMLElement | null): void {
    if (!element) {
      return;
    }

    const text = element.textContent?.trim() ?? '';
    if (!text) {
      element.removeAttribute('title');
      return;
    }

    const elementWidth = element.clientWidth;
    if (elementWidth > 0 && element.scrollWidth > elementWidth) {
      element.title = text;
      return;
    }

    element.removeAttribute('title');
  }
  
  // The whole object needs to be built to avoid the coercions in the backend
  private buildSelectedDevice(existingDeviceId: string | undefined) : ProtectiveDevice {
    return {
      protectiveDeviceType: {
        pdKey: {
          manufacturer: this.navigationService.deviceDataId?.manufacturer ?? '',
          family: this.navigationService.deviceDataId?.family ?? '',
          type: this.navigationService.deviceDataId?.type ?? '',
          protection: this.navigationService.deviceDataId?.protection ?? '',
        },
        circuitProtectionDeviceType: this.navigationService.deviceType,
      },
      id: existingDeviceId,
      isAutoRating: this.navigationService.isAutoRating ?? false,
      rating: this.navigationService.rating ?? 0,
      family: this.navigationService.deviceData?.family ?? null,
      manufacturer: this.navigationService.deviceData?.manufacturer ?? null,
      type: this.navigationService.deviceData?.type ?? null,
      protection: this.navigationService.deviceData?.protection ?? null,
      isExemptFromEarthFaultSelectivityChecks: false,
    } as ProtectiveDevice;
  }

  private async applyDevicesChanges(): Promise<void> {
    const gridInstance = this.bulkEditGrid()?.gridInstance;
     if (gridInstance?.hasEditData()) {
      // If there are pending changes in the grid, save them before applying to ensure the latest changes are included in the batch apply.
      await gridInstance.saveEditData();
    }
    const projectId = this.projectId;
    if(!projectId) {
      return;
    }

    const modifiedDevices = this.bulkEditFacade.modifiedProtectiveDeviceKeysSignal();
    if(modifiedDevices.length === 0) {
      return;
    }

    const devices = this.bulkProtectiveDevicesSignal();

    const modifiedDeviceCombinationsSet = new Set(modifiedDevices);
    const proposedStates = devices.filter(device => modifiedDeviceCombinationsSet.has(`${device.ownerId}|${device.locationId}`));

    if(proposedStates.length === 0) {
      return;
    }

    this.bulkEditFacade.batchApplyProtectiveDevices(projectId, proposedStates);
  }

  private createLookupFilterExpression(displayResolver: (rowData: any) => string | null | undefined) {
    // The assignment is needed to call Angular component methods(e.g:calculateLookupTextFilterExpression)
    const component = this;
    return function (this: any, filterValue: unknown, selectedFilterOperation: string | null, target: string) {
      //Inside the function this is used to access DevExtreme's column API
      if (target === 'filterRow') {
        return component.calculateLookupTextFilterExpression(filterValue, target, displayResolver);
      }
      if (target === 'headerFilter') {
        if (filterValue === null) {
          return (rowData: any) => !displayResolver(rowData);
        }
        const selectedValue = (filterValue ?? '').toString();
        return (rowData: any) => (displayResolver(rowData) ?? '').toString() === selectedValue;
      }
      return this.defaultCalculateFilterExpression?.(filterValue, selectedFilterOperation, target);
    };
  }

  private calculateLookupTextFilterExpression(
    filterValue: unknown,
    target: string,
    displayResolver: (rowData: any) => string | null | undefined
  ): ((rowData: any) => boolean) | undefined {
    if (target !== 'filterRow') return undefined;

    const normalized = (filterValue ?? '').toString().trim().toLowerCase();
    if (!normalized) return undefined;

    return (rowData: any) => {
      const resolved = displayResolver(rowData);
      return (resolved ?? '').toString().toLowerCase().includes(normalized);
    };
  }

  private buildDeviceFilterDataSource(displayResolver: (rowData: any) => string | null | undefined) : { text: string; value: string }[] {
    const rows = this.gridDataSource();
    const seen = new Set<string>();
    const items: { text: string; value: string }[] = [];
    let hasBlank = false;
    
    for (const row of rows) {
      const display = displayResolver(row);
      if (!display || seen.has(display)){
        hasBlank = true;
        continue;
      } 
      seen.add(display);
      items.push({ text: display, value: display });
    }
    items.sort((a, b) => a.text.localeCompare(b.text));
    if (hasBlank) {
      items.push({ text: '(Blanks)', value: null});
    }
    return items;
  }
  
  private getEarthFaultSelectivityValue(
    rowData: EarthFaultSelectivityRowData | null | undefined,
    ): boolean | null {
    const deviceField = this.getAvailableEarthFaultSelectivityDeviceField(rowData);
    if (!deviceField) {
      return null;
    }

    const device = rowData?.[deviceField];
    return device ? device.isExemptFromEarthFaultSelectivityChecks : null;
  }

  private setEarthFaultSelectivityValue(
    newData: Record<string, any>,
    currentRowData: EarthFaultSelectivityRowData | null | undefined,
    value: unknown,
  ): void {
    const checked = Boolean(value);
    const deviceField = this.getAvailableEarthFaultSelectivityDeviceField(currentRowData);
    newData['earthFaultSelectivity'] = checked;

    if (!deviceField) {
      return;
    }

    const device = currentRowData?.[deviceField];
    if (!device) {
      return;
      }

    newData[deviceField] = {
      ...device,
      isExemptFromEarthFaultSelectivityChecks: checked,
    };
  }

  private getAvailableEarthFaultSelectivityDeviceField(
    rowData: EarthFaultSelectivityRowData | null | undefined,
  ): EarthFaultSelectivityDeviceField | null {
    const deviceField = this.getEarthFaultSelectivityDeviceField(rowData);
    return deviceField && this.hasEarthFaultSelectivityOptionAvailable(rowData, deviceField) ? deviceField : null;
  }

  private hasEarthFaultSelectivityOptionAvailable(
    rowData: EarthFaultSelectivityRowData | null | undefined,
    deviceField: EarthFaultSelectivityDeviceField,
  ): boolean {
    const protectiveDeviceOptions = rowData?.ownerId
      ? this.getProtectiveDeviceOptions(rowData.ownerId.toString())
      : null;

    if (deviceField === (OCPD.toLowerCase() as EarthFaultSelectivityDeviceField)) {
      const ocpdOptions = rowData?.ocpdOptions ?? protectiveDeviceOptions?.ocpd ?? null;
      return Boolean(ocpdOptions?.isExemptFromEarthFaultSelectivityChecks?.available);
    }

    const rcdOptions = rowData?.rcdOptions ?? protectiveDeviceOptions?.rcdOptions ?? null;
    return Boolean(rcdOptions?.isExemptFromEarthFaultSelectivityChecks?.available);
  }

  private getEarthFaultSelectivityDeviceField(
    rowData: EarthFaultSelectivityRowData | null | undefined,
  ): EarthFaultSelectivityDeviceField | null {
    if (!rowData?.ocpd && !rowData?.rcd) {
      return null;
    }

    if (rowData?.ocpd?.family?.includes('RCBO')) {
      return OCPD.toLowerCase() as EarthFaultSelectivityDeviceField;
    }

    if (!rowData?.rcd) {
      return null;
    }

    if (rowData?.rcd) {
      return RCD.toLowerCase() as EarthFaultSelectivityDeviceField;
    }

    return null;
  }

  private isEarthFaultSelectivityEditable(
    rowData: EarthFaultSelectivityRowData | null | undefined
  ): boolean {
    return this.getAvailableEarthFaultSelectivityDeviceField(rowData) !== null;
  }

  private isRcdSelectionDisabled(rowData: RcdSelectionRowData | null | undefined): boolean {
    return Boolean(rowData?.hasRcd);
  }

  private restoreFilterState(grid: ContentReadyEvent['component'], excludedDataField?: string): void {
    const toBeRestoredDevices = this.navigationService.bulkEditFilterState;
    if (!toBeRestoredDevices) {
      return;
    }
    for (const [dataField, filter] of Object.entries(toBeRestoredDevices)) {
      // Skip restoring the filter for the column that was batch updated and caused the navigation, to avoid confusion for the user. 
      // The rest of the filters will be preserved.
      if (dataField === excludedDataField) continue;
      if (filter && typeof filter === 'object') { 
        if ('filterValues' in filter && filter.filterValues) {
          grid.columnOption(dataField, 'filterValues', filter.filterValues);
        }
        // Restores filter row text value
        // if ('filterValue' in filter && filter.filterValue != null) {
        //   grid.columnOption(dataField, 'filterValue', filter.filterValue);
        // }
        // Restores the magnifying glass filter operation (e.g: contains, equals, startsWith)
        // if ('selectedFilterOperation' in filter && filter.selectedFilterOperation) {
        //   grid.columnOption(dataField, 'selectedFilterOperation', filter.selectedFilterOperation);
        // } 
      } 
    } 
  }
//#endregion
}
