import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import {
  ContentListGridFacade,
  CustomStoreProviderService,
} from '@hcworkspace/shared/content/list-management/data-access';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

@Component({
  selector: 'mep-content-list-items-grid',
  templateUrl: './content-list-items-grid.component.html',
  styleUrls: ['./content-list-items-grid.component.scss'],
  providers: [ContentListGridFacade, CustomStoreProviderService],
})
export class ContentListItemsGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  private isDeleteButtonDisabled$ = new BehaviorSubject<boolean>(true);
  private isReadonlyContentList$ = new BehaviorSubject<boolean>(false);
  private selectedItemId: string;

  hasNoLists = false;
  selectedListId: string;
  gridOptions: MEPGridOptions;

  @Output() addItemClicked: EventEmitter<boolean> = new EventEmitter();
  @Input() columnOptions: MEPColumnOptions[];
  @Input() set isAddListItemOpen(value: boolean) {
    if (!value) {
      this.mepGrid?.dxGrid.instance.refresh();
    }
  }
  @Input() isAddListItemButtonHidden: boolean;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private contentListGridFacade: ContentListGridFacade,
    private customStoreProviderService: CustomStoreProviderService
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();

    this.contentListGridFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.selectedListId = list?.id;
      this.isReadonlyContentList$.next(list?.isSeeded);
      this.mepGrid?.dxGrid.instance.refresh();
    });
  }

  private configureGridOptions() {
    this.gridOptions = createGridOptions({
      columns: this.columnOptions,
    });
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(() => this.selectedListId);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteContentListItem',
        disableItem$: this.isDeleteButtonDisabled$,
        tooltipText$: this.isDeleteButtonDisabled$.pipe(
          map((isDisabled) => {
            if(isDisabled) {
              if(this.isReadonlyContentList$.value == true) {
                return this.translocoService.translate(
                  `${featureScopeName}.contentListsGrid.toolbar.itemReadonlyTooltip`
                )
              }
              return this.translocoService.translate(
                `${featureScopeName}.contentListsGrid.toolbar.deleteItemTooltipDisabled`
              )
            }
             return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.deleteItemTooltip`)
          })
        ),
        itemClicked: (e) => {
          this.deleteListItem();
        },
      },
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`),
        disableItem$: this.isReadonlyContentList$,
        hideItem$: of(this.isAddListItemButtonHidden),
        tooltipText$: this.isReadonlyContentList$.pipe(
          map((isReadonly) => {
            if(isReadonly) {
              return this.translocoService.translate(
                `${featureScopeName}.contentListsGrid.toolbar.itemReadonlyTooltip`
              )
            }
            return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`)
          })
        ),
        id: 'addContentListItem',
        itemClicked: (e) => {
          this.addItemClicked.emit(true);
        },
      },
    ];
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItems`),
      message: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItemsDescription`),
      showOnlyOnInitialLoad: false,
    };

    this.gridOptions.onRowClick = this.onRowClick.bind(this);
    this.gridOptions.onContentReady = this.onContentReady.bind(this);
  }

  private onRowClick(e: { data: ContentListItem }) {
    this.selectedItemId = e.data.id;

    if(this.isReadonlyContentList$.value === true) return;

    this.isDeleteButtonDisabled$.next(false);
  }

  private onContentReady() {
    this.isDeleteButtonDisabled$.next(true);
  }

  private deleteListItem() {
    const deleteItemTitle = `${featureScopeName}.contentListsGrid.deleteItemDialogTitle`;
    const deleteItemDescription = `${featureScopeName}.contentListsGrid.deleteItemDialogDescription`;
    const deleteItemConfirmButton = `${featureScopeName}.contentListsGrid.deleteItemDialogConfirmButton`;

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(deleteItemTitle),
      message: this.translocoService.translate(deleteItemDescription),
      primaryButtonText: this.translocoService.translate(deleteItemConfirmButton),
      secondaryButtonText: this.translocoService.translate('cancelButton'),
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.contentListGridFacade.itemDeleted(this.selectedListId, this.selectedItemId);
      }
    });

    this.contentListGridFacade.itemDeletedSuccess$.pipe(take(1)).subscribe(() => {
      this.mepGrid.dxGrid.instance.refresh();
      this.toastService.success(
        this.translocoService.translate(`${featureScopeName}.contentListsGrid.itemDeletedSuccess`)
      );
    });

    this.contentListGridFacade.itemDeletedFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsGrid.itemDeletedFailure`)
      );
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
