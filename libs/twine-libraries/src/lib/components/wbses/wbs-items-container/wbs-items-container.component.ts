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
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import 'rxjs/add/operator/map';
import { WbsVM as WbsItem, WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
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
