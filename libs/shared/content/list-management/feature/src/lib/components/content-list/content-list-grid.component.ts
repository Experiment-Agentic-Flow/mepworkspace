import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ContentListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-content-list-grid',
  templateUrl: './content-list-grid.component.html',
  styleUrls: ['./content-list-grid.component.scss'],
})
export class ContentListGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();

  hasNoContentLists = false;
  hasItems: boolean;
  selectedContentListId: string;
  contentListLoaded$: Observable<boolean>;
  itemsLoaded$: Observable<boolean>;

  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(private contentListsFacade: ContentListsFacade) {}

  ngOnInit(): void {
    this.contentListsFacade.selectedContentList$.pipe(takeUntil(this.unsubscribe$)).subscribe((contentList) => {
      this.selectedContentListId = contentList?.id;
    });

    this.contentListLoaded$ = this.contentListsFacade.contentListLoaded$;

    this.contentListsFacade.items$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      this.hasItems = items?.length > 0;
    });

    this.itemsLoaded$ = this.contentListsFacade.itemsLoaded$;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
