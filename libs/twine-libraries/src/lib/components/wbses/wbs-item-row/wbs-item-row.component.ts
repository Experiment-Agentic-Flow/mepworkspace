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
import { Key, DataType } from "wijmo/wijmo";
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

@Component({
  selector: 'wbs-item-row',
  templateUrl: './wbs-item-row.component.html',
  styleUrls: ['./wbs-item-row.component.scss']
})
export class WbsItemRowComponent implements OnInit {
  @Input() wbs: WbsVM;
  @Input() moreMenuItems: DropdownItem[];

  @Output() onNewRow = new EventEmitter<string>();
  @Output() onUpdatedRow = new EventEmitter<WbsVM>();
  @Output() onMoreMenu = new EventEmitter<string>();

  public allWbses: WbsVM[];
  public description: TextInputLogic;
  public code: TextInputLogic;
  public wbsDescriptionMaxLength = WbsDto.constraints.name.maxLength;
  public wbsDescriptionMinLength = WbsDto.constraints.name.minLength;
  public wbsCodeMaxLength = WbsDto.constraints.code.maxLength;

  constructor() {
    this.description = new TextInputLogic();
    this.code = new TextInputLogic();
  }

  ngOnInit() {

  }

  ngOnChanges(changes: SimpleChanges): void {
  }

  applyNameChanges() {
    this.SaveOrUpdate();
  }

  validateChanges(): boolean {

    if (this.description.hasError) {
      return false;
    }

    if (this.description.value == undefined)
      return false;
    const desc = this.description.value.trim();

    if (desc.length == 0)
      return false;

    return true;
  }

  SaveOrUpdate() {
    if (!this.validateChanges()) {
      return;
    }

    const desc = this.description.value.trim();

    if (this.isNewRow) {
      const costTypeDto = new WbsDto();
      // const costTypeDto = this.wbs.toDto();
      costTypeDto.name = desc;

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
    if (field == undefined && trim == '')
      return;

    // if the trim is diff from what the user entered, force the trim into the textInput
    if (trim != textLogic.value)
      textLogic.setValueDirect(trim);

    //let values = new CostTypeDto();
    //values[costFieldName] = trim;
    //this.costType[costFieldName] = trim;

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
    const canDuplicate = !(
      this.wbs.isNewParentWbs ||
      this.wbs.pendingDelete ||
      this.wbs.pendingDuplicate
    );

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
    if (this.wbs.isNewParentWbs && key != MoreKeys.Delete)
      return;

    if (this.wbs.isLocked && key == MoreKeys.Delete)
      return;
    this.onMoreMenu.emit(key);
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

  get borderBottom() {
    if (this.isNewRow) {
      return 'none';
    } else {
      return null;
    }
  }
}
