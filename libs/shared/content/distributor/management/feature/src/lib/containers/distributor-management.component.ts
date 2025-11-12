import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-distributor-management',
  templateUrl: './distributor-management.component.html',
  styleUrls: ['./distributor-management.component.scss'],
  standalone: false
})
export class DistributorManagementComponent implements OnInit, OnDestroy {
  private urlChange = new BehaviorSubject<string>('');
  private unsubscribe = new Subject<void>();

  breadcrumbList$ = this.urlChange.pipe(map((url) => this.setupBreadCrumb(url)));

  constructor(private router: Router, private translocoService: TranslocoService) {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntil(this.unsubscribe)
      )
      .subscribe((navEnd: NavigationEnd) => {
        this.urlChange.next(navEnd.url);
      });
  }

  ngOnInit() {
    this.urlChange.next(this.router.url);
  }

  private setupBreadCrumb(url: string): Breadcrumb[] {
    // Always show the base breadcrumb for the root path
    const base: Breadcrumb[] = [
      {
        name: this.translocoService.translateObject('distributorManagement.myDistributors'),
        path: '/mydistributors',
      },
    ];

    if (url === '/mydistributors') {
      return base;
    }

    if (url === '/mydistributors/add' || url === '/mydistributors/recommendSupplier') {
      base.push({
        name: this.translocoService.translateObject('distributorManagement.addDistributor'),
        path: '/mydistributors/add',
      });
      if (url === '/mydistributors/recommendSupplier') {
        base.push({
          name: this.translocoService.translateObject('distributorManagement.addDistributors.recommendSupplier'),
        });
      }
      return base;
    }

    return base; // fallback: show base only for unexpected nested paths
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
