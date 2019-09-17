import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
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
  @Input() wbsLevel: WbsVM;
  @Input() allWbsLevels: WbsVM[];

  @Output() onMoreMenu = new EventEmitter<string>();
  // childLevels to notify parent event (wbsItemsContainer)
  @Output() childLevels = new EventEmitter<any>();
  @Output() onExpandOrCollapse = new EventEmitter();

  @Input('isDeleteConfirmationOpen')
  set setIsDeleteConfirmationOpen(value: boolean) {
    if (this.wbs && this.isDeleteConfirmationOpen && !value) {
      this.isDeleteConfirmationOpen = value;
      this.validateCodeBlur();
      this.validateDescriptionBlur();

      if (this.wbs.code.hasError) {
        this.wbs.codeInput.input.nativeElement.focus();
      } else if (this.wbs.name.hasError) {
        this.wbs.descriptionInput.input.nativeElement.focus();
      }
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
      this.wbs.descriptionInput = value;
    }
  }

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
  enableOrDisableLevel: boolean = false;
  lastModified: Date;
  lastModifiedBy: string;
  rowSelected: boolean = false;
  isDeleteConfirmationOpen: boolean;
  isOnline: boolean;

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
    if (!this.wbs.code.hasValue || !this.wbs.name.hasValue || this.wbs.wbsHasError) {
      return;
    }

    if (this.isNewRow) {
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
  }

  validateDescriptionKey(): boolean {
    if (this.wbs.name.value != null && this.wbs.name.value.length > this.wbsDescriptionMaxLength) {
      this.wbs.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.wbs.name.errorArgs = { maxLength: this.wbsDescriptionMaxLength };
      return false;
    }

    if (
      this.wbs.name.value != null &&
      this.wbs.name.value.length > 0 &&
      this.wbs.name.value.length < this.wbsDescriptionMinLength
    ) {
      this.wbs.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.wbs.name.errorArgs = { minLength: this.wbsDescriptionMinLength };
      return false;
    }

    this.wbs.name.errorCode = '';
    return true;
  }

  validateDescriptionBlur(): boolean {
    if(this.isDisabled) return;

    if (this.isDeleteConfirmationOpen) {
      this.wbs.name.errorCode = '';
      return true;
    }

    if (!this.wbs.code.hasError) {
      if (!this.wbs.name.hasValue || this.wbs.name.value.trim() == '') {
        this.wbs.name.errorCode = 'FieldDataError_FieldIsRequired';
        return false;
      }
    }

    return this.wbs.name.hasError;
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
    if(this.isDisabled) return;

    if (this.isDeleteConfirmationOpen) {
      this.wbs.code.errorCode = '';
      return true;
    }

    if (!this.wbs.code.hasValue || this.wbs.code.value.trim() == '') {
      this.wbs.code.errorCode = 'FieldDataError_FieldIsRequired';
      this.wbs.name.errorCode = '';
      this.wbs.name.focused = false;
      return false;
    }
    if (
      this.allWbsLevels.any(
        r =>
          r.id !== null &&
          r.id !== this.wbs.id &&
          r.code.value.trim().toLowerCase() === this.wbs.code.value.trim().toLowerCase()
      )
    ) {
      this.wbs.code.errorCode = 'FieldDataError_WbsItemCodeAlreadyExists';
      this.wbs.name.errorCode = '';
      this.wbs.name.focused = false;
      return false;
    }

    return this.wbs.code.hasError;
  }

  onFocus() {
    this.rowSelected = true;
  }

  onFocusOut() {
    this.rowSelected = false;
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
    if (this.wbs.code.hasError || this.wbs.name.hasError) return;

    this.childLevels.emit(this.wbsLevel);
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
}

export class MockUnits {
  id: number;
  name: string;
}
