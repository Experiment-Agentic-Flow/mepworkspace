import { ActivatedRouteSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ItemService, SystemViewModel } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class SystemsResolverService implements Resolve<SystemViewModel[]> {

  constructor(private itemsService: ItemService) { }

  resolve(route: ActivatedRouteSnapshot) {
    const context = route.data['context'];
    return this.itemsService.getSystems(context);
  }

}
