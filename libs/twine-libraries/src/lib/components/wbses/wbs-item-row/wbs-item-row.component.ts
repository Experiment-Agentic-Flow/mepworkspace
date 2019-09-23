import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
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
      this.wbs.codeLogic.validateBlur = () => this.validateCodeBlur();
      this.wbs.nameLogic.validateKey = () => this.validateDescriptionKey();
      this.wbs.nameLogic.validateBlur = () => this.validateDescriptionBlur();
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
      this.rowFocusOut();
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
  deleteWbsTypes() {}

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

  applyNameChanges() {
    this.SaveOrUpdate();
  }

  SaveOrUpdate() {
    if (!this.wbs.codeLogic.hasValue || !this.wbs.nameLogic.hasValue || this.wbs.wbsHasError) {
      return;
    }

    if (this.isNewRow) {
      this.wbsItemsFacade.createWbsItem(this.wbs.toWbsVM().toDto());
      let subscription = new Subscription();

      let createdObservable = this.wbsItemsFacade.getCreated$;
      subscription.add(
        createdObservable.subscribe(createdRecord => {
          if (createdRecord && createdRecord.code === this.wbs.code) {
            console.log('created id' + createdRecord.id);
            this.wbs.wbs.id = createdRecord.id.toString();
            this.wbs.codeLogic.setInitialValue(createdRecord.code);
            this.wbs.nameLogic.setInitialValue(createdRecord.name);
            subscription.unsubscribe();
          }
        })
      );
    } else {
      const nameof = <T>(name: keyof T) => name;
      if (this.wbs.nameLogic.hasChanges) {
        this.applyChanges(nameof<WbsDto>('name'), this.wbs.codeLogic, this.wbs.nameLogic);
      }
      if (this.wbs.codeLogic.hasChanges) {
        this.applyChanges(nameof<WbsDto>('code'), this.wbs.codeLogic, this.wbs.nameLogic);
      }
    }
  }

  applyChanges(fieldName: string, codeText: TextInputLogic, descriptionText: TextInputLogic) {
    const patch = new JsonPatch();

    if (this.isNewRow) {
      return;
    }

    // Description
    if (fieldName == 'name' && descriptionText.hasChanges) {
      if (descriptionText.value == undefined) {
        return;
      }

      const descField = this.wbs[fieldName];
      const descTrim = descriptionText.value.trim();
      if (descField == undefined && descTrim == '') return;

      // if the trim is diff from what the user entered, force the trim into the textInput
      if (descTrim != descriptionText.value) descriptionText.setValueDirect(descTrim);

      patch.replace(fieldName, descTrim);
    }

    // Code
    if (fieldName == 'code' && codeText.hasChanges) {
      if (codeText.value == undefined) {
        return;
      }

      const codeField = this.wbs[fieldName];
      const codeTrim = codeText.value.trim();
      if (codeField == undefined && codeTrim == '') return;

      // if the trim is diff from what the user entered, force the trim into the textInput
      if (codeTrim != codeText.value) codeText.setValueDirect(codeTrim);

      patch.replace(fieldName, codeTrim);
    }

    this.wbsItemsFacade.editWbsItem(this.wbs.toWbsVM().toDto(), patch);
  }

  validateDescriptionKey(): boolean {
    if (this.wbs.nameLogic.hasValue && this.wbs.name.length > this.wbsDescriptionMaxLength) {
      this.wbs.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.nameLogic.errorArgs = { maxLength: this.wbsDescriptionMaxLength };
      return false;
    }

    if (this.wbs.nameLogic.hasValue && this.wbs.name.length < this.wbsDescriptionMinLength) {
      this.wbs.nameLogic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.wbs.nameLogic.errorArgs = { minLength: this.wbsDescriptionMinLength };
      return false;
    }

    this.wbs.nameLogic.errorCode = '';
    return true;
  }

  validateDescriptionBlur(): boolean {
    if (this.isDisabled) return;

    if (this.isDeleteConfirmationOpen) {
      this.wbs.nameLogic.errorCode = '';
      return true;
    }

    if (!this.wbs.codeLogic.hasError) {
      if (!this.wbs.nameLogic.hasValue) {
        this.wbs.nameLogic.errorCode = 'FieldDataError_FieldIsRequired';
        return false;
      }
    }

    return this.wbs.nameLogic.hasError;
  }

  validateCodeKey(): boolean {
    if (this.wbs.codeLogic.hasValue && this.wbs.code.length > this.wbsCodeMaxLength) {
      this.wbs.codeLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.codeLogic.errorArgs = { maxLength: this.wbsCodeMaxLength };
      return false;
    }

    this.wbs.codeLogic.errorCode = '';
    return true;
  }

  validateCodeBlur(): boolean {
    if (this.isDisabled) return;

    if (this.isDeleteConfirmationOpen) {
      this.wbs.codeLogic.errorCode = '';
      return true;
    }

    if (!this.wbs.codeLogic.hasValue) {
      this.wbs.codeLogic.errorCode = 'FieldDataError_FieldIsRequired';
      this.wbs.nameLogic.errorCode = '';
      this.wbs.nameLogic.focused = false;
      return false;
    }
    if (this.hasDuplicate) {
      this.wbs.codeLogic.errorCode = 'FieldDataError_WbsItemCodeAlreadyExists';
      this.wbs.nameLogic.errorCode = '';
      this.wbs.nameLogic.focused = false;
      return false;
    }

    return this.wbs.codeLogic.hasError;
  }

  onFocus() {
    this.rowSelected = true;
  }

  onFocusOut() {
    this.rowSelected = false;
  }

  get toolTipWbsDescription() {
    return  this.wbs.name || '';
  }

  get toolTipWbsCode() {
    return this.wbs.code || '';
  }

  get isNewRow(): boolean {
    return this.wbs == null || this.wbs.isNewParentWbs;
  }

  get hasDuplicate():boolean{
    return  this.allWbses.any(r => r.wbs.id !== null && r.wbs.id !== this.wbs.wbs.id && r.code.toLowerCase() === this.wbs.code.toLowerCase());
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

  rowFocusOut(){
    this.validateCodeBlur();
    this.validateDescriptionBlur();

    if (this.wbs.codeLogic.hasError) {
      this.wbs.codeInput.input.nativeElement.focus();
    } else if (this.wbs.nameLogic.hasError) {
      this.wbs.nameInput.input.nativeElement.focus();
    }
  }
}

export class MockUnits {
  id: number;
  name: string;
}
