import { Injectable, Inject } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { TRANSLOCO_SCOPE, TranslocoService, ProviderScope } from "@ngneat/transloco";
import { map, take } from "rxjs/operators";
import { scopeName } from "../transloco.scope";

@Injectable({
    providedIn: 'any',
})
export class PricingBreadcrumbResolver implements Resolve<BreadcrumbData[]>
{
    breadcrumbsData: BreadcrumbData[] = [];
    constructor(
        private translocoService: TranslocoService,
        @Inject(TRANSLOCO_SCOPE) private scopes: ProviderScope[]
    ) {
    }

    resolve(route: ActivatedRouteSnapshot) {
        const result$ = this.translocoService.selectTranslate(route.data?.routeTranslationKey, {}, this.scopes.find(x => x.scope === scopeName))
            .pipe(map((translatedValue) => {
                let pricingBreadCrumb: BreadcrumbData = {
                    name: translatedValue,
                    path: 'summary/pricing/pricing-results',
                };
                return [pricingBreadCrumb]
            }),
                take(1));

        return result$;
    }
}