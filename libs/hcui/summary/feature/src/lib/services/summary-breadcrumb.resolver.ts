import { Injectable, Inject } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { TRANSLOCO_SCOPE, TranslocoService, ProviderScope } from "@ngneat/transloco";
import { combineLatest, zip } from "rxjs";
import { map, switchMap, take } from "rxjs/operators";
import { ProjectNameBreadcrumbResolver, EstimateNameBreadcrumbResolver } from '@hcworkspace/hcui/shared/util/breadcrumbs';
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
            this.projectResolver.resolve(route),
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
                //zip is used to wait until all observables from forEach have emitted a value, then emit all as an array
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
