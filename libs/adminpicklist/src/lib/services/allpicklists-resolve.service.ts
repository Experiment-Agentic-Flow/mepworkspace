import { PickListViewModel, ItemService } from '@hcworkspace/persist';
import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AllpicklistsResolveService implements Resolve<PickListViewModel[]> { 

  constructor(private itemService: ItemService) { }

  resolve() {
    return this.itemService.getSeedPicklists();
  }
}
