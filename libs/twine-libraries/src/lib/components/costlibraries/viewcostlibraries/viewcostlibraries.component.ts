import { Component, OnInit, OnDestroy } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { CostLibrariesFacade, CostLibraryDto } from '@hcworkspace/twine-persist';
import { CostLibraryCreationComponentConsts } from '../create/create.component';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy{
  newCostLibraries$;
  moreItems: DropdownItem[] = [];

  constructor(private costLibraryFacade: CostLibrariesFacade) {}

  ngOnInit() {
    if (!this.costLibraryFacade.realService){
      this.newCostLibraries$ = localStorage.getItem(CostLibraryCreationComponentConsts.key);
    }
    else{
      this.newCostLibraries$ = this.costLibraryFacade.allCostlibraries$;
      this.costLibraryFacade.loadAll();
    }

    let moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  ngOnDestroy() {
    if (!this.costLibraryFacade.realService)
      localStorage.removeItem(CostLibraryCreationComponentConsts.key);
  }

  moreClicked(key: string, costLibrary: CostLibraryDto) {
    if (key == 'delete') {
      this.costLibraryFacade.deleteCostLibrary(costLibrary.id);
    }
  }
}
