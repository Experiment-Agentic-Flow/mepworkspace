import { SystemViewModel } from './../models/picklist.model';
import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { ItemService } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class PicklistEditorResolverService implements Resolve<SystemViewModel[]> {

  constructor(private itemsService: ItemService) { }

  resolve() {
    return this.itemsService.getSeedSystems();
  }

}
