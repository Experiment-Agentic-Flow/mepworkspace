import { CommonModule } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal, viewChild, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { BulkEditFacade, BulkEditFilterProviderService, BulkEditGridOptions, DeviceOwnershipFilter, BulkEditApplyService } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { CellClickEvent, ContentReadyEvent, EditorPreparingEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid';
import { CircuitProtectionDeviceType, ProtectiveDevice, DefaultRegulation, DeviceCombinationOptions, DeviceType, DeviceUseCase, NavigationServiceAction, Regulation, VoltageLevel } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { getDeviceName } from '../../../../../../common/data-access/src/lib/common.functions';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditComponent } from '../bulkedit/bulkedit.component';
import { getTranslatedColumnCaption } from '../../utils/transloco.utils';

@Component({
  selector: 'ed-bulkedit-protectivedevice',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule, BulkEditGridComponent],
  templateUrl: './bulkedit-protectivedevice.component.html',
  styleUrls: ['./bulkedit-protectivedevice.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditProtectiveDeviceComponent implements OnInit, OnDestroy {

  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly navigationService = inject(ProtectivedeviceSelectorNavigationService);
  private readonly router = inject(Router);
  private readonly projectFacade = inject(ProjectFacade);
  private readonly bulkEditComponent = inject(BulkEditComponent);
  private readonly applyService = inject(BulkEditApplyService);
  private readonly isSelectionMade : boolean;
  private readonly isCancelButtonClicked: boolean;
  private readonly multiEditColumns: readonly string[] = ['displayableOwnerName', 'protectedComponentName', 'ocpd', 'rcd', 'afdd'];
  private readonly translocoService = this.bulkEditComponent.translocoService;

  private regulation: Regulation = DefaultRegulation;

  readonly gridLocked = computed(() =>
    this.bulkEditFacade.batchUpdatingProtectiveDevicesSignal() || this.bulkEditFacade.batchApplyingProtectiveDevicesSignal()
  );

  readonly gridLoadingMessage = computed(() => {
    if (this.bulkEditFacade.batchUpdatingProtectiveDevicesSignal()) {
      return this.translocoService.translate('bulkedit.protectiveDevice.updatingState');
    }
    if (this.bulkEditFacade.batchApplyingProtectiveDevicesSignal()) {
      return this.translocoService.translate('bulkedit.protectiveDevice.applyingState');
    }
    return false as const;
  });

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }
  private readonly filterProvider = inject(BulkEditFilterProviderService);

  private readonly defaultColumnCaptions = {
    displayableOwnerName: 'Owner Name',
    protectedComponentName: 'Protected Component Name',
    ocpd: 'OCPD',
    rcd: 'RCD',
    afdd: 'AFDD',
  } as const;

  bulkProtectiveDevicesSignal = this.bulkEditFacade.bulkProtectiveDevicesSignal;
  bulkProtectiveDevicesLoadedSignal = this.bulkEditFacade.bulkProtectiveDevicesLoadedSignal;
  isWaitingForFilterSignal = this.bulkEditFacade.isWaitingForFilterSignal;

  bulkEditGrid = viewChild(BulkEditGridComponent);

  selectedRowKeys = signal<string[]>([]);

  bulkEditFilter: DeviceOwnershipFilter[] | undefined = undefined;

  gridDataSource = computed(() => this.bulkProtectiveDevicesSignal().map(device => ({
    ...device,
    compositeKey: `${device.ownerId.toString()}|${device.locationId}` // Create a composite key for selection and updates
  })));

  readonly gridOptions: BulkEditGridOptions = {
    keyExpr: 'compositeKey',
    columns: [
      {
        dataField: 'displayableOwnerName',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.ownerName', this.defaultColumnCaptions.displayableOwnerName),
        allowEditing: false,
        allowFiltering: true,
        width: 150,
        minWidth: 100,
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'protectedComponentName',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.protectedComponentName', this.defaultColumnCaptions.protectedComponentName),
        allowEditing: false,
        allowFiltering: true,
        width: 200,
        minWidth: 150,
        sortOrder: 'asc',
        sortIndex: 1,
      },
      {
        dataField: 'ocpd',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.ocpd', this.defaultColumnCaptions.ocpd),
        allowEditing: false,
        allowFiltering: true,
        cssClass: 'protective-device-selector-cell',
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => getDeviceName(rowData?.ocpd, this.translocoService.translate("common.device.auto") , null),
      },
      {
        dataField: 'rcd',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.rcd', this.defaultColumnCaptions.rcd),
        allowEditing: false,
        allowFiltering: true,
        cssClass: 'protective-device-selector-cell',
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => getDeviceName(rowData?.rcd, this.translocoService.translate("common.device.auto") , null),
      },
      {
        dataField: 'afdd',
        caption: getTranslatedColumnCaption(this.translocoService, 'protectiveDevice.columns.afdd', this.defaultColumnCaptions.afdd),
        allowEditing: false,
        allowFiltering: true,
        cssClass: 'protective-device-selector-cell',
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => getDeviceName(rowData?.afdd, this.translocoService.translate("common.device.auto") , null),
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
    },
    scrolling: {
      showScrollbar: 'onHover',
    },
    width: '100%',
    onRowUpdating: (event) => this.onRowUpdating(event),
    onEditorPreparing: (event) => this.onEditorPreparing(event),
    onSelectionChanged: (event) => this.onSelectionChanged(event),
    onCellClick: (event) => this.onCellClick(event),
    onContentReady: (event) => this.onContentReady(event),
  };

  constructor() {
    this.filterProvider.requestFilter('protectiveDevice');
    this.filterProvider.filter$.pipe(takeUntilDestroyed()).subscribe((filter) => {
      this.bulkEditFilter = filter?.include as DeviceOwnershipFilter[] | undefined;
      // Only when the filter is received we should call the API to get the protective devices.
      if (this.projectId && this.filterProvider.shouldWaitForFilter && !this.isWaitingForFilterSignal()) {
        this.bulkEditFacade.getBulkProtectiveDevices(this.projectId, this.bulkEditFilter);
      }
     })

    // Find alternative for getting the regulation
    this.projectFacade.fetchedProject$.pipe(takeUntilDestroyed()).subscribe(project => {this.regulation = project?.regulation ?? DefaultRegulation});
    this.navigationService.deviceCallerPath = `/bulkedit/${this.projectId}/pd`;
    
    this.isSelectionMade = this.navigationService.action === NavigationServiceAction.Select;
    this.isCancelButtonClicked = this.navigationService.action === NavigationServiceAction.Cancel;

    if(this.isSelectionMade) {
      const targetRows = this.navigationService.bulkEditTargetRows;
      this.bulkEditFacade.bulkChangeDevice(
        this.projectId,
        targetRows,
        this.navigationService.deviceType,
        this.navigationService.deviceDataId,
        this.navigationService.isAutoRating,
        this.navigationService.rating,
      );
    }
  }
  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId && !this.isSelectionMade && !this.isCancelButtonClicked && !this.isWaitingForFilterSignal()) {
      this.bulkEditFacade.getBulkProtectiveDevices(projectId, null);
    }
    this.navigationService.action = NavigationServiceAction.NoAction;

    this.applyService.register(() => this.applyDevicesChanges());
  }

  ngOnDestroy(): void {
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
    const localChanges = this.getProtectiveDeviceChanges(newData);

    if (Object.keys(localChanges).length === 0) {
      return;
    }

    // If the changed column is a multi-editable column and there are multiple selected rows including the current one,
    // apply the same change to all selected rows in a single dispatch to avoid a thundering herd of store updates.
    const changedMultiEditColumn = this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn && selectedKeys.includes(compositeKey) && selectedKeys.length > 1;

    const targetRows = 
      isMultiEdit
      ? selectedKeys.map((key) => {
        const [selOwnerId, selLocationId] = key.split('|');
        return { ownerId: selOwnerId, locationId: selLocationId };
      })
      : [{ ownerId, locationId }];
    this.bulkEditFacade.updateBulkProtectiveDeviceRow(targetRows, localChanges);
  }

  /**
   * Extracts the changes for the protective device from the new data provided by the grid.
   * @param newData The new data containing the changes made in the grid for a specific row.
   * @returns An object containing the changes for the protective device.
   */
  private getProtectiveDeviceChanges(newData: Record<string, any>): Record<string, any> {
    const changes: Record<string, any> = {};

    for (const column of this.multiEditColumns) {
      if (column in newData) {
        changes[column] = newData[column];
      }
    }

    return changes;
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
    console.log('Selected row keys:', keys);
  }

  /**
   * Gets the current option payload for a protective device row keyed by owner ID.
   * Bulk protective device row options are stored separately from cable row options.
   */
  private getProtectiveDeviceOptions(ownerId: string): DeviceCombinationOptions | null {
    return this.bulkEditFacade.protectiveDeviceRowOptionsSignal()[ownerId]?.options ?? null;
  }

  private onCellClick(event: CellClickEvent): void {

    const dataField = event.column?.dataField;
    const allData = this.gridDataSource();

    if([`ocpd`, `rcd`, `afdd`].includes(dataField)) {

      const device = event.data?.[dataField];
      if (!device) {
        return;
      }

      const selectedKeys = this.selectedRowKeys();

      // Filter the selected keys to only those that have a non-null value for the clicked column, and set those as the target rows for bulk edit. 
      // If the clicked row is not included in the selection or if it's the only selected row, just set that single row as the target for edit.
      // E.g: It avoids the scenario where the user selects 2 rows, clicks the RCD cell for one of those rows, selects an RCD in the selector and then both rows get updated with that RCD, 
      // even though only 1 of those rows actually had an RCD value - the correct behavior in that scenario is to only update the row that has an RCD value
      if (selectedKeys.includes(event.data?.compositeKey ?? null) && selectedKeys.length > 1) {
        this.navigationService.bulkEditTargetRows = selectedKeys.filter(key => {
          const rowData = allData.find(d => d.compositeKey === key);
          return rowData?.[dataField] != null;
        })
        .map(key => {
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

      this.navigationService.deviceType = this.mapColumnToDeviceType(dataField);
      this.navigationService.selectedDevice = device;

      if(dataField === 'ocpd') {
        this.navigationService.deviceUseCase = this.lvOcpdUseCase;
      }
      else if(dataField === 'rcd') {
        this.navigationService.deviceUseCase = this.lvRcdUseCase;
      }
      else if(dataField === 'afdd') {
        this.navigationService.deviceUseCase = this.lvAfddUseCase;
      }

      this.navigationService.bulkEditSelectedKeys = [...this.selectedRowKeys()];
      
      this.router.navigate(['/pd/selector'], {
        queryParams: { reg: this.regulation },
        queryParamsHandling: 'merge'
      });
    }
  }

  private onContentReady(event : ContentReadyEvent): void {
    if( this.isSelectionMade || this.isCancelButtonClicked) {
      const keys = this.navigationService.bulkEditSelectedKeys;
      if(keys.length > 0) {
        event.component.selectRows(keys, false);
        this.navigationService.bulkEditSelectedKeys = [];
      }
    }
  }

  private mapColumnToDeviceType(dataField: string) : CircuitProtectionDeviceType{
    switch(dataField) {
      case 'ocpd':
        return CircuitProtectionDeviceType.Ocpd;
      case 'rcd':
        return CircuitProtectionDeviceType.AddOnRcd;
      case 'afdd':
        return CircuitProtectionDeviceType.AddOnAfdd;
      default:
        throw new Error(`Unknown data field ${dataField}`);
    }
  }

  private applyDevicesChanges(): void {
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

  readonly lvOcpdUseCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Ocpd,
  };

  readonly lvRcdUseCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Rcd,
  };

  readonly lvAfddUseCase: DeviceUseCase = {
    voltageLevel: VoltageLevel.LowVoltage,
    deviceType: DeviceType.Afdd,
  };
  
  //#endregion
}
