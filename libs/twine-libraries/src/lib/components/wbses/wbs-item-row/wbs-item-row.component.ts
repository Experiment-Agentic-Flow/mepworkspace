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
      this.wbs.codeLogic.validateKey = () => this.validateCodeKey();
      this.wbs.nameLogic.validateKey = () => this.validateNameKey();
      this.wbs.codeLogic.validateBlur = () => this.validateCodeBlur();
      this.wbs.nameLogic.validateBlur = () => this.validateNameBlur();
    }
  }
  @Input() allWbses: EditingWbsRow[];

  @Output() onMoreMenu = new EventEmitter<string>();
  // childLevels to notify parent event (wbsItemsContainer)
  @Output() childLevels = new EventEmitter();
  @Output() onExpandOrCollapse = new EventEmitter();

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

    this.wbsItemsFacade.getCreated$.subscribe(createdRecord => {
      if (createdRecord != null) {
        console.log('created id' + createdRecord.id);
        let wbs = this.allWbses.find(w => { return (w.code + w.name === createdRecord.code + createdRecord.name) && w.wbs.id == null });

        if (wbs != null) {
          wbs.wbs.id = createdRecord.id.toString();
          wbs.codeLogic.setInitialValue(createdRecord.code);
          wbs.nameLogic.setInitialValue(createdRecord.name);
          wbs.isCreateSave = false;
          this.wbsItemsFacade.clearCreatedWbsItem();
        }
      }
    })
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

  validateCodeKey(): boolean {
    this.wbs.dirty = true;
    this.hasDuplication('code');

    if (this.wbs.codeLogic.value != null && this.wbs.codeLogic.value.length > this.wbsCodeMaxLength) {
      this.wbs.codeLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.codeLogic.errorArgs = { maxLength: this.wbsCodeMaxLength };

      return false;
    }

    if (this.wbs.codeLogic.errorCode !== 'FieldDataError_WbsItemCodeAlreadyExists') {
      this.wbs.codeLogic.errorCode = '';
    }

    if (this.wbs.nameLogic.errorCode === 'FieldDataError_EitherWbsItemCodeOrItemDescriptionIsRequried' && ((this.wbs.nameLogic.value != null && this.wbs.nameLogic.value != '') || (this.wbs.codeLogic.value != null && this.wbs.codeLogic.value != ''))) {
      this.wbs.nameLogic.errorCode = '';
    }

    return true;
  }

  validateNameKey(): boolean {
    this.wbs.dirty = true;
    this.hasDuplication('name');

    if (this.wbs.nameLogic.value != null && this.wbs.nameLogic.value.length > this.wbsDescriptionMaxLength) {
      this.wbs.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.nameLogic.errorArgs = { maxLength: this.wbsDescriptionMaxLength };

      return false;
    }

    if (this.wbs.nameLogic.errorCode !== 'FieldDataError_WbsItemDescriptionAlreadyExists') {
      this.wbs.nameLogic.errorCode = '';
    }

    return true;
  }

  validateCodeBlur(): boolean {
    if (this.isDisabled) {
      this.wbs.codeLogic.focused = false;
      this.wbs.isRowSelected = false;
      return true;
    }

    if (this.wbs.codeLogic.value !== this.wbs.code) {
      this.wbs.codeLogic.setValueDirect(this.wbs.code);
    }

    return true;
  }

  validateNameBlur(): boolean {
    if (this.isDisabled) {
      this.wbs.nameLogic.focused = false;
      this.wbs.isRowSelected = false;
      return true;
    }

    if (this.wbs.nameLogic.value !== this.wbs.name) {
      this.wbs.nameLogic.setValueDirect(this.wbs.name);
    }

    if (this.wbs.nameLogic.hasValue && this.wbs.nameLogic.value.length < this.wbsDescriptionMinLength) {
      this.wbs.nameLogic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.wbs.nameLogic.errorArgs = { minLength: this.wbsDescriptionMinLength };

      return false;
    }

    return true;
  }

  onFocus() {
    this.wbs.isRowSelected = true;
  }

  onFocusOut() {
    this.wbs.isRowSelected = false;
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

  hasDuplication(field: string): boolean {
    let wbses: EditingWbsRow[];

    if (this.wbs.editingWbsRowParent != null) {
      wbses = this.wbs.editingWbsRowParent.children.filter(w => w.wbs.id != this.wbs.wbs.id);
    }
    else {
      wbses = this.allWbses.filter(w => w.editingWbsRowParent == null && w.wbs.id != this.wbs.wbs.id);
    }

    if (this.wbs.isDuplicated) {
      let wbs = wbses.find(w => w.isDuplicated);
      if (wbs) {
        if (this.checkDuplication(wbs, field)) {
          return true;
        }
      }
      else {
        this.wbs.isDuplicated = false;
      }
    }

    return wbses.any(w => this.checkDuplication(w, field));
  }

  checkDuplication(wbs: EditingWbsRow, field: string): boolean {
    if (this.wbs.codeLogic.value === wbs.codeLogic.value) {
      if (this.wbs.codeLogic.value !== '') {
        this.wbs.isDuplicated = wbs.isDuplicated = true;
        this.wbs.codeLogic.errorCode = wbs.codeLogic.errorCode = 'FieldDataError_WbsItemCodeAlreadyExists';
        return true;
      }
      else {
        if (this.wbs.nameLogic.value === wbs.nameLogic.value) {
          this.wbs.isDuplicated = wbs.isDuplicated = true;
          this.wbs.nameLogic.errorCode = wbs.nameLogic.errorCode = 'FieldDataError_WbsItemDescriptionAlreadyExists';
          return true;
        }
      }
    }

    this.wbs.isDuplicated = wbs.isDuplicated = false;

    if (wbs.dirty) {
      wbs.dirty = false;
      this.SaveOrUpdate(wbs);
    }

    if (this.wbs.codeLogic.errorCode === 'FieldDataError_WbsItemCodeAlreadyExists') {
      this.wbs.codeLogic.errorCode = wbs.codeLogic.errorCode = '';
    }

    if (this.wbs.nameLogic.errorCode === 'FieldDataError_WbsItemDescriptionAlreadyExists') {
      this.wbs.nameLogic.errorCode = wbs.nameLogic.errorCode = '';
    }

    return false;
  }

  getBackgroundColor(levelNo: number): string {
    if (this.wbs.isRowSelected || ((this.isNewRow || this.wbs.wbsHasError) && !this.isDisabled)) {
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
      this.checkCodeAndDescriptionEmpty();
      this.wbs.isRowSelected = false;
      let wbses = this.allWbses.filter(w => w.dirty);
      for (let wbs of wbses) {
        wbs.isRowSelected = false;
        if (!wbs.wbsHasError && (!wbs.isNewParentWbs || !wbs.isCreateSave)) {
          wbs.dirty = false;
          this.SaveOrUpdate(wbs);
        }
      }
    }
  }

  checkCodeAndDescriptionEmpty() {
    if (!this.wbs.codeLogic.hasValue && !this.wbs.nameLogic.hasValue) {
      this.wbs.codeLogic.errorCode = '';
      this.wbs.nameLogic.errorCode = 'FieldDataError_EitherWbsItemCodeOrItemDescriptionIsRequried';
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
