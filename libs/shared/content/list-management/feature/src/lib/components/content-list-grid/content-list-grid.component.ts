import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ContentListGridFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { MEPGridComponent, MEPGridOptions, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MEPToolbarItem, defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ContentListGridConfig } from '../configuration/content-list-grid.config';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-content-list-grid',
  templateUrl: './content-list-grid.component.html',
  styleUrls: ['./content-list-grid.component.scss'],
  providers: [ContentListGridFacade],
})
export class ContentListGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();

  hasNoLists = false;
  hasItems: boolean;
  selectedListId: string;
  listsLoaded$: Observable<boolean>;
  itemsLoaded$: Observable<boolean>;

  gridOptions: MEPGridOptions;
  toolbarItems: MEPToolbarItem[];

  @Output() openAddListItem: EventEmitter<boolean> = new EventEmitter();

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(
    private translocoService: TranslocoService,
    private contentLisGridConfig: ContentListGridConfig,
    private contentListGridFacade: ContentListGridFacade
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();

    this.contentListGridFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.selectedListId = list?.id;
    });

    this.listsLoaded$ = this.contentListGridFacade.listsLoaded$;

    this.contentListGridFacade.items$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      this.hasItems = items?.length > 0;
    });

    this.itemsLoaded$ = this.contentListGridFacade.itemsLoaded$;
  }

  private configureGridOptions() {
    this.gridOptions = this.contentLisGridConfig.getGridOptions();
    this.toolbarItems = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate('listManagement.contentListsGrid.addItem'),
        id: 'addContentListitem',
        itemClicked: (e) => {
          this.openAddListItem.emit(true);
        },
      },
    ];

    this.gridOptions.toolbarOptions.items = this.toolbarItems;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
