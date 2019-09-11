import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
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
  @Input() wbsType: WbsVM;
  @Input() wbsLevel: WbsVM;
  @Input() allWbsLevels: WbsVM[];

  @Output() onNewRow = new EventEmitter<string>();
  @Output() isRowAdded = new EventEmitter<boolean>();
  @Output() onUpdatedRow = new EventEmitter<WbsVM>();
  @Output() onMoreMenu = new EventEmitter<string>();
  // childLevels to notify parent event (wbsItemsContainer)
  @Output() childLevels = new EventEmitter<any>();

  // wbs items collection
  public allWbses: WbsVM[];
  // wbs item object
  public wbs: WbsVM;
  public units: MockUnits[] = [];
  public wbsDescriptionMaxLength = WbsDto.constraints.name.maxLength;
  public wbsDescriptionMinLength = WbsDto.constraints.name.minLength;
  public wbsCodeMaxLength = WbsDto.constraints.code.maxLength;
  public wbsCodeMinLength = WbsDto.constraints.code.maxLength;

  moreItems: DropdownItem[] = [];
  deleteText: string = '';
  isExpanded: boolean = true;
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
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
    this.wbs = this.wbsLevel || new WbsVM();
    this.wbs.code.validateKey = () => this.validateCodeKey();
    this.wbs.code.validateBlur = () => this.validateCodeBlur();
    this.wbs.name.validateKey = () => this.validateDescriptionKey();
    this.wbs.name.validateBlur = () => this.validateDescriptionBlur();
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];

    const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
    available.push(deleteEntry);

    return available;
  }

  moreClicked(key: string) {
    this.isRowAdded.emit(this.isNewRow);
    this.onMoreMenu.emit(key);
  }

  private _keyCantDeleteModal: string = '#cantDeleteModal';

  //To display popup
  showDeletePopup() {
    this._keyCantDeleteModal = '#cantDeleteModal';
    this._keyCantDeleteModal = this._keyCantDeleteModal + this.wbs.id;
    $(this._keyCantDeleteModal).show();
  }

  //To hide delete popup
  hideDeletePopup() {
    $(this._keyCantDeleteModal).hide();
    this.value = '';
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
    if (this.wbs.wbsHasError) {
      return;
    }

    if (this.isNewRow) {
      // const wbsDto = new WbsDto();
      // wbsDto.name = desc;
      // wbsDto.code = code;

      // if (this.wbsLevel) {
      //   wbsDto.workBreakDownTypeId = this.wbsLevel.workBreakDownTypeId;
      // }

      // if (this.wbsLevel.levelNo === 1) {
      //   wbsDto.parentWorkBreakDownId = null;
      // } else {
      //   wbsDto.parentWorkBreakDownId = this.wbsLevel.parentWorkBreakDownId;
      // }

      this.wbsItemsFacade.createWbsItem(this.wbs.toDto());
      let subscription = new Subscription();

      let createdObservable = this.wbsItemsFacade.getCreated$;
      subscription.add(
        createdObservable.subscribe(createdRecord => {
          if (createdRecord && createdRecord.code === this.wbs.code.value) {
            console.log('created id' + createdRecord.id);
            this.wbs.id = createdRecord.id.toString();
            this.wbsLevel.code.value = createdRecord.code;
            this.wbsLevel.name.value = createdRecord.name;
            this.onNewRow.emit(this.wbs.id);
            subscription.unsubscribe();
          }
        })
      );
    } else {
      const nameof = <T>(name: keyof T) => name;
      if (this.wbs.name.hasChanges) {
        this.applyChanges(nameof<WbsDto>('name'), this.wbs.code, this.wbs.name);
      }
      if (this.wbs.code.hasChanges) {
        this.applyChanges(nameof<WbsDto>('code'), this.wbs.code, this.wbs.name);
      }
    }
    this.wbsLevel.pendingEdit = false;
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
    
    let wbsDto = this.wbs.toDto();
    this.wbsItemsFacade.editWbsItem(wbsDto, patch);

    this.onUpdatedRow.emit(this.wbs);
  }

  validateDescriptionKey(): boolean {
    if (this.wbs.name.value.length > this.wbsDescriptionMaxLength) {
      this.wbs.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.name.errorArgs = { maxLength: this.wbsDescriptionMaxLength };
      return false;
    }

    if (this.wbs.name.value.length > 0 && this.wbs.name.value.length < this.wbsDescriptionMinLength) {
      this.wbs.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.wbs.name.errorArgs = { minLength: this.wbsDescriptionMinLength };
      return false;
    }

    this.wbs.name.errorCode = '';
    return true;
  }

  validateDescriptionBlur(): boolean {
    if (!this.wbs.name.hasValue || this.wbs.name.value.trim() == '') {
      this.wbs.name.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.wbs.name.dirty && this.wbs.name.value != undefined) {
      let trim = this.wbs.name.value.trim();
      if (this.wbs.name.value != trim) this.wbs.name.value = trim;

      // better to check min length on Blur rather than Key
      if (this.wbs.name.value.length < this.wbsDescriptionMinLength) {
        this.wbs.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.wbs.name.errorArgs = { minLength: this.wbsDescriptionMinLength };
        return false;
      }

      if (this.wbs.name.value.length > this.wbsDescriptionMaxLength) {
        this.wbs.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.wbs.name.errorArgs = { maxLength: this.wbsDescriptionMaxLength };
        return false;
      }
    }
    if (this.wbs.name.hasError) return false;

    return true;
  }

  validateCodeKey(): boolean {
    if (this.wbs.code.value.length > this.wbsCodeMaxLength) {
      this.wbs.code.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.code.errorArgs = { maxLength: this.wbsCodeMaxLength };
      return false;
    }
    this.wbs.code.errorCode = '';
    return true;
  }

  validateCodeBlur(): boolean {
    if (!this.wbs.code.hasValue || this.wbs.code.value.trim() == '') {
      this.wbs.code.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.wbs.code.dirty && this.wbs.code.value != undefined) {
      let trim = this.wbs.code.value.trim();
      if (this.wbs.code.value != trim) this.wbs.code.value = trim;

      if (this.wbs.code.value.length > this.wbsCodeMaxLength) {
        this.wbs.code.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.wbs.code.errorArgs = { maxLength: this.wbsCodeMaxLength };
        return false;
      }

      let codeInUse = this.allWbsLevels.any(
        r =>
          r.id !== null &&
          r.id !== this.wbs.id &&
          r.code.value.trim().toLowerCase() === this.wbs.code.value.trim().toLowerCase()
      );
      if (codeInUse) {
        this.wbs.code.errorCode = codeInUse ? 'FieldDataError_WbsItemCodeAlreadyExists' : '';
      }
    }
    if (this.wbs.code.hasError) return false;

    return true;
  }
  selectedRow: WbsVM;
  showRowStyle: boolean = false;
  isRowHighlighted: boolean = false;

  onFocus(row: any) {
    this.selectedRow = row;
    this.showRowStyle = true;
    this.wbsLevel.pendingEdit = true;
  }
  onTextFocusout(wbsData:WbsVM) {
      this.wbsLevel.pendingEdit = false;
  }
  onFocusOut(textBoxComponent: any) {
    this.selectedRow = undefined;
    this.showRowStyle = false;
    this.getBackgroundColor(this.wbs.levelNo);
    var textInputComponent = textBoxComponent as TextInputComponent;

    if (this.wbs.code.hasValue && !this.wbs.name.hasValue) {
      textInputComponent.textInput.focused = true;
      textInputComponent.textInput.errorCode = 'FieldDataError_FieldIsRequired';
    }
  }
  rowClick(row: WbsVM) {
    this.selectedRow = row;
    this.showRowStyle = true;
  }
  onChangeUnit(row: WbsVM) {
    this.selectedRow = row;
    this.isRowHighlighted = true;
    this.showRowStyle = true;
  }

  tabFocus(comboboxId: string, row: WbsVM) {
    this.selectedRow = row;
    this.showRowStyle = true;
    this.wbsLevel.pendingEdit = true;
  }

  get toolTipWbsDescription() {
    return this.wbs.name.hasValue ? this.wbs.name.value : '';
  }

  get toolTipWbsCode() {
    return this.wbs.code.hasValue ? this.wbs.code.value : '';
  }

  get isNewRow(): boolean {
    return this.wbs == null || this.wbs.isNewParentWbs;
  }

  getBackgroundColor(levelNo: number): string {
    debugger;
    if (this.isNewRow || this.selectedRow || this.wbs.wbsHasError) {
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

  get getColor() {
    if (this.isNewRow) {
      return 'white';
    } else {
      return this.getBackgroundColor(this.wbsLevel.levelNo);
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
    if (this.wbs.code.hasError || this.wbs.name.hasError) return;

    this.childLevels.emit(this.wbsLevel);
  }

  onTabAddChildLevel(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.addChildLevels();
    }
  }

  onExpandCollapseClick() {
    this.isExpanded = !this.isExpanded;
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo + 1;
    return indexLevelNo * 6;
  }
}

export class MockUnits {
  id: number;
  name: string;
}
