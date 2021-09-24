import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'mep-distributor-management',
  templateUrl: './distributor-management.component.html',
  styleUrls: ['./distributor-management.component.scss'],
})
export class DistributorManagementComponent {
  breadcrumbList: Breadcrumb[] = new Array<any>({
    name: this.translocoService.translateObject('distributorManagement.myDistributors'),
    path: '/mydistributors',
  });
  showBreadcrumbs: boolean = false;

  constructor(private router: Router, private translocoService: TranslocoService) {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((navEnd: NavigationEnd) => {
      if (navEnd.url === '/mydistributors/add') {
        this.breadcrumbList.push({
          name: this.translocoService.translateObject('distributorManagement.addDistributor'),
          path: '/mydistributors/add',
        });
        this.showBreadcrumbs = true;
      } else {
        this.showBreadcrumbs = false;
        const removeFromIndex = this.breadcrumbList.findIndex((breadcrumb) => breadcrumb.path === navEnd.url) + 1;
        if (removeFromIndex > 0) {
          this.breadcrumbList.splice(removeFromIndex, this.breadcrumbList.length - removeFromIndex);
        }
      }
    });
  }
}
