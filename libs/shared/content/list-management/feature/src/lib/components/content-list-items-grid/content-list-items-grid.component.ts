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
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-content-list-items-grid',
  templateUrl: './content-list-items-grid.component.html',
  styleUrls: ['./content-list-items-grid.component.scss'],
  providers: [ContentListGridFacade, CustomStoreProviderService],
})
export class ContentListItemsGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();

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

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(
    private translocoService: TranslocoService,
    private contentListGridFacade: ContentListGridFacade,
    private customStoreProviderService: CustomStoreProviderService
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();

    this.contentListGridFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.selectedListId = list?.id;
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
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate('listManagement.contentListsGrid.addItem'),
        id: 'addContentListItem',
        itemClicked: (e) => {
          this.addItemClicked.emit(true);
        },
      },
    ];
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translate('listManagement.contentListsGrid.noItems'),
      message: this.translocoService.translate('listManagement.contentListsGrid.noItemsDescription'),
      showOnlyOnInitialLoad: false,
    };
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
