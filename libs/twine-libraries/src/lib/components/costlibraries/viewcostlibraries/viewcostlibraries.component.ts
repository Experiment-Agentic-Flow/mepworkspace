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
    this.costLibraryFacade.allCostlibraries$.subscribe(results => {
      this.costLibraryCollection = <CostLibraryDto[]>results;
    });

    let onlineItem = new DropdownItem(LocalizationManager.getElementText("Enable Library Sharing"));
    onlineItem.key = VclMoreKeys.statusOnline;
    this.moreMenuItems.push(onlineItem);

    let offlineItem = new DropdownItem(LocalizationManager.getElementText("Disable Library Sharing"));
    offlineItem.key = VclMoreKeys.statusOffline;
    this.moreMenuItems.push(offlineItem);

    let deleteItem = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
    deleteItem.key = MoreKeys.Delete;
    this.moreMenuItems.push(deleteItem);
  }

  ngOnDestroy() { }

  getMoreItems(costLibrary: CostLibraryDto): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (costLibrary.isOnline) {
      const offline = this.moreMenuItems.firstOrDefault(mmi => mmi.key === VclMoreKeys.statusOffline);
      available.push(offline)
    } else {
      const online = this.moreMenuItems.firstOrDefault(mmi => mmi.key === VclMoreKeys.statusOnline);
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
    if (key == VclMoreKeys.statusOnline || key == VclMoreKeys.statusOffline) {
      costLibrary.isOnline = !costLibrary.isOnline;

      var cdto = { "id": costLibrary.id, "IsOnline": costLibrary.isOnline };

      const patch = new JsonPatch();
      patch.replace("isOnline", cdto.IsOnline);

      this.costLibraryFacade.updateCostLibrary(cdto.id, patch);
    }
  }
}

enum VclMoreKeys{
  statusOnline = "Enable Library Sharing",
  statusOffline = "Disable Library Sharing"
}