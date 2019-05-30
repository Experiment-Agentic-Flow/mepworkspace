import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { CostLibrariesFacade, CostLibraryDto } from '@hcworkspace/twine-persist';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  costLibrary: CostLibraryDto;
  newCostLibraries$;
  moreMenuItems: DropdownItem[] = [];
  costLibraryCollection: CostLibraryDto[];

  constructor(private costLibraryFacade: CostLibrariesFacade) {
    this.costLibraryFacade.allCostlibraries$.subscribe(results => {
      this.costLibraryCollection = <CostLibraryDto[]>results;
    });
  }

  ngOnInit() {
    this.newCostLibraries$ = this.costLibraryFacade.allCostlibraries$;
    this.costLibraryFacade.loadAll();

    let onlineItem = new DropdownItem(LocalizationManager.getElementText("Disable Library Sharing"));
    onlineItem.key = MoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(LocalizationManager.getElementText("Enable Library Sharing"));
    offlineItem.key = MoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
  }

  ngOnDestroy() { }

  getMoreItems(costLibrary: CostLibraryDto): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (costLibrary.IsOnline) {
      const statusEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.statusOnline);
      const offline = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.statusOffline);
      available.push(statusEntry)
    } else {
      const online = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.statusOffline);
      available.push(online)
    }
    const deleteItem = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteItem)
    return available;
  }

  moreClicked(key: string, costLibrary: CostLibraryDto) {
    if (key == 'delete') {
      this.costLibraryFacade.deleteCostLibrary(costLibrary.id);
    }
    if (key == MoreKeys.statusOnline || key == MoreKeys.statusOffline) {
      costLibrary.IsOnline = !costLibrary.IsOnline;

      var cdto = { "id": costLibrary.id, "isOnline": costLibrary.IsOnline };

      const patch = new JsonPatch();
      patch.replace("IsOnline", cdto.isOnline);

      this.costLibraryFacade.updateCostLibrary(cdto.id, patch);
    }
  }
}
