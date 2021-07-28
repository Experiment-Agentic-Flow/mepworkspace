import { ChangeDetectionStrategy, Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createScrollOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ActiveArea, ItemManagerFacade, PartViewModel } from '@hcworkspace/hcui/item-manager/data-access';
import { map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ItemListGridConfigFactory } from './configuration/item-list-grid-config-factory';
import { combineLatest, Observable } from 'rxjs';
import { GroupingService } from '../../services/grouping.service';

@Component({
  selector: 'mep-item-list-grid',
  templateUrl: './item-list-grid.component.html',
  styleUrls: ['./item-list-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemListGridComponent implements OnDestroy, OnInit {
  isAlive = true;
  gridOptions: MEPGridOptions;
  groupByColumns$;

  activeArea$: Observable<ActiveArea>;
  itemListParts$: Observable<PartViewModel[]>;
  @Output() selectedItems: EventEmitter<any> = new EventEmitter();
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(
    private stateService: StateService,
    private gridConfigFactory: ItemListGridConfigFactory,
    private groupingService: GroupingService,
    private itemManagerFacade: ItemManagerFacade
  ) {
    this.itemListParts$ = this.itemManagerFacade.partList$;

    this.groupByColumns$ = this.groupingService.selectedGroupIds$;
  }

  ngOnInit() {
    combineLatest([this.itemListParts$, this.stateService.contentViewType$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([data, viewType]) => {
        this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);

        this.stateService.userId$
        .pipe(
          take(1),
          map((userId) => `item-list-grid-user-state-${userId}`)
        )
        .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));

        this.gridOptions.dataSource = data;

        this.setupGridOptions();

        if(this.mepGrid?.dxGrid?.instance) {
          this.mepGrid.dxGrid.instance.repaint();
        }
      });
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  reloadGridData() {
    this.mepGrid.dxGrid.instance.refresh();
  }

  private onSelectionChanged = (event) => {
    this.selectedItems.emit(event.selectedRowsData[0]);
  };

  private setupGridOptions() {
    // config
    this.gridOptions.remoteOperations = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.sorting.mode = 'multiple';

    // event handlers
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
  }
}
