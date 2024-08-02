import { Component, OnDestroy, OnInit } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject } from 'rxjs';
import { PurchaseList } from '../../../../../model/src/lib/models/purchase-list';
import { Router } from "@angular/router";

@Component({
  selector: 'mep-purchase-lists',
  templateUrl: './purchase-lists.component.html',
  styleUrl: './purchase-lists.component.scss',
})
export class PurchaseListsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  mockPresetLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
  ];
  mockLists: PurchaseList[] = [
    {
      id: '1',
      name: 'Office Supplies',
      updatedAt: '2024-07-25T10:00:00Z',
      ownerName: 'Alice Johnson',
      itemCount: 15,
      description: 'A collection of office supplies including pens, notepads, and staplers.',
    },
    {
      id: '2',
      name: 'Kitchen Appliances',
      updatedAt: '2024-07-25T11:00:00Z',
      ownerName: 'Bob Smith',
      itemCount: 8,
      description: 'Various kitchen appliances like a blender, toaster, and coffee maker.',
    },
    {
      id: '3',
      name: 'Fitness Equipment',
      updatedAt: '2024-07-25T12:00:00Z',
      ownerName: 'Carol Lee',
      itemCount: 5,
      description: 'Fitness equipment including dumbbells, yoga mats, and a resistance band set.',
    },
    {
      id: '4',
      name: 'Books',
      updatedAt: '2024-07-25T13:00:00Z',
      ownerName: 'David Brown',
      itemCount: 20,
      description: 'A selection of books ranging from fiction to non-fiction and educational material.',
    },
  ];

  constructor(private projectsFacade: SxmobileProjectsFacade,
              private router: Router) {}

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

  handlePurchaseItemClick(item: PurchaseList) {
    this.router.navigate([`/purchaselist/${item.id}`]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
