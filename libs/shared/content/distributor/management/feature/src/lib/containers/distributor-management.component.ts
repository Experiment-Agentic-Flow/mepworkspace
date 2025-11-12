import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-distributor-management',
  templateUrl: './distributor-management.component.html',
  styleUrls: ['./distributor-management.component.scss'],
  standalone: false
})
export class DistributorManagementComponent implements OnInit {
  private urlChange = new BehaviorSubject<string>('');

  breadcrumbList$ = this.urlChange.pipe(map((url) => this.setupBreadCrumb(url)));

  constructor(private router: Router, private translocoService: TranslocoService) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((navEnd: NavigationEnd) => {
        this.urlChange.next((navEnd as NavigationEnd).url);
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
}
