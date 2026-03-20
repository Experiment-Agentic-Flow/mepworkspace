import { Component, inject, OnInit, computed, CUSTOM_ELEMENTS_SCHEMA, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';
import { BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access'

@Component({
  selector: 'ed-bulkedit-cable',
  imports: [CommonModule, TranslocoDirective, DxDataGridModule, BulkEditGridComponent],
  templateUrl: './bulkedit-cable.component.html',
  styleUrls: ['./bulkedit-cable.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BulkEditCableComponent implements OnInit {
  private readonly cableFacade = inject(CableFacade);
  private readonly route = inject(ActivatedRoute);

  bulkCablesSignal = this.cableFacade.bulkCablesSignal;
  bulkCablesLoadedSignal = this.cableFacade.bulkCablesLoadedSignal;

  bulkEditGrid = viewChild(BulkEditGridComponent);

  gridDataSource = computed(() =>
    this.bulkCablesSignal().map((cable) => ({
      id: cable.currentState?.id ?? '',
      name: cable.currentState?.name ?? '',
      description: cable.currentState?.description ?? '',
      cableTypeId: cable.currentState?.cableType?.id ?? '',
      installationMethodId: cable.currentState?.installationMethod?.id ?? '',
      length: cable.currentState?.cableLength?.length ?? null,
      temperature: cable.currentState?.cableThermalSettings?.temperature ?? null,
      sizeAuto: cable.currentState?.size?.isAuto ? 'Auto' : 'Manual',
    }))
  );

  gridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    columns: [
      { dataField: 'name', caption: 'Name', allowEditing: true },
      { dataField: 'description', caption: 'Description', allowEditing: true },
      { dataField: 'cableTypeId', caption: 'Cable Type', allowEditing: true },
      { dataField: 'installationMethodId', caption: 'Installation Method', allowEditing: true },
      { dataField: 'length', caption: 'Length', allowEditing: true },
      { dataField: 'temperature', caption: 'Temperature', allowEditing: true },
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
    width: '90%',
    onRowUpdated: (event) => this.onRowUpdated(event),
    onRowUpdating: (event) => this.onRowUpdating(event),
  };

  ngOnInit(): void {
    const projectId = this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
    if(projectId) {
      this.cableFacade.getBulkCables(projectId);
    }
  }

  onRowUpdated(event: any): void {
    console.log('Column edited:', event);
  }

  onRowUpdating(event: any): void {
    console.log("Row updating:", event);
  }
}
