import { Component, OnInit } from '@angular/core';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { filter, Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ProductListConfig } from '@hcworkspace/vendorweb3d/shared/model';
import { SearchService } from '../../services/search.service';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';

@Component({
  selector: 'mep-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit {
  private unsubscribe = new Subject<void>();
  toggleTreeView$: Observable<boolean>;

  breadCrumbs$: Observable<Breadcrumb[]>;
  productListConfig: ProductListConfig = {
    perPage: 60,
    itemHeight: 354,
    itemWidth: 275,
    columns: 3,
    rows: 2,
    margin: 16,
  };
  searchKey = 'valve';

  constructor(
    private searchFacade: Vendorweb3dSearchFacade,
    private searchService: SearchService
  ) {}

  ngOnInit() {
    this.searchService.loadTreeData();
    this.searchFacade.selectSchedule$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((selectedSchedule: Schedule) => !!selectedSchedule.id)
      )
      .subscribe((selectedSchedule: Schedule) => {
        this.searchService.loadSchedule(selectedSchedule.id);
      });
    this.searchFacade.resetToggleTreeView();
    this.breadCrumbs$ = this.searchFacade.searchBreadcrumbs$;
    this.toggleTreeView$ = this.searchFacade.toggleTreeView$;
    this.setBreadcrumbs();
  }

  setBreadcrumbs() {
    this.searchFacade.setSearchBreadcrumbs([
      {
        id: 'homePage',
        name: 'Home Page',
        path: '/homePage',
      },
      {
        id: 'categories',
        name: 'Categories',
        path: '/search',
      },
    ]);
  }

  onBreadcrumbChange($event: number) {
    this.searchFacade.searchBreadcrumbsChanged($event);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
