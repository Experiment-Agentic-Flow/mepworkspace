import { Injectable } from '@angular/core';
import { take, map } from 'rxjs/operators';
import { ActivatedRouteSnapshot } from '@angular/router';
import { combineLatest } from 'rxjs';
import { MainPageBreadcrumbResolver, EstimateNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@jsverse/transloco';
import { BidBreakdownFacade } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownViewBreadcrumbResolver {
  constructor(
    private projectResolver: MainPageBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
    private translocoService: TranslocoService,
    private bidBreakdownFacade: BidBreakdownFacade
  ) {}

  private readonly bidBreakdownsPath = '/bid-breakdowns';

  resolve(route: ActivatedRouteSnapshot) {
    const selectedBidBreakdown = this.bidBreakdownFacade.selectedBidBreakdown();
    
    const result$ = combineLatest([
      this.projectResolver.resolve(route), 
      this.estimateNameBreadCrumb.resolve()
    ]).pipe(
      map(([projectBreadcrumb, estimateBreadcrumb]) =>
        this.createBreadcrumbData(projectBreadcrumb, estimateBreadcrumb, selectedBidBreakdown)
      ),
      take(1)
    );
    
    return result$;
  }

  private createBreadcrumbData(
    projectBreadcrumb: BreadcrumbData[], 
    estimateBreadcrumb: BreadcrumbData[],
    selectedBidBreakdown: any
  ) {
    const breadcrumbData: BreadcrumbData[] = [
      ...projectBreadcrumb,
      ...estimateBreadcrumb,
      {
        name: this.translocoService.translate(`${featureScopeName}.bidBreakdowns`),
        path: this.bidBreakdownsPath,
      },
    ];

    if (selectedBidBreakdown?.name) {
      breadcrumbData.push({
        name: selectedBidBreakdown.name,
        parentUrl: this.bidBreakdownsPath,
      });
    }

    return breadcrumbData;
  }
}
