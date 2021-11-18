import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-distributor-pricing',
  templateUrl: './distributor-pricing.component.html',
  styleUrls: ['./distributor-pricing.component.scss'],
})
export class DistributorPricingComponent implements OnInit {
  private urlChange = new BehaviorSubject<string>('');
  private unsubscribe = new Subject();
  private startingBreadcrumb: Breadcrumb[] = [];

  breadcrumbList$ = this.urlChange.pipe(map((url) => this.setupBreadCrumb(url)));

  constructor(private router: Router, private translocoService: TranslocoService, private stateService: StateService) {
    stateService.startingBreadcrumb$
      .pipe(take(1))
      .subscribe((startingBreadcrumb) => (this.startingBreadcrumb = startingBreadcrumb));
  }

  ngOnInit() {
    this.urlChange.next(this.router.url);
  }

  private setupBreadCrumb(url: string): Breadcrumb[] {
    console.log(url);

    console.dir(this.startingBreadcrumb);

    if (url === '/summary/pricing') {
      this.startingBreadcrumb = [
        ...this.startingBreadcrumb,
        {
          name: this.translocoService.translateObject('distributorPricing.priceSettings'),
          path: this.stateService.pricingRoute,
        }
      ];

      return this.startingBreadcrumb;
    }
    else if(url === '/summary/pricing/pricing-results') {
      return [
        ...this.startingBreadcrumb,
        {
          name: this.translocoService.translateObject('distributorPricing.pricingResults'),
          path: url,
        },
      ];
    }

    return [];
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
