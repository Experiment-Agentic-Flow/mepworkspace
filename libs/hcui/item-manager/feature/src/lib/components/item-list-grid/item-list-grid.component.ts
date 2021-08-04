import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createScrollOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ActiveArea, ItemManagerFacade, PartViewModel } from '@hcworkspace/hcui/item-manager/data-access';
import { map, take, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { combineLatest, Observable } from 'rxjs';
import { ItemListGridConfig } from './configuration/item-list-grid.config';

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
  @Input() deselectRow: Observable<boolean>;
  @Output() selectedItems: EventEmitter<any> = new EventEmitter();
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(
    private stateService: StateService,
    private gridConfig: ItemListGridConfig,
    private itemManagerFacade: ItemManagerFacade
  ) {
    this.itemListParts$ = this.itemManagerFacade.partList$;
  }

  ngOnInit() {
    this.gridOptions = this.setupGridOptions();

    this.itemListParts$
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.stateService.userId$)
      )
      .subscribe(([data, userId]) => {
        this.gridOptions.stateStoring.storageKey = `item-list-grid-user-state-${userId}`;
        this.gridOptions.dataSource = data;

        if (this.mepGrid?.dxGrid?.instance) {
          this.mepGrid.dxGrid.instance?.repaint();
        }
      });

    this.deselectRow?.pipe(takeWhile(() => this.isAlive)).subscribe((deselectRow) => {
      if (deselectRow) {
        this.mepGrid.dxGrid?.instance.deselectAll();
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

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    // config
    options.remoteOperations = true;
    options.allowColumnReordering = false;
    options.editing.allowUpdating = false;
    options.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    options.paging.pageSize = 100;
    options.sorting.mode = 'multiple';

    // event handlers
    options.onSelectionChanged = this.onSelectionChanged;
    return options;
  }
}
