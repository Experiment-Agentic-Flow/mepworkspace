import { Component, OnInit, Input, AfterViewChecked } from '@angular/core';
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

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss']
})
export class WbsItemsContainerComponent implements OnInit, AfterViewChecked {
  @Input() wbsHierarchies;
  @Input() level: WbsVM;
  @Input() allLevels: WbsVM[];

  // Object to assign wbs children to collection
  public hierarchyLevelsGroupObj: WbsVM;
  public focusHelper = new FocusHelper();
  public added: boolean = false;

  // wbs type table data
  wbsTypeData: any;
  moreMenuItems: DropdownItem[] = [];
  // wbs items collections
  levels: WbsVM[] = [];
  levelGroup: WbsVM[] = [];
  deleteText: string = '';
  wbsCollection: WbsVM[] = [];

  constructor(private wbsItemsFacade: WbsItemsFacade, private readonly _snackbarService: SnackbarService) {}

  ngOnInit() {
    const moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  childLevelsEventHander($event) {
    if (this.isDisabled || this.level.wbsHasError) return;

    let hierarchy = this.wbsHierarchies[this.level.levelNo];
    let hierarchyInitalLevel = new WbsVM();
    hierarchyInitalLevel.wbsType = hierarchy;
    hierarchyInitalLevel.levelNo = this.level.levelNo + 1;
    hierarchyInitalLevel.parentWorkBreakDownId = this.level.id;
    hierarchyInitalLevel.workBreakDownTypeId = hierarchy.id;
    this.level.childrenLevels.push(hierarchyInitalLevel);
    this.allLevels.push(hierarchyInitalLevel);
    this.scrollToBottom();
    setTimeout(() => {
      hierarchyInitalLevel.codeInput.input.nativeElement.focus();
    });
  }

  private scrollToBottom() {
    // Scroll to div's bottom
    const elem = document.getElementById('wbs-item-row-container') as HTMLElement;
    elem.scrollTop = elem.scrollHeight;
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo - 1;
    return indexLevelNo * 6;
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

  moreClicked(key: string) {
    if (key == 'delete') {
      if (this.added) {
        this.deleteWbs(this.level);
      } else {
        this.showDeletePopup(this.level);
      }
    }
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

  get isDisabled(): boolean {
    if (this.level.isNewParentWbs) {
      return false;
    } else {
      return this.allLevels.any(level => level.id !== this.level.id && level.wbsHasError);
    }
  }
}
