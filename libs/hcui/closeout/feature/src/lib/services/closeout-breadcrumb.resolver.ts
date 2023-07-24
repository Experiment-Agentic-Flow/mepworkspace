import { Inject, Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { BreadcrumbData } from "@hcworkspace/hcui/shared/ui";
import { EstimateNameBreadcrumbResolver, ProjectNameBreadcrumbResolver } from "@hcworkspace/hcui/shared/util/breadcrumbs";
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from "@ngneat/transloco";
import { combineLatest, zip } from "rxjs";
import { map, switchMap, take } from "rxjs/operators";
import { scopeName as closeoutScopeName } from "../transloco.scope";

@Injectable({
    providedIn: 'any',
})
export class CloseoutBreadcrumbResolver implements Resolve<BreadcrumbData[]>
{
    breadcrumbsData: BreadcrumbData[] = [];
    private scopes: ProviderScope[];

    constructor(
        private projectResolver: ProjectNameBreadcrumbResolver,
        private estimateNameBreadCrumb: EstimateNameBreadcrumbResolver,
        private translocoService: TranslocoService,
        @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
    ) {
        this.scopes = scopes;
    }

    resolve(route: ActivatedRouteSnapshot) {
        let breadcrumbInformation: { key: string, path?: string, parentUrl?: string }[];

        const result$ = combineLatest([
            this.projectResolver.resolve(route),
            this.estimateNameBreadCrumb.resolve(),
        ]).pipe(
            take(1),
            map(([projectBreadcrumb, estimateBreadcrumb]) => {
                this.breadcrumbsData = [];
                this.breadcrumbsData.push(...projectBreadcrumb, ...estimateBreadcrumb);
            }),
            switchMap(() => {
                if (route.data?.routeTranslationKey) {
                    breadcrumbInformation = [
                        {
                            key: route.data?.routeTranslationKey,
                            path: route.routeConfig.path
                        }
                    ]
                }
                else {
                    switch (route?.fragment) {
                        case 'directLabor':
                            breadcrumbInformation = [
                                {
                                    key: 'labor',
                                    path: '/estimate-closeout/labor',
                                    parentUrl: '/estimate-closeout',
                                },
                                {
                                    key: 'directLabor',
                                },
                            ];
                            break;
                        case 'indirectLabor':
                            breadcrumbInformation = [
                                {
                                    key: 'labor',
                                    path: '/estimate-closeout/labor',
                                    parentUrl: '/estimate-closeout',
                                },
                                {
                                    key: 'indirectLabor',
                                },
                            ];
                            break;
                        case 'breakdownFactoring':
                            breadcrumbInformation = [
                                {
                                    key: 'labor',
                                    path: '/estimate-closeout/labor',
                                    parentUrl: '/estimate-closeout',
                                },
                                {
                                    key: 'breakdownFactoring',
                                },
                            ];
                            break;
                        default:
                            breadcrumbInformation = [
                                {
                                    key: 'labor',
                                    path: '/estimate-closeout/labor'
                                },
                            ];
                            break;
                    };
                }

                const keys = breadcrumbInformation?.map(b => b.key);
                let translatedKeys = [];
                keys.forEach((key) => {
                    translatedKeys.push(this.translocoService.selectTranslate(key, {}, this.scopes.find(x => x.scope === closeoutScopeName)).pipe(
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
                                parentUrl: breadcrumbInfo.parentUrl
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
