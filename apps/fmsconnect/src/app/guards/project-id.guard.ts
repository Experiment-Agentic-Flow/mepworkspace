import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate } from '@angular/router';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';
import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';

@Injectable({
  providedIn: 'root',
})
/**
 * The purpose of this class is not to block the access to any route, but to
 * store the projectid passed in as an argument to the load url (when the app is called from the desktop app browser)
 */
export class ProjectIdGuard implements CanActivate {
  public window = window;
  constructor(private fmsconnectFacade: FmsconnectFacade){
    
  }
  
  canActivate(route: ActivatedRouteSnapshot): boolean {
    const { projectid: projectid } = route.queryParams;

    if (!projectid) {
      return true;
    }

    const explorerConfig: ExplorerConfig = {
      projectid: projectid,
      folderid: '',
    }

    this.fmsconnectFacade.setExplorerConfig(explorerConfig);

    return true;
  }
}
