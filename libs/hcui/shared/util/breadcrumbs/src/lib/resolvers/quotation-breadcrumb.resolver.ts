import { Injectable } from '@angular/core';
import { take, map } from 'rxjs/operators';
import { ActivatedRouteSnapshot } from '@angular/router';
import { combineLatest } from 'rxjs';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class QuotationBreadcrumbResolver {
  constructor(
    private projectResolver: MainPageBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
    private translocoService: TranslocoService
  ) {}
  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([this.projectResolver.resolve(route), this.estimateNameBreadCrumb.resolve()]).pipe(
      map(([projectBreadcrumb, estimateBreadcrumb]) =>
        this.createBreadcrumbsData(projectBreadcrumb, estimateBreadcrumb)
      ),
      take(1)
    );
    return result$;
  }

  private createBreadcrumbsData(projectBreadcrumb: BreadcrumbData[], estimateBreadcrumb: BreadcrumbData[]) {
    const estimateNameBreadcrumb = estimateBreadcrumb[0];
    const breadcrumbsData: BreadcrumbData[] = [
      ...projectBreadcrumb,
      ...estimateBreadcrumb,
      {
        name: this.translocoService.translate(`${featureScopeName}.quotation.finalPricing`),
        path: '/estimate-closeout/final-pricing',
        parentUrl: estimateNameBreadcrumb.path,
      },
      {
        name: this.translocoService.translate(`${featureScopeName}.quotation.quotationByArea`),
        parentUrl: '/estimate-closeout/final-pricing',
      },
    ];

    return breadcrumbsData;
  }
}
