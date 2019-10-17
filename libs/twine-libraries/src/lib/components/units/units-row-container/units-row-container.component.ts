import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TextInputLogic, TextInputLogicMode } from '../../../common/textinput/TextInputLogic';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { ComboBoxComponent } from '../../../common/combobox/ComboBoxComponent';
import { BsComboBoxComponent } from '../../../common/BsComboBoxComponent';
import { DropdownItem } from '../../../common/BaseDropdown';
import { MoreKeys } from '../../../common/MoreMenuComponent';

import { UnitVM as Units } from '../../../../../../../apps/twineui/src/app/viewModel/unit';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { UnitsFacade } from '@hcworkspace/twine-persist';

export const UnitComponentConsts = {
  maxLengths: {
    unit: 15,
    name: 35
  },
  minLengths: {
    unit: 1
  },
  key: 'unit'
};

@Component({
  selector: 'hcworkspace-units-row-container',
  templateUrl: './units-row-container.component.html',
  styleUrls: ['./units-row-container.component.scss']
})
export class UnitsRowContainerComponent implements OnInit {
  @Input() units: Units;
  @Input() moreMenuItems: DropdownItem[];

  @Output() onMoreMenu = new EventEmitter<string>();
  @Output() onUpdatedRow = new EventEmitter<Units>();
  @Output() onNewRow = new EventEmitter<string>();
  @Output() hasError = new EventEmitter<Boolean>()

  public unitLogic: TextInputLogic;
  public aliasesLogic: TextInputLogic;
  public nameLogic: TextInputLogic;
  public type: MockUnitsType[] = [];

  consts = UnitComponentConsts;

  moreItems: DropdownItem[] = [];

  constructor(private unitsFacade: UnitsFacade) {
    let sampleUnitsType = new MockUnitsType();
    sampleUnitsType.name = 'Length';
    this.type.push(sampleUnitsType);
    sampleUnitsType = new MockUnitsType();
    sampleUnitsType.name = 'Count';
    this.type.push(sampleUnitsType);

    this.unitLogic = new TextInputLogic();
    this.aliasesLogic = new TextInputLogic();
    this.nameLogic = new TextInputLogic();
  }

  ngOnInit() {
    if (!this.units) this.units = new Units();

    this.unitLogic.setInitialValue(this.units.unit);

    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);

    this.unitLogic.validateKey = () => this.validateUnitKey();
    this.unitLogic.validateBlur = () => this.validateUnitBlur();

    this.nameLogic.validateKey = () => this.validateNameKey();
    this.nameLogic.validateBlur = () => this.validateNameBlur();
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

  get isNewRow(): boolean {
    return this.units == null || this.units.isNewUnit;
  }

  validateChanges(): boolean {
    if (this.unitLogic.hasError) {
      return false;
    }

    if (this.unitLogic.value == undefined) return false;
    const name = this.unitLogic.value.trim();
    if (name.length == 0) return false;
    return true;
  }

  applyNameChanges(){
    this.saveOrUpdate();
  }

  saveOrUpdate() {
    if (!this.validateChanges()) {
      return;
    }

    const name = this.unitLogic.value.trim();

    if(this.isNewRow) {
      const unitDto = this.units.toDto();
      unitDto.unit = name;

      this.unitsFacade.createUnit(unitDto);

      this.unitsFacade.getCreated$.subscribe(
        created => {
          if(created && this.units.id == null){
            Object.assign(this.units, created);
            this.onNewRow.emit(this.units.id);
          }
        }
      );
    }else {
      const nameof = <T>(name: keyof T) => name;
      //this.applyChanges(this.unitLogic, nameof<UnitDto>('unit'))
    }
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

  validateUnitKey(): boolean {
    if (this.unitLogic.value.length > this.consts.maxLengths.unit) {
      this.unitLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.unitLogic.errorArgs = { maxLength: this.consts.maxLengths.unit };
      this.hasError.emit(true)
      return false;
    }
    this.unitLogic.errorCode = '';
    this.hasError.emit(false)
    return true;
  }

  validateUnitBlur(): boolean {
    if (!this.unitLogic.hasValue) {
      this.unitLogic.setValueDirect(this.unitLogic.value != null ? this.unitLogic.value.trim() : '');
      this.unitLogic.errorCode = 'FieldDataError_FieldIsRequired';
      return false;
    }
    this.unitLogic.setValueDirect(this.unitLogic.value.trim());

    if (this.unitLogic.value.length > 0 && this.unitLogic.value.length < this.consts.minLengths.unit) {
      this.unitLogic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
      this.unitLogic.errorArgs = { minLength: this.consts.minLengths.unit };
      return false;
    }
    return true;
  }

  validateNameKey(): boolean {
    if (this.nameLogic.value.length > this.consts.maxLengths.name) {
      this.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.nameLogic.errorArgs = { maxLength: this.consts.maxLengths.name };
      return false;
    }
    this.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    return true;
  }
}

export class MockUnitsType {
  id: number;
  name: string;
}
