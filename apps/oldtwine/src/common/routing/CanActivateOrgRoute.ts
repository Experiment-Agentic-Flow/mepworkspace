import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot } from '@angular/router'

@Injectable({ providedIn: "root" })
export class CanActivateOrgRoute implements CanActivate {
    
    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {

        var organizationId = route.paramMap.get("organizationId");
        if (organizationId != null && organizationId.isGuid()) {
            return true;
        }
        
        return false;        
    }
}