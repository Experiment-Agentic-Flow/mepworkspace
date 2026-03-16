import { Component, inject, OnInit, computed, CUSTOM_ELEMENTS_SCHEMA, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditFacade, BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access'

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

  gridDataSource = computed(() =>
    this.bulkCablesSignal().map((cable) => ({
      id: cable.id ?? '',
      name: cable.name ?? '',
      description: cable.description ?? '',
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
      { dataField: 'name', caption: 'Name', allowEditing: true },
      { dataField: 'description', caption: 'Description', allowEditing: true },
      { dataField: 'cableTypeDescription', caption: 'Cable Type', allowEditing: false },
      { dataField: 'cableTypeMaterial', caption: 'Material', allowEditing: false },
      { dataField: 'installationMethod', caption: 'Installation Method', allowEditing: false },
      { dataField: 'connectionType', caption: 'Connection Type', allowEditing: false },
      { dataField: 'length', caption: 'Length', allowEditing: true },
      { dataField: 'temperature', caption: 'Temperature', allowEditing: true },
      { dataField: 'sizeDisplayName', caption: 'Size', allowEditing: false },
      { dataField: 'configuration', caption: 'Configuration', allowEditing: false },
      /*
      TODO
      TODO Think how we could hanlde something like this
      TODO
      TODO
      {
        dataField: 'sizeAuto',
        caption: 'Size Auto',
        allowEditing: true,
        lookup: {
          dataSource: [
            { value: 'Auto', display: 'Auto' },
            { value: 'Manual', display: 'Manual' }
          ],
          valueExpr: 'value',
          displayExpr: 'display'
        }
      },*/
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
  };

  ngOnInit(): void {
    const projectId = this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
    if (projectId) {
      this.bulkEditFacade.getBulkCables(projectId);
    }
  }

  onRowUpdated(event: any): void {
    console.log('Column edited:', event);
  }

  onRowUpdating(event: any): void {
    console.log("Row updating:", event);
  }
}
