import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createScrollOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ItemManagerFacade, PartViewModel } from '@hcworkspace/hcui/item-manager/data-access';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { ItemListGridConfig } from './configuration/item-list-grid.config';
import { TranslocoService } from '@ngneat/transloco';
import { 
  MEPToolbarItem, 
  defaultCreateToolbarItem, 
  defaultDeleteToolbarItem, 
  defaultEditToolbarItem 
} from '@hcworkspace/shared/user-interface/mep-toolbar';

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
  itemListParts$: Observable<PartViewModel[]>;
  menuItemDisabled$ = new BehaviorSubject(true);
  
  @Input() deselectRow: Observable<boolean>;
  @Output() selectedItems: EventEmitter<any> = new EventEmitter();
  @Output() deleteItem: EventEmitter<any> = new EventEmitter();
  @Output() editItem: EventEmitter<any> = new EventEmitter();
  @Output() addItem: EventEmitter<any> = new EventEmitter();
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(
    private stateService: StateService,
    private gridConfig: ItemListGridConfig,
    private itemManagerFacade: ItemManagerFacade,
    private translocoService: TranslocoService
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
        this.menuItemDisabled$.next(true);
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
    this.menuItemDisabled$.next(false);
  };

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    // config
    options.remoteOperations = true;
    options.allowColumnReordering = false;
    options.editing.allowUpdating = false;
    options.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      message: this.translocoService.translate('itemManagerFeature.itemList.noItemsMessage')
    };
    options.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    options.paging.pageSize = 100;
    options.sorting.mode = 'multiple';
    options.toolbarOptions.visible = true;
    options.toolbarOptions.elementAttr = { id: 'itemListGridToolbar' };
    options.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteItemList',
        disableItem$: this.menuItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteItem.emit();
        },
      },
      {
        ...defaultEditToolbarItem,
        id: 'editItemList',
        disableItem$: this.menuItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.editItem.emit();
        },
      },
      {
        ...defaultCreateToolbarItem,
        id: 'createItemList',
        disableItem$: of(false),
        text: this.translocoService.translate('itemManagerFeature.itemManager.createItem'),
        itemClicked: (action: MEPToolbarItem) => {
          this.addItem.emit();
        },
      },
    ];

    // event handlers
    options.onSelectionChanged = this.onSelectionChanged;
    return options;
  }
}
