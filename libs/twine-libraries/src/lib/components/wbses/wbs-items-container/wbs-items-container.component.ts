import { Component, OnInit, Input, EventEmitter, AfterViewChecked, Output, SimpleChanges } from '@angular/core';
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
  levelGroup: HierarchyLevels[] = [];
  public hierarchyLevelsGroupObj: HierarchyLevels;
  levels: HierarchyLevels[] = [];

  @Input() hierarchyLevelsApplied: number;
  @Input() wbsHierarchies;

  constructor() {
    this.description = new TextInputLogic();
  }

  ngOnInit() {
    const moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    this.levels = this.createInitalWbsLevels();

    const hierarchyLevelsGroupObj = new HierarchyLevels();
    hierarchyLevelsGroupObj.childrenLevels = this.levels;

    this.levelGroup.push(hierarchyLevelsGroupObj);
  }

  createInitalWbsLevels(): HierarchyLevels[] {
    const wbsLevels = [];
    let hierarchyInitalLevel = new HierarchyLevels();
    hierarchyInitalLevel.id = 1;
    hierarchyInitalLevel.name = new TextInputLogic();
    hierarchyInitalLevel.name.value = this.wbsHierarchies.map(i => i.name)[0];
    wbsLevels.push(hierarchyInitalLevel);
    return wbsLevels;
  }

  childLevelsEventHander($event) {
    this.levels = this.childWbsLevels();

    const hierarchyLevelsGroupObj = new HierarchyLevels();
    hierarchyLevelsGroupObj.childrenLevels = this.levels;

    this.levelGroup.push(hierarchyLevelsGroupObj);
  }

  childWbsLevels(): HierarchyLevels[] {
    const childWbsLevels = [];
    let hierarchyChildLevels = new HierarchyLevels();
    hierarchyChildLevels.id = 2;
    hierarchyChildLevels.name = new TextInputLogic();
    hierarchyChildLevels.name.value = this.wbsHierarchies.map(i => i.name)[1];
    childWbsLevels.push(hierarchyChildLevels);
    return childWbsLevels;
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
      let hierarchyInitalLevel = new HierarchyLevels();
      hierarchyInitalLevel.id = 3;
      hierarchyInitalLevel.name = new TextInputLogic();
      hierarchyInitalLevel.name.value = this.wbsHierarchies.map(i => i.name)[0];

      this.levels = [];
      this.levels.push(hierarchyInitalLevel);

      const hierarchyLevelsGroupObj = new HierarchyLevels();
      hierarchyLevelsGroupObj.childrenLevels = this.levels;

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

export class HierarchyLevels {
  id: number;
  name: TextInputLogic;
  label: string;
  childrenLevels: HierarchyLevel[] = [];
  code: string;
}
