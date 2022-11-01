import { ActivatedRouteSnapshot, Resolve } from "@angular/router";
import { Injectable } from '@angular/core';
import { take } from "rxjs/operators";
import { StateService } from "../application-services/state.service";
import { HcuiEstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";
import { combineLatest } from "rxjs";

export interface BreadcrumbData {
    name: string;
    path: string;
}

@Injectable({
    providedIn: 'root'
})
export class BreadcrumbRoutingResolverService implements Resolve<any> {
    breadcrumbsData: BreadcrumbData[] = [];
    resolve(route: ActivatedRouteSnapshot): any {
        combineLatest([
            this.estimateStateService.selectedProject$,
            this.estimatesFacade.selectedEstimate$
        ]).pipe(take(1)).subscribe(([selectedProject, selectedEstimate]) => {
            this.breadcrumbsData = [];
            const projectBreadCrumb = {
                name: 'Projects',
                path: '/projects'
            };
            const projectNameBreadCrumb = {
                name: selectedProject.name,
                path: `${selectedProject.id}/estimates`
            };
            this.breadcrumbsData.push(projectBreadCrumb, projectNameBreadCrumb);

            if(!route.routeConfig.path.includes('estimates')){
                const estimatesBreadCrumb = {
                    name: `${selectedEstimate.name}`,
                    path: `${selectedProject.id}/estimates`
                };
                this.breadcrumbsData.push(estimatesBreadCrumb);
            }
        })

        return this.breadcrumbsData;
    }
    constructor(private estimateStateService: StateService, private estimatesFacade: HcuiEstimatesFacade,) { }
}
