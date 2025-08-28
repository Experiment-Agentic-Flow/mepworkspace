import { Injectable } from '@angular/core';
import { take, map } from 'rxjs/operators';
import { ActivatedRouteSnapshot } from '@angular/router';
import { combineLatest } from 'rxjs';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';

@Injectable({
  providedIn: 'root',
})
export class QuotationBreadcrumbResolver {
  constructor(
    private projectResolver: MainPageBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
    private translocoService: TranslocoService
  ) {}

  private readonly finalPricingPath = '/estimate-closeout/final-pricing';

  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([this.projectResolver.resolve(route), this.estimateNameBreadCrumb.resolve()]).pipe(
      map(([projectBreadcrumb, estimateBreadcrumb]) =>
        this.createBreadcrumbData(projectBreadcrumb, estimateBreadcrumb, route)
      ),
      take(1)
    );
    return result$;
  }

  private createBreadcrumbData(
    projectBreadcrumb: BreadcrumbData[],
    estimateBreadcrumb: BreadcrumbData[],
    route: ActivatedRouteSnapshot
  ) {
    const estimateNameBreadcrumb = estimateBreadcrumb[0];
    const breakdownType = route.queryParamMap.get('type');

    let quotationName;
    switch (breakdownType) {
      case BreakdownType.WorkBreakdown2:
        quotationName = this.translocoService.translate(`${featureScopeName}.quotation.quotationBySystem`);
        break;
      default:
        quotationName = this.translocoService.translate(`${featureScopeName}.quotation.quotationByArea`);
        break;
    }

    const breadcrumbData: BreadcrumbData[] = [
      ...projectBreadcrumb,
      ...estimateBreadcrumb,
      {
        name: this.translocoService.translate(`${featureScopeName}.quotation.finalPricing`),
        path: this.finalPricingPath,
        parentUrl: estimateNameBreadcrumb.path,
      },
      {
        name: quotationName,
        parentUrl: this.finalPricingPath,
      },
    ];

    return breadcrumbData;
  }
}
