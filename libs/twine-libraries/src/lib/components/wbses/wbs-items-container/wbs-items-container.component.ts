import { Component, OnInit, Input, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import 'rxjs/add/operator/map';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType, SnackbarEntryMessageType } from '../../../common/snackbar/SnackbarEntry';
import { WbsItemsFacade } from '@hcworkspace/twine-persist';

@Component({
  selector: 'wbs-items-container',
  templateUrl: './wbs-items-container.component.html',
  styleUrls: ['./wbs-items-container.component.scss']
})
export class WbsItemsContainerComponent implements OnInit {
  @Input() wbsHierarchies;
  @Input() level: EditingWbsRow;
  @Input() allLevels: EditingWbsRow[];
  @Output() wbsLevelDeleted = new EventEmitter<EditingWbsRow>();
  @ViewChild('deleteInput', { static: false }) deleteInput: ElementRef;

  // wbs type table data
  moreMenuItems: DropdownItem[] = [];
  deleteText: string = '';
  childContainerClass: string = 'collapse';
  isDeleteConfirmationOpen: boolean = false;
  deleteLevels:EditingWbsRow[] = [];

  constructor(private wbsItemsFacade: WbsItemsFacade, private readonly _snackbarService: SnackbarService) {}

  ngOnInit() {
    const moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  childLevelsEventHander($event) {
    if (this.isDisabled || this.level.wbsHasError) return;

    let hierarchy = this.wbsHierarchies[this.level.levelNo];
    let wbsVM = new WbsVM();
    wbsVM.wbsType = hierarchy;
    wbsVM.parentWorkBreakDownId = this.level.wbs.id;
    wbsVM.parent = this.level.wbs;
    wbsVM.workBreakDownTypeId = hierarchy.id;

    let wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
    wbsRow.editingWbsRowParent = this.level;
    wbsRow.levelNo = this.level.levelNo + 1;
    this.level.children.push(wbsRow);
    this.allLevels.push(wbsRow);

    if (!this.level.isExpanded) {
      this.onExpandOrCollapse(wbsRow);
    } else {
      setTimeout(() => {
        wbsRow.codeInput.input.nativeElement.focus();
      });
    }
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo - 1;
    return indexLevelNo * 6;
  }

  private wbsDeleted(wbs: EditingWbsRow) {
    this.wbsLevelDeleted.emit(wbs);
  }

  onWbsLevelDeleted(wbs: EditingWbsRow) {
    this.level.children.remove(wbs);
    this.allLevels.remove(wbs);
  }

  moreClicked(key: string) {
    if (key == 'delete') {
      if (this.level.isNewParentWbs) {
        this.deleteWbs();
      } else {
        this.showDeletePopup();
      }
    }
  }

  private _keyCantDeleteModal: string = '#cantDeleteModal';

  //To display popup
  showDeletePopup() {
    this._keyCantDeleteModal = '#cantDeleteModal';
    this._keyCantDeleteModal = this._keyCantDeleteModal + this.level.wbs.id;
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
  deleteWbs() {
    if (this.level.isNewParentWbs) {
      this.wbsDeleted(this.level);
      return;
    }

    if (this.deleteText.toLowerCase() == 'delete') {
      this.deleteLevels = [this.level];
      this.getLevelsForDeletion(this.level);
      this.deleteLevels.forEach(r => this.wbsItemsFacade.deleteWbsItem(r.wbs.id));
      this.wbsDeleted(this.level);
    }

    this.hideDeletePopup();
    this.showSnackbar('WbsItemsContainerComponent_WbsDeleted', [], SnackbarEntryActionType.None, undefined);
  }

  getLevelsForDeletion(level: EditingWbsRow) {
    if (level.children != null && level.children.length > 0) {
      this.deleteLevels = [...level.children, ...this.deleteLevels];
      for (let childLevel of level.children) {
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
      return this.allLevels.any(level => level.wbs.id !== this.level.wbs.id && (level.isNewParentWbs || level.wbsHasError));
    }
  }

  onExpandOrCollapse(focusLevel?: EditingWbsRow) {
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

  childrenHasError(level: EditingWbsRow): boolean {
    if (level.wbsHasError) {
      return true;
    }

    if (level.children != null && level.children.length > 0) {
      for (let childLevel of level.children) {
        if (this.childrenHasError(childLevel)) {
          return true;
        }
      }
    }

    return false;
  }
}
