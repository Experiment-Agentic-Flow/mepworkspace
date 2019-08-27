import { Component, OnInit, Input, AfterViewChecked, SimpleChanges } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import 'rxjs/add/operator/map';
import { WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../../common/snackbar/SnackbarEntry';
import { WbsItemsFacade } from '@hcworkspace/twine-persist';
import { FocusHelper } from '../../../utils/focus-helper/focus-helper';
import { Guid } from 'guid-typescript';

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
  @Input() allInputLevels: WbsVM[];
  public description: TextInputLogic;
  // Object to assign wbs children to collection
  public hierarchyLevelsGroupObj: WbsVM;
  public focusHelper = new FocusHelper();
  public added: boolean = false;

  // wbs type table data
  wbsTypeData: any;
  moreMenuItems: DropdownItem[] = [];
  // wbs items collection
  public allWbses: WbsVM[];
  // wbs items collections
  levels: WbsVM[] = [];
  levelGroup: WbsVM[] = [];
  deleteText: string = '';
  wbsCollection: WbsVM[] = [];

  constructor(private wbsItemsFacade: WbsItemsFacade, private readonly _snackbarService: SnackbarService) {
    this.description = new TextInputLogic();

    this.wbsItemsFacade.loadAll();
    this.wbsItemsFacade.allWbsItems$.subscribe(results => {
      this.allWbses = results.map(dto => {
        const wbs = new WbsVM();
        wbs.loadFromDto(dto);
        return wbs;
      });
    });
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
    if (this.levels && this.levels.length > 0) {
      if (this.levels[0].levelNo === 1) {
        this.allInputLevels = this.levels;
      }
    }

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
    wbsLevels.push(hierarchyInitalLevel);
    return wbsLevels;
  }

  addLevelOne() {
    if (this.checkNewRowsAvailable(this.levels)) return;
    let wbsLevelOne = this.createInitalWbsLevels();
    let newWbsObj = new WbsVM();
    this.levels.push(wbsLevelOne[0]);
    this.scrollToBottom();
    this.focusHelper.requestFocusOnId('wbs-code-' + newWbsObj.id);
  }

  get disableExistingRows(): boolean {
    if(this.checkNewRowsAvailable(this.allInputLevels)){
      return true;
    } else {
      return false; 
    }    
  }

  checkNewRowsAvailable(childLevels: WbsVM[]): boolean {
    for (let i = 0; i < childLevels.length; i++) {
      let levelData = childLevels[i];
      if (levelData.isNewParentWbs) return true;
      if (levelData.childrenLevels.length > 0) {
        let isDataValid = this.checkNewRowsAvailable(levelData.childrenLevels);
        if (isDataValid) return true;
      }
    }
    return false;
  }

  childLevelsEventHander($event, level: WbsVM) {
    if (this.checkNewRowsAvailable(this.allInputLevels)) return;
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
    let indexLevelNo = levelNo - 1;
    return indexLevelNo * 5;
  }

  addLevel() {
    if (!this.adding) {
      let hierarchyInitalLevel = new WbsVM();
      hierarchyInitalLevel.name = this.wbsHierarchies.map(i => i.name)[0];
      this.levels = [];
      this.levels.push(hierarchyInitalLevel);
    }
  }

  public deleteWbs(wbs: WbsVM) {
    if (wbs.pendingDelete) {
      console.log('skipped deleting wbs item: ' + wbs.name);
      return;
    }
    if (wbs.isNewParentWbs) {
      wbs.pendingDelete = true;
      this.wbsDeleted(wbs);
      return;
    }
    const id = Object.throwIfUndefined(wbs.id);
    wbs.pendingDelete = true;
    for (let i = 0; i < this.levels.length; i++) {
      if (id === this.levels[i].id) {
        wbs.pendingDelete = false;
        wbs = this.levels[i];
        console.log(wbs);
        this.wbsItemsFacade.deleteWbsItem(id);
        this.wbsDeleted(wbs);
      }
    }
  }

  private wbsDeleted(wbs: WbsVM) {
    wbs.pendingDelete = false;
    this.levels.remove(wbs);
  }

  moreClicked(key: string, wbs: WbsVM) {
    if (key == 'delete') {
      if (this.added) {
        this.deleteWbs(wbs);
      } else {
        this.showDeletePopup(wbs);
      }
      console.log('check');
    }
  }

  isAdded(val: boolean) {
    this.added = val;
  }

  private _keyCantDeleteModal: string = '#cantDeleteModal';

  //To display popup
  showDeletePopup(wbs: WbsVM) {
    this._keyCantDeleteModal = '#cantDeleteModal';
    this._keyCantDeleteModal = this._keyCantDeleteModal + wbs.id;
    $(this._keyCantDeleteModal).show();
  }

  //To hide delete popup
  hideDeletePopup() {
    $(this._keyCantDeleteModal).hide();
    this.value = '';
  }

  //Deleting WbsType
  deleteWbsTypes(wbs: WbsVM) {
    if (wbs.pendingDelete) {
      console.log('skipped deleting wbs item: ' + wbs.name);
      return;
    }
    if (wbs.isNewParentWbs) {
      wbs.pendingDelete = true;
      this.wbsDeleted(wbs);
      return;
    }
    const id = Object.throwIfUndefined(wbs.id);
    wbs.pendingDelete = true;
    for (let i = 0; i < this.levels.length; i++) {
      if (id === this.levels[i].id) {
        wbs.pendingDelete = false;
        wbs = this.levels[i];
        console.log(wbs);
        this.wbsItemsFacade.deleteWbsItem(id);
        this.wbsDeleted(wbs);
      }
    }
    if (this.deleteText.toLowerCase() == 'delete') {
      this.wbsItemsFacade.deleteWbsItem(wbs.id);
      this.deleteText = '';
    }
    this.hideDeletePopup();
    this.showSnackbar('WbsItemsContainerComponent_WbsDeleted', [], SnackbarEntryActionType.None, undefined);
  }

  //Enable or disable delete button in the popup
  get deleteButtonDisabled() {
    // TODO: LOC
    if (this.value == 'delete') return false;
    else if (this.value! == 'delete' || this.hasValue || this.value.trim() == '') return true;
  }

  // To hold value from inputs
  get value() {
    return this.deleteText.toLowerCase();
  }
  set value(val: string) {
    this.deleteText = val;
  }

  get hasValue(): boolean {
    return this.value != undefined && this.value.length > 0;
  }

  // Also used as snackbar id
  static readonly constRouter = 'WBS Items';

  // Snackbar stuff
  public showSnackbar(messageId: string, messageArgs: string[], actionType: SnackbarEntryActionType, data: any) {
    this._snackbarService.show(
      WbsItemsContainerComponent.constRouter,
      SnackbarEntryMessageType.Success,
      LocalizationManager.getElementText(messageId, messageArgs),
      SnackbarEntryActionType.None
    );
  }

  get adding() {
    return this.levels && this.levels.any(r => r.isNewParentWbs);
  }

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 280 + 'px';
  }
}
