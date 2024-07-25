import { Component, OnDestroy, OnInit } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-purchase-lists',
  templateUrl: './purchase-lists.component.html',
  styleUrl: './purchase-lists.component.scss',
})
export class PurchaseListsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(private projectsFacade: SxmobileProjectsFacade) {}

  ngOnInit() {
    //TODO: replace projectName and id from the selected project in the store
    this.projectsFacade.setProjectBreadcrumbs([
      {
        id: 'projects',
        name: 'Projects',
        path: Urls.projects,
      },
      {
        id: 'projectName',
        name: 'Westminster Building',
        path: `${Urls.projects}/1`,
      },
    ]);

    this.breadCrumbs$ = this.projectsFacade.projectBreadcrumbs$;
  }

  onItemSelected($event: any) {
    this.projectsFacade.projectBreadcrumbsChanged($event);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
