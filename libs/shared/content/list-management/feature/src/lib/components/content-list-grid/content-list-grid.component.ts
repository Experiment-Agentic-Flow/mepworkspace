import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ContentListGridFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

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

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(private contentListGridFacade: ContentListGridFacade) {}

  ngOnInit(): void {
    this.contentListGridFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.selectedListId = list?.id;
    });

    this.listsLoaded$ = this.contentListGridFacade.listsLoaded$;

    this.contentListGridFacade.items$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      this.hasItems = items?.length > 0;
    });

    this.itemsLoaded$ = this.contentListGridFacade.itemsLoaded$;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
