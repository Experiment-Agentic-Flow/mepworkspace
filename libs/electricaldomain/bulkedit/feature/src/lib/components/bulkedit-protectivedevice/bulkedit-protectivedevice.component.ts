import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, viewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditFacade, BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { EditorPreparingEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid';
import { DeviceCombinationOptions, ProtectiveDevice } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { loader } from '../../transloco.scope';
import { catchError, combineLatest, of } from 'rxjs';

@Component({
  selector: 'ed-bulkedit-protectivedevice',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule, BulkEditGridComponent],
  templateUrl: './bulkedit-protectivedevice.component.html',
  styleUrls: ['./bulkedit-protectivedevice.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'bulkedit',
      loader,
    }),
  ]
})
export class BulkEditProtectiveDeviceComponent implements OnInit {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly translocoService = inject(TranslocoService);
  private readonly translationScopes = inject<ProviderScope[]>(TRANSLOCO_SCOPE);

  private readonly defaultColumnCaptions = {
    displayableOwnerName: 'Owner Name',
    protectedComponentName: 'Protected Component Name',
    ocpd: 'OCPD',
    rcd: 'RCD',
    afdd: 'AFDD',
  } as const;

  bulkProtectiveDevicesSignal = this.bulkEditFacade.bulkProtectiveDevicesSignal;
  bulkProtectiveDevicesLoadedSignal = this.bulkEditFacade.bulkProtectiveDevicesLoadedSignal;

  bulkEditGrid = viewChild(BulkEditGridComponent);

  selectedRowKeys = signal<string[]>([]);

  private readonly multiEditColumns: readonly string[] = ['displayableOwnerName', 'protectedComponentName', 'ocpd', 'rcd', 'afdd'];

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  gridDataSource = this.bulkProtectiveDevicesSignal;

  gridOptions: BulkEditGridOptions = {
    keyExpr: 'ownerId',
    columns: [
      {
        dataField: 'displayableOwnerName',
        caption: this.defaultColumnCaptions.displayableOwnerName,
        allowEditing: false,
        allowFiltering: true,
        width: 150,
        minWidth: 100,
      },
      {
        dataField: 'protectedComponentName',
        caption: this.defaultColumnCaptions.protectedComponentName,
        allowEditing: false,
        allowFiltering: true,
        width: 200,
        minWidth: 150,
      },
      {
        dataField: 'ocpd',
        caption: this.defaultColumnCaptions.ocpd,
        sortOrder: 'asc',
        sortIndex: 0,
        allowEditing: false,
        allowFiltering: true,
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => this.getProtectiveDeviceDisplayValue(rowData?.ocpd),
      },
      {
        dataField: 'rcd',
        caption: this.defaultColumnCaptions.rcd,
        allowEditing: false,
        allowFiltering: true,
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => this.getProtectiveDeviceDisplayValue(rowData?.rcd),
      },
      {
        dataField: 'afdd',
        caption: this.defaultColumnCaptions.afdd,
        allowEditing: false,
        allowFiltering: true,
        width: 350,
        minWidth: 300,
        calculateDisplayValue: (rowData) => this.getProtectiveDeviceDisplayValue(rowData?.afdd),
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
  };

  constructor() {
    this.translocoService.setFallbackLangForMissingTranslation({ fallbackLang: 'en' });
    this.translocoService.setDefaultLang('en');
    let lang = this.route.snapshot?.queryParamMap?.get('lang') ?? this.translocoService.getActiveLang();
    if (!this.translocoService.isLang(lang)) {
      lang = 'en';
    }
    this.translocoService.setActiveLang(lang);

    const bulkEditScope = this.translationScopes.find((scope) => scope.scope === 'bulkedit');
    const fallbackCaptions: [string, string, string, string, string] = [
      this.defaultColumnCaptions.displayableOwnerName,
      this.defaultColumnCaptions.protectedComponentName,
      this.defaultColumnCaptions.ocpd,
      this.defaultColumnCaptions.rcd,
      this.defaultColumnCaptions.afdd,
    ];

    if (!bulkEditScope) {
      console.error('Missing bulkedit Transloco scope for protective device captions.');
      return;
    }

    // Subscribe to translations for column captions and update the grid options when they change
    combineLatest([
      this.translocoService.selectTranslate('protectiveDevice.columns.ownerName', {}, bulkEditScope),
      this.translocoService.selectTranslate('protectiveDevice.columns.protectedComponentName', {}, bulkEditScope),
      this.translocoService.selectTranslate('protectiveDevice.columns.ocpd', {}, bulkEditScope),
      this.translocoService.selectTranslate('protectiveDevice.columns.rcd', {}, bulkEditScope),
      this.translocoService.selectTranslate('protectiveDevice.columns.afdd', {}, bulkEditScope),
    ])
      .pipe(
        takeUntilDestroyed(),
        catchError((error) => {
          console.error('Failed to load protective device translations.', error);
          return of(fallbackCaptions);
        })
      )
      .subscribe(([ownerName, protectedComponentName, ocpd, rcd, afdd]) => {
        this.gridOptions = {
          ...this.gridOptions,
          columns: this.gridOptions.columns.map((column) => {
            switch (column.dataField) {
              case 'displayableOwnerName':
                return { ...column, caption: ownerName };
              case 'protectedComponentName':
                return { ...column, caption: protectedComponentName };
              case 'ocpd':
                return { ...column, caption: ocpd };
              case 'rcd':
                return { ...column, caption: rcd };
              case 'afdd':
                return { ...column, caption: afdd };
              default:
                return column;
            }
          }),
        };
      });
  }

  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId) {
      this.bulkEditFacade.getBulkProtectiveDevices(projectId);
    }
  }

  //#region Private Methods

  /**
   * Handles the row updating event from the data grid.
   * It updates the local state of the protective device based on the changes made in the grid.
   * If multiple rows are selected and the changed column is one of the multi-editable columns, it applies the same change to all selected rows.
   * @param event The row updating event containing information about the changes made to the row.
   */
  private onRowUpdating(event: RowUpdatingEvent): void {
    const ownerId = event.key as string;
    if (!ownerId) {
      return;
    }

    const newData = event.newData ?? {};
    const localChanges = this.getProtectiveDeviceChanges(newData);

    if (Object.keys(localChanges).length === 0) {
      return;
    }

    // If the changed column is a multi-editable column and there are multiple selected rows including the current one,
    // apply the same change to all selected rows in a single dispatch to avoid a thundering herd of store updates.
    const changedMultiEditColumn = this.multiEditColumns.find((col) => col in newData);
    const selectedKeys = this.selectedRowKeys();
    const isMultiEdit = changedMultiEditColumn && selectedKeys.includes(ownerId) && selectedKeys.length > 1;

    const ownerIds = isMultiEdit
      ? selectedKeys.filter((key) =>
          this.bulkProtectiveDevicesSignal().some((device) => device.ownerId.toString() === key)
        )
      : [ownerId];

    this.bulkEditFacade.updateBulkProtectiveDeviceRow(ownerIds, localChanges);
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
  }

  /**
   * Gets the current option payload for a protective device row keyed by owner ID.
   * Bulk protective device row options are stored separately from cable row options.
   */
  private getProtectiveDeviceOptions(ownerId: string): DeviceCombinationOptions | null {
    return this.bulkEditFacade.protectiveDeviceRowOptionsSignal()[ownerId]?.options ?? null;
  }

  private getProtectiveDeviceDisplayValue(device: ProtectiveDevice | null | undefined): string {
    if (!device) {
      return '';
    }

    const details = [device.manufacturer, device.family, device.type, device.protection]
      .filter((value): value is string => !!value && value.trim().length > 0)
      .join(' / ');

    if (details) {
      return details;
    }

    return device.id ?? '';
  }

  //#endregion
}
