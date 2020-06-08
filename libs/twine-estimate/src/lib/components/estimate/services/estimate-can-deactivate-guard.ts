import { Injectable } from '@angular/core';
import { CanDeactivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { EstimateComponent } from '../estimate.component';

@Injectable({providedIn: 'root'})
export class EstimateCanDeactivateGuard implements CanDeactivate<EstimateComponent> {
    canDeactivate(component: EstimateComponent, route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

        //let url: string = state.url;
        //console.log('canDeactivate', url, component.viewHasBeenEdited);

        return component.canDeactivate();
    }
}