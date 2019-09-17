import { Component, OnInit, Input, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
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
export class WbsItemsContainerComponent implements OnInit {
  @Input() wbsHierarchies;
  @Input() level: WbsVM;
  @Input() allLevels: WbsVM[];
  @Output() wbsLevelDeleted = new EventEmitter<WbsVM>();
  @ViewChild('deleteInput', { static: false }) deleteInput: ElementRef;

  // Object to assign wbs children to collection
  public hierarchyLevelsGroupObj: WbsVM;
  public focusHelper = new FocusHelper();

  // wbs type table data
  wbsTypeData: any;
  moreMenuItems: DropdownItem[] = [];
  deleteText: string = '';
  wbsCollection: WbsVM[] = [];
  childContainerClass: string = 'collapse';
  deleteLevels: WbsVM[];
  isDeleteConfirmationOpen: boolean = false;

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

    if (!this.level.isExpanded) {
      this.onExpandOrCollapse(hierarchyInitalLevel);
    } else {
      setTimeout(() => {
        hierarchyInitalLevel.codeInput.input.nativeElement.focus();
      });
    }
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo - 1;
    return indexLevelNo * 6;
  }

  private wbsDeleted(wbs: WbsVM) {
    this.wbsLevelDeleted.emit(wbs);
  }

  onWbsLevelDeleted(wbs: WbsVM) {
    this.level.childrenLevels.remove(wbs);
    this.allLevels.remove(wbs);
  }

  moreClicked(key: string) {
    if (key == 'delete') {
      if (this.level.isNewParentWbs) {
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
    this.isDeleteConfirmationOpen = true;
    $(this._keyCantDeleteModal).show();
    setTimeout(() => {
      if (this.deleteInput) {
        this.deleteInput.nativeElement.focus();
      }
    });
  }

  //To hide delete popup
  hideDeletePopup() {
    this.isDeleteConfirmationOpen = false;
    $(this._keyCantDeleteModal).hide();
    this.value = '';
  }

  //Deleting Wbs item
  deleteWbs(wbs: WbsVM) {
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
    for (let i = 0; i < this.allLevels.length; i++) {
      if (id === this.allLevels[i].id) {
        wbs.pendingDelete = false;
        wbs = this.allLevels[i];
        console.log(wbs);

        if (this.deleteText.toLowerCase() == 'delete') {
          this.deleteLevels = [this.level];
          this.getLevelsForDeletion(this.level);
          this.deleteLevels.forEach(r => this.wbsItemsFacade.deleteWbsItem(r.id));
        }
        this.wbsDeleted(wbs);
      }
    }
    this.hideDeletePopup();
    this.showSnackbar('WbsItemsContainerComponent_WbsDeleted', [], SnackbarEntryActionType.None, undefined);
  }

  getLevelsForDeletion(level: WbsVM) {
    if (level.childrenLevels != null && level.childrenLevels.length > 0) {
      this.deleteLevels = [...level.childrenLevels, ...this.deleteLevels];
      for (let childLevel of level.childrenLevels) {
        this.getLevelsForDeletion(childLevel);
      }
    }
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

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 280 + 'px';
  }

  get isDisabled(): boolean {
    if (this.level.isNewParentWbs) {
      return false;
    } else {
      return this.allLevels.any(level => level.id !== this.level.id && (level.isNewParentWbs || level.wbsHasError));
    }
  }

  onExpandOrCollapse(focusLevel?: WbsVM) {
    if (this.level.isExpanded) {
      if (this.childrenHasError(this.level)) return;
    }

    this.level.isExpanded = !this.level.isExpanded;
    this.childContainerClass = 'collapsing';

    setTimeout(() => {
      this.childContainerClass = `collapse ${this.level.isExpanded ? 'show' : ''}`;

      if (focusLevel) {
        focusLevel.codeInput.input.nativeElement.focus();
      }
    }, 100);
  }

  childrenHasError(level: WbsVM): boolean {
    if (level.wbsHasError) {
      return true;
    }

    if (level.childrenLevels != null && level.childrenLevels.length > 0) {
      for (let childLevel of level.childrenLevels) {
        if (this.childrenHasError(childLevel)) {
          return true;
        }
      }
    }

    return false;
  }
}
