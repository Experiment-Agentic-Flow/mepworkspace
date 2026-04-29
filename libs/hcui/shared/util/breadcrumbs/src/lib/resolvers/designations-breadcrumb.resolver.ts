import { Injectable } from '@angular/core';
import { take, map } from 'rxjs/operators';
import { ActivatedRouteSnapshot } from '@angular/router';
import { combineLatest } from 'rxjs';
import { MainPageBreadcrumbResolver } from './main-page-breadcrumb.resolver';
import { EstimateNameBreadcrumbResolver } from './estimate-name-breadcrumb.resolver';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class DesignationsBreadcrumbResolver {
  constructor(
    private projectResolver: MainPageBreadcrumbResolver,
    private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
    private translocoService: TranslocoService,
  ) {}

  private readonly designationsPath = '/designations';

  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([this.projectResolver.resolve(route), this.estimateNameBreadCrumb.resolve()]).pipe(
      map(([projectBreadcrumb, estimateBreadcrumb]) =>
        this.createBreadcrumbData(projectBreadcrumb, estimateBreadcrumb)
      ),
      take(1)
    );
    return result$;
  }

  private createBreadcrumbData(projectBreadcrumb: BreadcrumbData[], estimateBreadcrumb: BreadcrumbData[]) {
    const breadcrumbData: BreadcrumbData[] = [
      ...projectBreadcrumb,
      ...estimateBreadcrumb,
      {
        name: this.translocoService.translate(`${featureScopeName}.designations`),
        parentUrl: this.designationsPath,
      },
    ];

    return breadcrumbData;
  }
}
