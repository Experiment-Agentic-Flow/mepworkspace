import { Injectable, Inject } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { TRANSLOCO_SCOPE, TranslocoService, ProviderScope } from "@ngneat/transloco";
import { Observable, combineLatest } from "rxjs";
import { map, switchMapTo } from "rxjs/operators";
import { ProjectNameBreadcrumbResolver } from "@hcworkspace/shared/platform/projects/feature";
import { EstimateNameBreadcrumbResolver } from "@hcworkspace/shared/estimating/estimates/data-access";
import { scopeName } from "../transloco.scope";

@Injectable({
    providedIn: 'any',
})
export class SummaryBreadcrumbResolver implements Resolve<BreadcrumbData[]>
{
    breadcrumbsData: BreadcrumbData[] = [];
    constructor(
        private projectResolver: ProjectNameBreadcrumbResolver,
        private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
        private translocoService: TranslocoService,
        @Inject(TRANSLOCO_SCOPE) private scopes: ProviderScope[]
    ) {
    }

    resolve(route: ActivatedRouteSnapshot) {
        const result$ = combineLatest([
            this.projectResolver.resolve(),
            this.estimateNameBreadCrumb.resolve()
        ]).pipe(
            map(([projectBreadcrumb, estimateBreadcrumb]) => {
                this.breadcrumbsData = [];
                this.breadcrumbsData.push(...projectBreadcrumb, ...estimateBreadcrumb);
            }),
            switchMapTo(
                this.translocoService.selectTranslate(route.data?.routeTranslationKey, {}, this.scopes.find(x => x.scope === scopeName))
            ),
            map(value => {
                debugger
                console.log(value);
                let lastBreadcrumb: BreadcrumbData = {
                    name: value,
                    path: route.routeConfig.path,
                };

                this.breadcrumbsData.push(lastBreadcrumb);
                
                return this.breadcrumbsData;
            })
        );

        return result$;
    }

}