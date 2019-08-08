import { Component, OnInit, Input, AfterViewChecked, SimpleChanges } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import 'rxjs/add/operator/map';
import { WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss']
})
export class WbsItemsContainerComponent implements OnInit, AfterViewChecked {
  // To find child wbs collection
  @Input() childInputLevels: WbsVM[];
  @Input() hierarchyLevelsApplied: number;
  @Input() isNewLevel: Boolean;
  // wbs hierarchies
  @Input() wbsHierarchies;
  // wbs type table
  @Input() wbsType;

  public description: TextInputLogic;
  // Object to assign wbs children to collection
 public hierarchyLevelsGroupObj: WbsVM;
  public focusHelper = new FocusHelper();

  // wbs type table data
  wbsTypeData: any;
  moreMenuItems: DropdownItem[] = [];
  // wbs items collections
  levels: WbsVM[] = [];
  levelGroup: WbsVM[] = [];

  constructor() {
    this.description = new TextInputLogic();
  }

  ngOnInit() {
    const moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    if (!this.adding) {
      if (this.childInputLevels) {
        this.levels = this.childInputLevels;
      } else {
        this.levels = this.createInitalWbsLevels();
      }
    }

    let hierarchyInitalLevel = new WbsVM();
    hierarchyInitalLevel.levelNo = 1;
    hierarchyInitalLevel.name = this.wbsHierarchies.map(i => i.name)[0];
    const hierarchyLevelsGroupObj = new WbsVM();
    hierarchyLevelsGroupObj.childrenLevels = this.levels;

    this.levelGroup.push(hierarchyLevelsGroupObj);

    if (this.wbsType) {
      this.wbsTypeData = this.wbsType;
    }
  }

  createInitalWbsLevels(): WbsVM[] {
    const wbsLevels = [];
    let hierarchyInitalLevel = new WbsVM();
    hierarchyInitalLevel.levelNo = 1;
    hierarchyInitalLevel.name = this.wbsHierarchies.map(i => i.name)[0];
    this.focusHelper.requestFocusOnId('wbs-code-' + hierarchyInitalLevel.id);
    if (this.wbsType.id) {
      hierarchyInitalLevel.workBreakDownTypeId = this.wbsType.id;
    }
    wbsLevels.push(hierarchyInitalLevel);
    return wbsLevels;
  }

  addLevelOne() {
    var isNewRowExists = this.levels.find(x => x.isNewParentWbs);
    if (isNewRowExists) return;

    let wbsLevelOne = this.createInitalWbsLevels();
    let newWbsObj = new WbsVM();
    this.levels.push(wbsLevelOne[0]);
    this.scrollToBottom();
    this.focusHelper.requestFocusOnId('wbs-code-' + newWbsObj.id);
  }

  childLevelsEventHander($event, level: WbsVM) {
    let hierarchyName = this.wbsHierarchies.map(i => i.name)[level.levelNo];

    let hierarchyInitalLevel = new WbsVM();
    hierarchyInitalLevel.name = hierarchyName;
    hierarchyInitalLevel.levelNo = level.levelNo + 1;
    hierarchyInitalLevel.parentWorkBreakDownId = level.id;
    level.childrenLevels.push(hierarchyInitalLevel);
    this.scrollToBottom();
    this.focusHelper.requestFocusOnId('wbs-code-' + hierarchyInitalLevel.id);
  }

  childWbsLevels(): WbsVM[] {
    const childWbsLevels = [];
    let hierarchyChildLevels = new WbsVM();
    hierarchyChildLevels.name = this.wbsHierarchies.map(i => i.name)[1];
    childWbsLevels.push(hierarchyChildLevels);
    return childWbsLevels;
  }

  private scrollToBottom() {
    // Scroll to div's bottom
    const elem = document.getElementById('wbs-item-row-container') as HTMLElement;
    elem.scrollTop = elem.scrollHeight;
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  // Its first call is before ngOnInit's
  ngOnChanges(changes: SimpleChanges) {
    if (changes) {
      if (this.isNewLevel) this.addLevel();
    }
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo + 1;
    return indexLevelNo * 10;
  }

  addLevel() {
    if (!this.adding) {
      let hierarchyInitalLevel = new WbsVM();
      hierarchyInitalLevel.name = this.wbsHierarchies.map(i => i.name)[0];

      this.levels = [];
      this.levels.push(hierarchyInitalLevel);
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
    return this.levels && this.levels.any(r => r.isNewParentWbs);
  }

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 280 + 'px';
  }
}
