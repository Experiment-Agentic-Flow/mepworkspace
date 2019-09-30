import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { WbsItemsFacade } from '@hcworkspace/twine-persist';
import { Key } from 'wijmo/wijmo';
import { Subscription } from 'rxjs';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';

@Component({
  selector: 'wbs-item-row',
  templateUrl: './wbs-item-row.component.html',
  styleUrls: ['./wbs-item-row.component.scss']
})
export class WbsItemRowComponent implements OnInit {
  @Input() moreMenuItems: DropdownItem[];
  @Input() hierarchies: any;
  @Input() isDisabled: boolean;
  // wbs type
  wbs: EditingWbsRow;
  @Input('wbs') set setWbs(value: EditingWbsRow) {
    if (value != null) {
      this.wbs = value;
      this.wbs.codeLogic.validateKey = () => this.validateKey();
      this.wbs.nameLogic.validateKey = () => this.validateKey();
      this.wbs.codeLogic.validateBlur = () => this.validateBlur();
      this.wbs.nameLogic.validateBlur = () => this.validateBlur();
    }
  }
  @Input() allWbses: EditingWbsRow[];

  @Output() onMoreMenu = new EventEmitter<string>();
  // childLevels to notify parent event (wbsItemsContainer)
  @Output() childLevels = new EventEmitter();
  @Output() onExpandOrCollapse = new EventEmitter();

  @Input('isDeleteConfirmationOpen')
  set setIsDeleteConfirmationOpen(value: boolean) {
    if (this.wbs && this.isDeleteConfirmationOpen && !value) {
      this.isDeleteConfirmationOpen = value;
    } else {
      this.isDeleteConfirmationOpen = value;
    }
  }

  @ViewChild('textCode', { static: false })
  set setTextCode(value: TextInputComponent) {
    if (this.wbs) {
      this.wbs.codeInput = value;
    }
  }
  @ViewChild('textDescription', { static: false })
  set setTextDescription(value: TextInputComponent) {
    if (this.wbs) {
      this.wbs.nameInput = value;
    }
  }
  @ViewChild('divWbsRow', { static: false }) divWbsRow: ElementRef;

  // wbs item object
  public units: MockUnits[] = [];
  public wbsDescriptionMaxLength = WbsDto.constraints.name.maxLength;
  public wbsDescriptionMinLength = WbsDto.constraints.name.minLength;
  public wbsCodeMaxLength = WbsDto.constraints.code.maxLength;
  public wbsCodeMinLength = WbsDto.constraints.code.maxLength;

  moreItems: DropdownItem[] = [];
  deleteText: string = '';
  enableOrDisableLevel: boolean = false;
  lastModified: Date;
  lastModifiedBy: string;
  rowSelected: boolean = false;
  isDeleteConfirmationOpen: boolean;

  constructor(private wbsItemsFacade: WbsItemsFacade) {
    // Mock units data
    let sampleUnits = new MockUnits();
    sampleUnits.name = 'Unit 1';
    this.units.push(sampleUnits);
    sampleUnits = new MockUnits();
    sampleUnits.name = 'Unit 2';
    this.units.push(sampleUnits);
  }

  ngOnInit() {
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];

    const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteEntry);

    return available;
  }

  moreClicked(key: string) {
    this.onMoreMenu.emit(key);
  }

  //Deleting wbs
  deleteWbsTypes() { }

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

  SaveOrUpdate(wbs: EditingWbsRow) {
    if (wbs.isNewParentWbs) {
      wbs.isCreateSave = true;
      this.wbsItemsFacade.createWbsItem(wbs.toWbsVM().toDto());
      let subscription = new Subscription();

      let createdObservable = this.wbsItemsFacade.getCreated$;
      subscription.add(
        createdObservable.subscribe(createdRecord => {
          if (createdRecord) {
            console.log('created id' + createdRecord.id);
            let wbs = this.allWbses.find(w => { return (w.code + w.name === createdRecord.code + createdRecord.name) });
            wbs.wbs.id = createdRecord.id.toString();
            wbs.codeLogic.setInitialValue(createdRecord.code);
            wbs.nameLogic.setInitialValue(createdRecord.name);
            wbs.isCreateSave = false;
            subscription.unsubscribe();
          }
        })
      );
    } else {
      this.applyChanges(wbs);
    }
  }

  applyChanges(wbs: EditingWbsRow) {
    const patch = new JsonPatch();

    if (this.wbs.codeLogic.dirty) {
      patch.replace('code', wbs.code);
    }

    if (this.wbs.nameLogic.dirty) {
      patch.replace('name', wbs.name);
    }

    if (patch.items.length > 0) {
      this.wbsItemsFacade.editWbsItem(wbs.toWbsVM().toDto(), patch);
    }
  }

  validateKey(): boolean {
    let wbs = this.hasDuplication();

    if (this.wbs.codeLogic.value != null && this.wbs.codeLogic.value.length > this.wbsCodeMaxLength) {
      if (wbs) {
        wbs.codeLogic.errorCode = wbs.nameLogic.errorCode = '';
      }

      this.wbs.codeLogic.errorCode = this.wbs.nameLogic.errorCode = '';
      this.wbs.codeLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.codeLogic.errorArgs = { maxLength: this.wbsCodeMaxLength };

      return false;
    }

    if (this.wbs.nameLogic.value != null) {
      if (this.wbs.nameLogic.value.length > this.wbsDescriptionMaxLength) {
        if (wbs) {
          wbs.codeLogic.errorCode = wbs.nameLogic.errorCode = '';
        }

        this.wbs.codeLogic.errorCode = this.wbs.nameLogic.errorCode = '';
        this.wbs.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.wbs.nameLogic.errorArgs = { maxLength: this.wbsDescriptionMaxLength };

        return false;
      }

      if (this.wbs.nameLogic.value.length < this.wbsDescriptionMinLength) {
        if (wbs) {
          wbs.codeLogic.errorCode = wbs.nameLogic.errorCode = '';
        }

        this.wbs.codeLogic.errorCode = this.wbs.nameLogic.errorCode = '';
        this.wbs.nameLogic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.wbs.nameLogic.errorArgs = { minLength: this.wbsDescriptionMinLength };

        return false;
      }
    }

    if (this.wbs.nameLogic.errorCode !== 'FieldDataError_WbsItemDescriptionAlreadyExists') {
      if (this.wbs.codeLogic.hasValue || this.wbs.nameLogic.hasValue) {
        this.wbs.nameLogic.errorCode = '';
      }
    }

    return true;
  }

  validateBlur(): boolean {
    if (this.isDisabled) {
      this.wbs.codeLogic.focused = false;
      this.wbs.nameLogic.focused = false;
      this.rowSelected = false;
      return true;
    }

    if (this.wbs.wbsHasError) {
      return true;
    }

    if ((this.wbs.codeLogic.hasValue || this.wbs.nameLogic.hasValue)) {
      let wbs = this.hasDuplication();
      return wbs == null || wbs.wbsHasError;
    }

    return true;
  }

  onFocus() {
    this.rowSelected = true;
  }

  onFocusOut() {
    this.rowSelected = false;
  }

  get toolTipWbsDescription() {
    return this.wbs.name || '';
  }

  get toolTipWbsCode() {
    return this.wbs.code || '';
  }

  get isNewRow(): boolean {
    return this.wbs == null || this.wbs.isNewParentWbs;
  }

  hasDuplication(): EditingWbsRow {
    let wbses: EditingWbsRow[];

    if (this.wbs.editingWbsRowParent != null) {
      wbses = this.wbs.editingWbsRowParent.children.filter(w => w.wbs.id !== null && w.wbs.id !== this.wbs.wbs.id);
    }
    else {
      wbses = this.allWbses.filter(w => w.editingWbsRowParent == null && w.wbs.id !== null && w.wbs.id !== this.wbs.wbs.id);
    }

    if (this.wbs.isDuplicated) {
      let wbs = wbses.find(w => w.isDuplicated);
      if (wbs) {
        if (this.checkDuplication(wbs)) {
          return wbs;
        }
      }
      else {
        this.wbs.isDuplicated = false;
      }
    }

    return wbses.find(w => this.checkDuplication(w));
  }

  checkDuplication(wbs: EditingWbsRow) {
    if (this.wbs.code === wbs.code) {
      if (this.wbs.code !== '') {
        this.wbs.isDuplicated = wbs.isDuplicated = true;
        this.wbs.codeLogic.errorCode = wbs.codeLogic.errorCode = 'FieldDataError_WbsItemCodeAlreadyExists';
        return true;
      }
      else {
        if (this.wbs.name === wbs.name) {
          this.wbs.isDuplicated = wbs.isDuplicated = true;
          this.wbs.nameLogic.errorCode = wbs.nameLogic.errorCode = 'FieldDataError_WbsItemDescriptionAlreadyExists';
          return true;
        }
      }
    }

    this.wbs.codeLogic.errorCode = wbs.codeLogic.errorCode = '';
    this.wbs.nameLogic.errorCode = wbs.nameLogic.errorCode = '';

    return false;
  }

  getBackgroundColor(levelNo: number): string {
    if (this.isNewRow || this.rowSelected || this.wbs.wbsHasError) {
      return 'white';
    } else {
      switch (levelNo) {
        case 1:
          return '#E0E0E0';
        case 2:
          return '#E5E5E5';
        case 3:
          return '#E8E8E8';
        case 4:
          return '#F0F0F0';
        case 5:
          return '#F5F5F5';
        case 6:
          return '#F8F8F8';
        case 7:
          return '#FFFFFF';
      }
    }
  }

  get borderBottom() {
    if (this.isNewRow) {
      return 'none';
    } else {
      return null;
    }
  }

  addChildLevels() {
    if (this.isNewRow || this.wbs.wbsHasError || this.isDisabled) return;

    this.childLevels.emit();
  }

  onTabAddChildLevel(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.addChildLevels();
    }
  }

  onExpandOrCollapseClick() {
    this.onExpandOrCollapse.emit();
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo + 1;
    return indexLevelNo * 6;
  }

  rowFocusOut(event: FocusEvent) {
    let relatedTarget = (event.relatedTarget as HTMLElement);

    if ((relatedTarget == null || (relatedTarget !== this.wbs.codeInput.input.nativeElement && relatedTarget !== this.wbs.nameInput.input.nativeElement))) {
      let wbses = this.allWbses.filter(w => w.isDuplicated);
      wbses.push(this.wbs);

      this.checkCodeAndDescriptionEmpty();

      for (let wbs of wbses) {
        if (!wbs.wbsHasError && (!wbs.isNewParentWbs || !wbs.isCreateSave)) {
          wbs.isDuplicated = false;
          this.SaveOrUpdate(wbs);
        }
      }
    }
  }

  checkCodeAndDescriptionEmpty() {
    if (!this.wbs.codeLogic.hasValue && !this.wbs.nameLogic.hasValue) {
      this.wbs.codeLogic.errorCode = '';
      this.wbs.nameLogic.errorCode = 'FieldDataError_EitherWbsItemCodeOrItemDescriptionIsRequried';

      this.allWbses.forEach(w => {
        if (this.wbs.wbs.id !== w.wbs.id) {
          w.codeLogic.errorCode = w.nameLogic.errorCode = '';
        }
      });
    }
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.onExpandOrCollapseClick();
    }
  }
}

export class MockUnits {
  id: number;
  name: string;
}
