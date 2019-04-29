import { Component, OnInit } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { CostlibrariesFacade, CostLibraryDto } from '@hcworkspace/twine-persist';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewcostlibrariesComponent implements OnInit {
  newCostLibraries$;
  moreItems: DropdownItem[] = [];

  constructor(private costLibrariesFacade: CostlibrariesFacade) {}

  ngOnInit() {
    this.newCostLibraries$ = this.costLibrariesFacade.allCostlibraries$;
    this.costLibrariesFacade.loadAllCostLibraries();

    let moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  moreClicked(key: string, costLibrary: CostLibraryDto) {
    if (key == 'delete') {
      this.costLibrariesFacade.deleteCostLibrary(costLibrary.id);
    }
  }
}
