import { Injectable, Inject } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { TRANSLOCO_SCOPE, TranslocoService, ProviderScope } from "@ngneat/transloco";
import { combineLatest, zip } from "rxjs";
import { map, switchMap, take } from "rxjs/operators";
import { ProjectNameBreadcrumbResolver } from "@hcworkspace/shared/platform/projects/feature";
import { EstimateNameBreadcrumbResolver } from "@hcworkspace/shared/estimating/estimates/data-access";
import { scopeName } from "../transloco.scope";
import cloneDeep from 'lodash/cloneDeep';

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
        let breadcrumbInformation: { key: string, path: string }[] = cloneDeep(route.data?.breadcrumbInformation);
        const keys = breadcrumbInformation?.map(b => b.key);

        const result$ = combineLatest([
            this.projectResolver.resolve(),
            this.estimateNameBreadCrumb.resolve()
        ]).pipe(
            take(1),
            map(([projectBreadcrumb, estimateBreadcrumb]) => {
                this.breadcrumbsData = [];
                this.breadcrumbsData.push(...projectBreadcrumb, ...estimateBreadcrumb);
            }),
            switchMap(() => {
                let translatedKeys = [];
                keys.forEach((key) => {
                    translatedKeys.push(this.translocoService.selectTranslate(key, {}, this.scopes.find(x => x.scope === scopeName)).pipe(
                        map((translatedValue) => {
                            return { key: key, translatedKey: translatedValue }
                        })
                    ))
                })
                return zip(...translatedKeys).pipe(
                    map((translatedKeys: { key: string, translatedKey: string }[]) => {
                        breadcrumbInformation.forEach(breadcrumbInfo => {
                            let breadcrumb: BreadcrumbData = {
                                name: translatedKeys.find(translated => translated.key == breadcrumbInfo.key).translatedKey,
                                path: breadcrumbInfo.path,
                            };
                            this.breadcrumbsData.push(breadcrumb);
                        })
                        return this.breadcrumbsData;
                    })
                );
            }
            ),
        );
        return result$;
    }
}