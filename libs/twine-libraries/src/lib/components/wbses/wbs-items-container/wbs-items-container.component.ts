import {
  Component,
  OnInit,
  Input,
  EventEmitter,
  AfterViewChecked,
  Output,
  ChangeDetectorRef,
  SimpleChanges
} from '@angular/core';
import { SystemwbsesFacade, CostCenter } from '@hcworkspace/twine-persist';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { WbsTypeDto } from '../../../../../../../apps/twineui/src/app/dto/wbstype';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import 'rxjs/add/operator/map';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { ItemRow } from '../../costlibraries/ItemRowContainer/item-row';
import { ItemVM as Item } from 'apps/twineui/src/app/viewModel/item';
import { RowHelper, ItemRowService } from '../../../utils/row-helper/row-helper';
import { WbsVM as WbsItem, WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
import { LibraryDataVM } from 'apps/twineui/src/app/viewModel/librarydata';
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { ItemFormItemRowComponent } from '../../costlibraries/item-form-item-row/item-form-item-row.component';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../../common/snackbar/SnackbarEntry';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { CostDto } from 'apps/twineui/src/app/dto/cost';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { CostVM } from 'apps/twineui/src/app/viewModel/cost';
import { FieldUtils } from '../../../utils/fieldutils/fieldutils';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { HierarchyLevel } from '../../costlibraries/wbs-create/wbs-create.component';

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss']
})
export class WbsItemsContainerComponent implements OnInit, AfterViewChecked {
  moreMenuItems: DropdownItem[] = [];
  wbsData: WbsVM[] = [];
  public description: TextInputLogic;

  @Input() isNewLevel: Boolean;
  levelGroup: HierarchyLevelsGroup[] = [];

  constructor() {
    this.description = new TextInputLogic();
  }

  ngOnInit() {
    const moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    const initalLevels = this.createMockWbsLevels();

    const hierarchyLevelsGroupObj = new HierarchyLevelsGroup();
    hierarchyLevelsGroupObj.levels = initalLevels;

    this.levelGroup.push(hierarchyLevelsGroupObj);
  }

  createMockWbsLevels(): HierarchyLevel[] {
    const wbsLevels = [];
    let hierarchyMockLevel = new HierarchyLevel();
    hierarchyMockLevel.id = 1;
    hierarchyMockLevel.name = new TextInputLogic();
    hierarchyMockLevel.name.value = 'Division';
    wbsLevels.push(hierarchyMockLevel);

    hierarchyMockLevel = new HierarchyLevel();
    hierarchyMockLevel.id = 2;
    hierarchyMockLevel.name = new TextInputLogic();
    hierarchyMockLevel.name.value = 'Major';
    wbsLevels.push(hierarchyMockLevel);

    hierarchyMockLevel = new HierarchyLevel();
    hierarchyMockLevel.id = 3;
    hierarchyMockLevel.name = new TextInputLogic();
    hierarchyMockLevel.name.value = 'Minor';
    wbsLevels.push(hierarchyMockLevel);

    return wbsLevels;
  }

  ngAfterViewChecked() {}

  // Its first call is before ngOnInit's
  ngOnChanges(changes: SimpleChanges) {
    if (changes) {
      if (this.isNewLevel) this.addLevel();
    }
  }

  addLevel() {
    if (!this.adding) {
      const newWbsLevel = this.createMockWbsLevels();
      const hierarchyLevelsGroupObj = new HierarchyLevelsGroup();
      hierarchyLevelsGroupObj.levels = newWbsLevel;

      this.levelGroup.push(hierarchyLevelsGroupObj);
    }
  }
  moreClicked(key: string, wbs: WbsVM) {
    if (key == 'delete') {
      alert('TODO: delete wbs');
    }
    if (key == 'duplicate') {
      alert('TODO: duplicate wbs');
    }
  }

  get adding() {
    return this.wbsData && this.wbsData.any(r => r.isNewParentWbs);
  }

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 280 + 'px';
  }
}

export class HierarchyLevelsGroup {
  levels: HierarchyLevel[] = [];
  name: TextInputLogic;
  id: number;
  label: string;
}
