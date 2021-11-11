import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Breadcrumb } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-distributor-pricing',
  templateUrl: './distributor-pricing.component.html',
  styleUrls: ['./distributor-pricing.component.scss'],
})
export class DistributorPricingComponent implements OnInit {
  private urlChange = new BehaviorSubject<string>('');
  private unsubscribe = new Subject();
  private estimateName = '';

  breadcrumbList$ = this.urlChange.pipe(map((url) => this.setupBreadCrumb(url)));

  constructor(navigationFacade: NavigationFacade, private router: Router, private translocoService: TranslocoService) {
    navigationFacade.title$.pipe(take(1)).subscribe((title) => (this.estimateName = title));
  }

  ngOnInit() {
    this.urlChange.next(this.router.url);
  }

  private setupBreadCrumb(url: string): Breadcrumb[] {
    if (url === '/summary/pricing') {
      return [
        {
          name: this.estimateName,
          path: '/summary',
        },
        {
          name: this.translocoService.translateObject('distributorPricing.priceSettings.summary'),
          path: '/summary',
        },
        {
          name: this.translocoService.translateObject('distributorPricing.priceSettings.priceSettings'),
          path: '/summary/pricing',
        },
      ];
    }

    return [];
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
