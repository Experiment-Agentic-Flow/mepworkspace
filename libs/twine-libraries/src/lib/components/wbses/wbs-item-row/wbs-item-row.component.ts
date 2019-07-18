import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { ErrorMessagesComponent } from '../../../common/errormessages/ErrorMessagesComponent';
import { DropdownItem } from '../../../common/BaseDropdown';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { WbsTypeDto } from '../../../../../../../apps/twineui/src/app/dto/wbstype';
import { Router } from '@angular/router';
import { SystemwbsesFacade, WbsService } from '@hcworkspace/twine-persist';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { Guid } from 'guid-typescript';
import { ComboBoxComponent } from '../../../common/combobox/ComboBoxComponent';
import { Key, DataType } from 'wijmo/wijmo';
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from '../../../common/DataEntryLogic';
import { ItemRow } from '../../costlibraries/ItemRowContainer/item-row';
import { ItemVM } from 'apps/twineui/src/app/viewModel/item';
import { ItemRowService } from '../../../utils/row-helper/row-helper';
import { Subscription } from 'rxjs';
import { FieldUtils } from '../../../utils/fieldutils/fieldutils';
import { TextInputRules } from '../../../utils/textinputrules/textinputrules';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { HierarchyLevel } from '../../costlibraries/wbs-create/wbs-create.component';

@Component({
  selector: 'wbs-item-row',
  templateUrl: './wbs-item-row.component.html',
  styleUrls: ['./wbs-item-row.component.scss']
})
export class WbsItemRowComponent implements OnInit {
  @Input() wbs: WbsVM;
  @Input() moreMenuItems: DropdownItem[];

  @Input() wbsLevel: HierarchyLevel;

  @Output() onNewRow = new EventEmitter<string>();
  @Output() onUpdatedRow = new EventEmitter<WbsVM>();
  @Output() onMoreMenu = new EventEmitter<string>();

  public allWbses: WbsVM[];
  public description: TextInputLogic;
  public code: TextInputLogic;
  moreItems: DropdownItem[] = [];
  public units: MockUnits[] = [];
  public wbsDescriptionMaxLength = WbsDto.constraints.name.maxLength;
  public wbsDescriptionMinLength = WbsDto.constraints.name.minLength;
  public wbsCodeMaxLength = WbsDto.constraints.code.maxLength;

  constructor() {
    this.description = new TextInputLogic();
    this.code = new TextInputLogic();
    this.description.validateKey = () => this.validateDescriptionKey();
    this.description.validateBlur = () => this.validateDescriptionBlur();

    let sampleUnits = new MockUnits();
    sampleUnits.name = 'Unit 1';
    this.units.push(sampleUnits);
    sampleUnits = new MockUnits();
    sampleUnits.name = "Unit 2";
    this.units.push(sampleUnits);
  }

  ngOnInit() {
    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  ngOnChanges(changes: SimpleChanges): void {}

  applyNameChanges() {
    this.SaveOrUpdate();
  }

  validateChanges(): boolean {
    // Description
    if (this.description.hasError) {
      return false;
    }

    if (this.description.value == undefined) return false;
    const desc = this.description.value.trim();

    if (desc.length == 0) return false;

    // Code
    if (this.code.hasError) {
      return false;
    }

    if (this.code.value == undefined) return false;
    const code = this.code.value.trim();

    if (code.length == 0) return false;
    return true;
  }

  SaveOrUpdate() {
    if (!this.validateChanges()) {
      return;
    }

    const desc = this.description.value.trim();
    const code = this.code.value.trim();

    if (this.isNewRow) {
      const wbsDto = new WbsDto();
      wbsDto.name = desc;
      wbsDto.code = code;

      //TODO: save wbs

      // this.costTypesFacade.createCostType(costTypeDto);
      // this.costTypesFacade.createdId$.subscribe(createdId => {
      //   if (createdId && this.costType.id == null)
      //     this.costType.id = createdId.toString();
      // });

      this.onNewRow.emit(this.wbs.id);
    } else {
      const nameof = <T>(name: keyof T) => name;
      this.applyChanges(this.description, nameof<WbsDto>('name'));
    }
  }

  applyChanges(textLogic: TextInputLogic, fieldName: string) {
    if (this.isNewRow) {
      return;
    }

    if (!this.validateChanges()) {
      return;
    }

    if (textLogic.value == undefined) {
      return;
    }

    const field = this.wbs[fieldName];
    const trim = textLogic.value.trim();
    if (field == undefined && trim == '') return;

    // if the trim is diff from what the user entered, force the trim into the textInput
    if (trim != textLogic.value) textLogic.setValueDirect(trim);

    const patch = new JsonPatch();
    patch.replace(fieldName, trim);

    const dropDownValues = {};

    Object.keys(dropDownValues).forEach(key => {
      patch.replace(key, dropDownValues[key]);
    });

    this.wbs.name = this.description.value;

    //TODO: update wbs

    // this.costTypesFacade.editCostType(this.costType, patch);
    this.onUpdatedRow.emit(this.wbs);
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];
    const canDelete = !(this.wbs.pendingDelete || this.wbs.pendingDuplicate);
    const canDuplicate = !(this.wbs.isNewParentWbs || this.wbs.pendingDelete || this.wbs.pendingDuplicate);

    if (canDuplicate) {
      const duplicateEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Duplicate);
      available.push(duplicateEntry);
    }

    if (this.allWbses.length > 1 || this.wbs.isNewParentWbs) {
      if (canDelete) {
        const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
        available.push(deleteEntry);
      }
    }
    return available;
  }

  moreClicked(key: string) {
    if (this.wbs.isNewParentWbs && key != MoreKeys.Delete) return;

    if (this.wbs.isLocked && key == MoreKeys.Delete) return;
    this.onMoreMenu.emit(key);
  }

  validateDescriptionKey(): boolean {
    if (this.description.value.length > this.wbsDescriptionMaxLength) {
      this.description.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.description.errorArgs = { maxLength: this.wbsDescriptionMaxLength };
      return false;
    }

    if (this.description.value.length > 0 && this.description.value.length < this.wbsDescriptionMinLength) {
      this.description.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.description.errorArgs = { minLength: this.wbsDescriptionMinLength };
      return false;
    }

    this.description.errorCode = '';
    return true;
  }

  validateDescriptionBlur(): boolean {
    if (!this.description.hasValue || this.description.value.trim() == '') {
      this.description.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.description.dirty && this.description.value != undefined) {
      let trim = this.description.value.trim();
      if (this.description.value != trim) this.description.value = trim;

      // better to check min length on Blur rather than Key
      if (this.description.value.length < this.wbsDescriptionMinLength) {
        this.description.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.description.errorArgs = { minLength: this.wbsDescriptionMinLength };
        return false;
      }

      if (this.description.value.length > this.wbsDescriptionMaxLength) {
        this.description.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.description.errorArgs = { maxLength: this.wbsDescriptionMaxLength };
        return false;
      }
    }
    if (this.description.hasError) return false;

    return true;
  }

  validateCodeKey(): boolean {
    if (this.code.value.length > this.wbsCodeMaxLength) {
      this.code.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.code.errorArgs = { maxLength: this.wbsCodeMaxLength };
      return false;
    }
    this.code.errorCode = '';
    return true;
  }

  validateCodeBlur(): boolean {
    if (!this.code.hasValue || this.code.value.trim() == '') {
      this.code.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }

    if (this.code.dirty && this.code.value != undefined) {
      let trim = this.code.value.trim();
      if (this.code.value != trim) this.code.value = trim;

      if (this.code.value.length > this.wbsCodeMaxLength) {
        this.code.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.code.errorArgs = { maxLength: this.wbsCodeMaxLength };
        return false;
      }
    }
    if (this.code.hasError) return false;

    return true;
  }

  get nomenclatureAssetTypeWbs(): string {
    return 'Description';
  }

  get toolTipWbsDescription() {
    return this.description.hasValue ? this.description.value : '';
  }

  get toolTipWbsCode() {
    return this.code.hasValue ? this.code.value : '';
  }

  get isNewRow(): boolean {
    return this.wbs.isNewParentWbs;
  }

  get getColor() {
    if (this.isNewRow) {
      return 'rgb(207, 225, 238)';
    } else {
      return '';
    }
  }

  get borderBottom() {
    if (this.isNewRow) {
      return 'none';
    } else {
      return null;
    }
  }
}

export class MockUnits {
  id: number;
  name: string;
}
