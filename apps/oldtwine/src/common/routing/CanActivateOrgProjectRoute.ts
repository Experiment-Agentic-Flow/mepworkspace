import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router'
import { CanActivateOrgRoute } from '../../common/routing/CanActivateOrgRoute'

@Injectable({ providedIn: "root" })
export class CanActivateOrgProjectRoute extends CanActivateOrgRoute {
    
    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {

        if (super.canActivate(route, state)) {
            var projectId = route.paramMap.get("projectId");
            if (projectId != null && projectId.isInt())
                return true;
        }
        
        return false;        
    }
}