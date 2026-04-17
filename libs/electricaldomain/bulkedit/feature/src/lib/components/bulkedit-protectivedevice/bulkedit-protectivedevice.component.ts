import { CommonModule } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, signal, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BulkEditFacade, BulkEditGridOptions, DisplayableDeviceCombination } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { CellClickEvent, EditorPreparingEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid';
import { CircuitProtectionDeviceType, DefaultRegulation, DeviceCombinationOptions, DeviceType, DeviceUseCase, NavigationServiceAction, Regulation, VoltageLevel } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { setupTransloco } from 'libs/electricaldomain/common/data-access/src/lib/transloco.helper';
import { getDeviceName } from '../../../../../../common/data-access/src/lib/common.functions';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { Router } from '@angular/router';import { ProjectFacade } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'ed-bulkedit-protectivedevice',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule, BulkEditGridComponent],
  templateUrl: './bulkedit-protectivedevice.component.html',
  styleUrls: ['./bulkedit-protectivedevice.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BulkEditProtectiveDeviceComponent implements OnInit {

  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly translocoService = inject(TranslocoService);
  private readonly navigationService = inject(ProtectivedeviceSelectorNavigationService);
  private readonly router = inject(Router);
  private readonly projectFacade = inject(ProjectFacade);
  private readonly isReturningFromSelector: boolean;
  private regulation: Regulation = DefaultRegulation;

  bulkProtectiveDevicesSignal = this.bulkEditFacade.bulkProtectiveDevicesSignal;
  bulkProtectiveDevicesLoadedSignal = this.bulkEditFacade.bulkProtectiveDevicesLoadedSignal;

  bulkEditGrid = viewChild(BulkEditGridComponent);

  selectedRowKeys = signal<string[]>([]);

  private readonly multiEditColumns: readonly string[] = ['displayableOwnerName', 'protectedComponentName', 'locationId', 'ocpd', 'rcd', 'afdd'];

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  gridDataSource = computed(() => this.bulkProtectiveDevicesSignal().map(device => ({
    ...device,
    compositeKey: `${device.ownerId.toString()}|${device.locationId}` // Create a composite key for selection and updates
  })));

  readonly gridOptions: BulkEditGridOptions = {
    keyExpr: 'compositeKey',
    columns: [
      {
        dataField: 'displayableOwnerName',
        caption: 'Owner Name',
        allowEditing: false,
        allowFiltering: true,
        width: 150,
        minWidth: 100,
      },
      {
        dataField: 'protectedComponentName',
        caption: 'Protected Component Name',
        allowEditing: false,
        allowFiltering: true,
        width: 200,
        minWidth: 150,
      },
      {
        dataField: 'locationId',
        caption: 'Location',
        allowEditing: false,
        allowFiltering: true,
        width: 150,
        minWidth: 100,
      },
      {
        dataField: 'ocpd',
        caption: 'OCPD',
        sortOrder: 'asc',
        sortIndex: 0,
        allowEditing: false,
        allowFiltering: true,
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => getDeviceName(rowData?.ocpd, this.translocoService.translate("device.auto") , this.navigationService.rating),
      },
      {
        dataField: 'rcd',
        caption: 'RCD',
        allowEditing: false,
        allowFiltering: true,
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => getDeviceName(rowData?.rcd, this.translocoService.translate("device.auto") , this.navigationService.rating),
      },
      {
        dataField: 'afdd',
        caption: 'AFDD',
        allowEditing: false,
        allowFiltering: true,
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => getDeviceName(rowData?.afdd, this.translocoService.translate("device.auto") , this.navigationService.rating),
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
  };

  constructor() {
    let lang = this.route.snapshot.queryParamMap.get('lang') ?? "";
    setupTransloco(this.translocoService, lang);
    this.projectFacade.fetchedProject$.pipe(takeUntilDestroyed()).subscribe(project => {this.regulation = project?.regulation ?? DefaultRegulation});
    this.navigationService.deviceCallerPath = `/bulkedit/${this.projectId}/pd`;
    
    this.isReturningFromSelector = this.navigationService.action === NavigationServiceAction.Select;

    if(this.isReturningFromSelector) {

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
    if (projectId && !this.isReturningFromSelector) {
      this.bulkEditFacade.getBulkProtectiveDevices(projectId, null);
    }
    this.navigationService.action = NavigationServiceAction.NoAction;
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

    if([`ocpd`, `rcd`, `afdd`].includes(event.column?.dataField)) {

      const device = event.data?.[event.column.dataField];
      if (!device) {
        return;
      }

      const clickedOwnerId = event.data?.ownerId?.toString() ?? null;
      const clickedLocationId = event.data?.locationId?.toString() ?? null;
      const clickedCompositeKey = event.data?.compositeKey ?? null;
      const selectedKeys = this.selectedRowKeys();

      if(selectedKeys.includes(clickedCompositeKey) && selectedKeys.length > 1) {
        
        this.navigationService.bulkEditTargetRows = selectedKeys.map(key => {
          const [ownerId, locationId] = key.split('|');
          return { ownerId, locationId };
        });

      }
      else {
        this.navigationService.bulkEditTargetRows = [{
          ownerId: clickedOwnerId,
          locationId: clickedLocationId,
        }];
      }

      // this.navigationService.ownerId = clickedOwnerId;
      // this.navigationService.locationId = clickedLocationId;
      this.navigationService.deviceType = this.mapColumnToDeviceType(event.column.dataField);
      this.navigationService.selectedDevice = device;
      console.log("%cSelected device from cell click: ", "color: green; font-weight: bold;", device);
      this.navigationService.rating = this.navigationService.selectedDevice?.rating;

      if(event.column.dataField === 'ocpd') {
        this.navigationService.deviceUseCase = this.lvOcpdUseCase;
      }
      else if(event.column.dataField === 'rcd') {
        this.navigationService.deviceUseCase = this.lvRcdUseCase;
      }
      else if(event.column.dataField === 'afdd') {
        this.navigationService.deviceUseCase = this.lvAfddUseCase;
      }
      
      this.router.navigate(['/pd/selector'], {
        queryParams: { reg: this.regulation },
        queryParamsHandling: 'merge'
      });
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
