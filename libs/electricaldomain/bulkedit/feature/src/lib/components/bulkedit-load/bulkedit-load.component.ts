import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { BulkEditFacade, BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';

@Component({
  selector: 'ed-bulkedit-load',
  imports: [CommonModule, BulkEditGridComponent],
  templateUrl: './bulkedit-load.component.html',
  styleUrl: './bulkedit-load.component.scss',
})
export class BulkEditLoadComponent implements OnInit {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  readonly gridDataSource = computed(() =>
    this.bulkEditFacade.bulkLoadsSignal().map((load) => ({
      id: load.id ?? '',
      designCurrent: load.loading?.current ?? null,
      powerFactor: load.loading?.powerFactor ?? null,
      thirdHarmonic: load.loading?.thirdHarmonic ?? null,
    }))
  );

  readonly gridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    showBorders: true,
    showRowLines: true,
    rowAlternationEnabled: true,
    columnAutoWidth: true,
    height: '100%',
    width: '100%',
    editing: { mode: 'batch', allowUpdating: false, allowAdding: false, allowDeleting: false },
    selection: { mode: 'multiple', showCheckBoxesMode: 'always', allowSelectAll: true },
    filterRow: { visible: true },
    headerFilter: { visible: true },
    paging: { enabled: true, pageSize: 10 },
    pager: { visible: true, showPageSizeSelector: true, allowedPageSizes: [5, 10, 25], showInfo: true },
    columns: [
      { dataField: 'designCurrent', caption: 'Design Current (A)', dataType: 'number', allowEditing: false },
      { dataField: 'powerFactor',   caption: 'Power Factor',        dataType: 'number', allowEditing: false },
      { dataField: 'thirdHarmonic', caption: 'Third Harmonic (%)',   dataType: 'number', allowEditing: false },
    ],
  };

  ngOnInit(): void {
    const projectId = this.projectId;
    if (projectId) {
      this.bulkEditFacade.getBulkLoads(projectId);
    }
  }
}
