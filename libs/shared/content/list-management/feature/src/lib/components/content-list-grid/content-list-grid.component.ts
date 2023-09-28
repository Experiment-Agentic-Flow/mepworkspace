import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ListsFacade } from '@hcworkspace/shared/content/list-management/data-access';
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

  hasNoLists = false;
  hasItems: boolean;
  selectedListId: string;
  listsLoaded$: Observable<boolean>;
  itemsLoaded$: Observable<boolean>;

  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(private listsFacade: ListsFacade) {}

  ngOnInit(): void {
    this.listsFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.selectedListId = list?.id;
    });

    this.listsLoaded$ = this.listsFacade.listsLoaded$;

    this.listsFacade.items$.pipe(takeUntil(this.unsubscribe$)).subscribe((items) => {
      this.hasItems = items?.length > 0;
    });

    this.itemsLoaded$ = this.listsFacade.itemsLoaded$;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
