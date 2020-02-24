import { ActivatedRouteSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ItemService } from '@hcworkspace/persist';
import { SystemViewModel } from '@hcworkspace/data-models/estimate-models';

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
