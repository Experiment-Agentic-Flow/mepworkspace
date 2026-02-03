import { inject, Injectable } from "@angular/core";
import { ActivatedRouteSnapshot } from "@angular/router";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { EstimateNameBreadcrumbResolver, MainPageBreadcrumbResolver } from "@hcworkspace/hcui/shared/util/breadcrumbs";
import { TranslocoService } from "@jsverse/transloco";
import { combineLatest } from "rxjs";
import { map, take } from "rxjs/operators";

@Injectable({
    providedIn: 'root',
})
export class BidBreakdownBreadcrumbResolver
{
    private readonly projectResolver = inject(MainPageBreadcrumbResolver);
    private readonly estimateNameBreadCrumb = inject(EstimateNameBreadcrumbResolver);
    private readonly translocoService = inject(TranslocoService);

    resolve(route: ActivatedRouteSnapshot) {
        const result$ = combineLatest([
            this.projectResolver.resolve(route),
            this.estimateNameBreadCrumb.resolve(),
        ]).pipe(
            take(1),
            map(([projectBreadcrumb, estimateBreadcrumb]) => {
                const breadcrumbsData: BreadcrumbData[] = [];
                breadcrumbsData.push(...projectBreadcrumb, ...estimateBreadcrumb);
                
                const bidBreakdownName = this.translocoService.translate('leftNavigation.bidBreakdown');
                breadcrumbsData.push({
                    name: bidBreakdownName,
                    path: undefined,
                    parentUrl: undefined
                });
                
                return breadcrumbsData;
            })
        );
        return result$;
    }
}
