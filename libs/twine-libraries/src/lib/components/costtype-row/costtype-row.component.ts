import { Component, OnInit, ViewChild, Input, Output, EventEmitter, SimpleChanges, OnDestroy, HostListener } from '@angular/core';
import { TextInputLogic } from '../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../common/BaseDropdown';
import { CostTypeDto } from '../../../../../../apps/twineui/src/app/dto/costtype';
import { CostTypeVM as CostType } from '../../../../../../apps/twineui/src/app/viewModel/costtype';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { MoreKeys } from '../../common/MoreMenuComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { CostTypeTemplates, CostTypeTemplate } from "./costtype-templates";
import { ComboBoxComponent } from '../../common/combobox/ComboBoxComponent';
import { Key } from "wijmo/wijmo"
import { BsComboBoxComponent } from '../../common/BsComboBoxComponent';
import { BsSimpleModalComponent } from '../../common/modals/bs-simple-modal.component';
import { BaseModalData } from '../../common/modals/bs-base-modal';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';

// this stuff now lives in a "static constraints" on the dto
// export const costTypeConsts = {
//   maxLengths: {
//     costtypename: 30
//   },

//   minLengths: {
//     costtypename: 3
//   }
//};

// export class CostType {
//   constructor(_id: number, _name: string) {
//     this.id = _id;
//     this.name = _name;
//   }

//   id?: number;
//   name?: string;
// }

@Component({
  selector: 'hcworkspace-costtype-row',
  templateUrl: './costtype-row.component.html',
  styleUrls: ['./costtype-row.component.scss']
})
export class CosttypeRowComponent implements OnInit, OnDestroy {
  @Input() costType: CostType;
  //@Input() allCostTypes: CostTypeDto[];

  @Output() onNewRow = new EventEmitter<string>();
  @Output() onUpdatedRow = new EventEmitter<CostType>();
  @Output() onEscNewRow = new EventEmitter<CostType>();
  @Output() onMoreMenu = new EventEmitter<string>();
  @Input() moreMenuItems: DropdownItem[];
  @Input() isDisabled: boolean;
  @Output() hasError = new EventEmitter<Boolean>()

  // ED: Added to fix prod compile error.
  @ViewChild('comboBoxCostType', { static: false }) comboBoxCostType: ComboBoxComponent;
  @ViewChild('costTypeCantChangeModal', { static: true }) costTypeCantChangeModal: BsSimpleModalComponent;
  @ViewChild('costCategoryCantChangeModal', { static: true }) costCategoryCantChangeModal: BsSimpleModalComponent;

  //public consts = costTypeConsts;
  moreItems: DropdownItem[] = [];
  public costTypesTemplates: CostTypeTemplate[] = [];
  public costTypeTemplate: CostTypeTemplate;
  public name: TextInputLogic;
  public allCostTypes: CostType[];
  public costTypeNameMaxLength = CostTypeDto.constraints.name.maxLength;
  public costTypeNameMinLength = CostTypeDto.constraints.name.minLength;

  // Experimental; remove when bs combo is ready
  useBsCombo = false;

  constructor(private costTypesFacade: CosttypesFacade, private costTypeService: CosttypeService) {
    this.name = new TextInputLogic();
    // TODO: Use validatorXXX here!
    this.name.validateKey = () => this.validateNameKey();
    this.name.validateBlur = () => this.validateNameBlur();
    // this.costTypes.push(new CostType(1, 'Labor'));
    // this.costTypes.push(new CostType(2, 'Equipment'));
    // this.costTypes.push(new CostType(3, 'Material'));
    // this.costTypes.push(new CostType(4, 'Subcontractor'));
    // this.costTypes.push(new CostType(5, 'Other'));
    this.costTypesTemplates = CostTypeTemplates.getTemplates();
  }

  ngOnInit() {
    if (!this.costType)
      this.costType = new CostType();

    this.costTypesFacade.allCosttypes$.subscribe(results => {
      this.allCostTypes = results.map(dto => { const costType = new CostType(); costType.loadFromDto(dto); return costType; });
    });

    this.name.setInitialValue(this.costType.name);

    var moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);

    let moreMenuClicked = new DropdownItem(LocalizationManager.getElementText('Duplicate'));
    moreMenuClicked.key = MoreKeys.Duplicate;
    this.moreItems.push(moreMenuClicked);

    this.costTypeTemplate = CostTypeTemplates.matchTemplate(this.costType);

    this.costTypesFacade.updateError$.subscribe(error => {
      if (error != null && this.costType != null && error.costType != null && error.costType.id === this.costType.id) {
        let statusCode: string;
        let errorMessage: string;

        let e: string[] = error.error.split('-');

        if (e.length > 1) {
          statusCode = e[0];
          errorMessage = e[1];
        }
        else {
          statusCode = '';
          errorMessage = e[0];
        }

        if (statusCode === '424') {
          this.costTypeTemplate = CostTypeTemplates.matchTemplate(error.costType);
          CostTypeTemplates.copyTemplate(this.costType, this.costTypeTemplate);
          this.showCostTypeCantChangeModal();
        }

        this.costTypesFacade.clearCostTypeEditError();
      }
    });
  }

  ngOnDestroy(): void {
    this.costTypesFacade.clearCostTypeEditError();
  }

  ngOnChanges(): void {
    this.costTypeTemplate = CostTypeTemplates.matchTemplate(this.costType);
  }

  get toolTipCostTypeName() {
    return this.name.hasValue ? this.name.value : '';
  }

  applyNameChanges() {
    this.saveOrUpdate();
  }

  validateCostTypeCombo(bsComboBoxComponent: any) {
    var bsComboComponent = bsComboBoxComponent as BsComboBoxComponent;

    if (this.name.hasError && bsComboComponent && bsComboComponent.selectedItem != undefined) {
      bsComboComponent.isError = false;
      bsComboComponent.focused = false;
    }

    if (bsComboComponent && bsComboComponent.selectedItem == undefined) {
      bsComboComponent.isError = true;
      this.costType.isInEditState = true;
      return false;
    }
    else {
      bsComboComponent.isError = false;
      bsComboBoxComponent.focused = false;
    }
  }

  validateDataBlur(event: KeyboardEvent, bsComboBoxComponent: any) {
    var bsComboComponent = bsComboBoxComponent as BsComboBoxComponent;
    if (event.keyCode != Key.Tab) {
      if (!(this.name.hasError && bsComboComponent.hasError)) {
        bsComboComponent.isError = false;
        bsComboComponent.focused = false;
      }

      if (this.name.hasError) {
        return;
      }

      this.validateCostTypeCombo(bsComboComponent);

      if (this.name.hasError && bsComboComponent && bsComboComponent.selectedItem != undefined) {
        bsComboComponent.isError = false;
        bsComboComponent.focused = false;
      }
    }
  }

  validateChanges(): boolean {

    if (this.name.hasError) {
      return false;
    }

    if (this.name.value == undefined) {
      return false;
    }
    const name = this.name.value.trim();

    if (this.costTypeTemplate == undefined) {
      return false;
    }

    if (name.length == 0)
      return false;

    return true;
  }

  saveOrUpdate() {
    const name = this.name.value.trim();
    if (this.isNewRow) {
      this.costTypeService.getExisitingCostTypeData(name).subscribe(data => {
        if (data) {
          this.costType.loadFromDto(data);
          this.costTypeTemplate = CostTypeTemplates.matchTemplate(this.costType);
          this.costTypesFacade.restoreCostType(data);
          this.costType.isInEditState = false;
        } else {
          if (!this.validateChanges()) {
            return;
          }
          const costTypeDto = this.costType.toDto();

          costTypeDto.name = name;
          CostTypeTemplates.copyTemplate(costTypeDto, this.costTypeTemplate);

          // commented this out - template order in not the order that should be used when saving
          /*
          costTypeDto.order = this.costTypeTemplate.order;
          */
          // not sure why this was here
          /*
          costTypeDto.displayNameCode = this.costTypeTemplate.displayNameCode;
          */

          // commented this out - copyTemplate above is used to accomplish this
          /*
          const dontMatch: string[] = ["code", "name", "order", "id", "iconName", "lastModified"];
          Object.keys(this.costTypeTemplate).forEach(key => {
            if (!dontMatch.includes(key)) {
              costTypeDto[key] = this.costTypeTemplate[key];
            }
          });
          */

          this.costTypesFacade.createCostType(costTypeDto);

          // we need more than just the id that was created, server may have made other changes
          /*
          this.costTypesFacade.createdId$.subscribe(createdId => {
            if (createdId && this.costType.id == null)
              this.costType.id = createdId.toString();
          });
          */
          this.costTypesFacade.getCreated$.subscribe(created => {
            if (created && this.costType.id == null) {
              Object.assign(this.costType, created);
              this.onNewRow.emit(this.costType.id);
            }
          });
        }
      });

    } else {
      if (!this.validateChanges()) {
        return;
      }

      this.costTypeService.getExisitingCostTypeData(name, this.costType.id).subscribe(result => {
        if (result) {
          this.costTypesFacade.restoreCostType(result);
          this.costTypesFacade.hardDeleteCostType(this.costType.id);
          this.costTypesFacade.loadAllCostTypes();
          this.costType.isInEditState = false;
        } else {
          const nameof = <T>(name: keyof T) => name;
          this.applyChanges(this.name, nameof<CostTypeDto>('name'));
        }
      }, error => {
        if (error) {
          this.name.setInitialValue(this.costType.name);
          this.showCostCategoryCantChangeModal();
          return;
        }
      });
    }
    //this.onUpdatedRow.emit(this.costtype)
  }

  applyChanges(textLogic: TextInputLogic, costFieldName: string) {
    if (this.isNewRow) {
      return;
    }

    if (!this.validateChanges()) {
      return;
    }

    if (textLogic.value == undefined) {
      return;
    }

    const costField = this.costType[costFieldName];
    const trim = textLogic.value.trim();
    if (costField == undefined && trim == '')
      return;

    if (costField == trim && this.costTypeTemplate === CostTypeTemplates.matchTemplate(this.costType)) {
      return;
    }

    // if the trim is diff from what the user entered, force the trim into the textInput
    if (trim != textLogic.value)
      textLogic.setValueDirect(trim);

    //let values = new CostTypeDto();
    //values[costFieldName] = trim;
    //this.costType[costFieldName] = trim;

    const patch = new JsonPatch();
    patch.replace(costFieldName, trim);

    const dropDownValues = {};
    CostTypeTemplates.copyTemplate(dropDownValues, this.costTypeTemplate);

    Object.keys(dropDownValues).forEach(key => {
      patch.replace(key, dropDownValues[key]);
    });

    this.costType.name = this.name.value;
    CostTypeTemplates.copyTemplate(this.costType, this.costTypeTemplate);

    this.costTypesFacade.editCostType(this.costType.toDto(), patch);

    // TODO
    // We need some sort of this.costTypesFacade.updated$ we can subscribe
    // to to get changes made by the server when the update completes.  In this
    // case the server might change the order or recreate a code field or whatever.
    // Then we can do something like:
    // this.costTypesFacade.updated$.subscribe( update =>
    // if (update)
    //    Object.assign(this.costType, update);
    //);
    this.onUpdatedRow.emit(this.costType);
  }

  templateComboBoxChanged(key: string) {
    let selectedTemplate = this.costTypesTemplates.find(x => x.id === key);
    if (selectedTemplate) {
      this.costTypeTemplate = selectedTemplate;
      if (!this.validateChanges()) {
        return;
      }
      this.saveOrUpdate();
    }
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];
    const canDelete = !(this.costType.pendingDelete || this.costType.pendingDuplicate);
    const canDuplicate = !(
      this.costType.isInEditState ||
      this.costType.pendingDelete ||
      this.costType.pendingDuplicate
    );

    if (canDuplicate) {
      const duplicateEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Duplicate);
      available.push(duplicateEntry);
    }

    const newResults = this.allCostTypes.filter(x => x.isDeleted === null || x.isDeleted === undefined || x.isDeleted === false);
    if (newResults.length > 1 || this.costType.isInEditState) {
      if (canDelete) {
        const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
        available.push(deleteEntry);
      }
    }
    return available;
  }

  moreClicked(key: string) {
    if (this.costType.isInEditState && key != MoreKeys.Delete)
      return;

    if (this.costType.isLocked && key == MoreKeys.Delete)
      return;

    if (this.name.hasError && key == MoreKeys.Duplicate)
      return

    this.onMoreMenu.emit(key);
  }

  validateNameKey(): boolean {
    if (this.name.value.length > this.costTypeNameMaxLength) {
      this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.name.errorArgs = { maxLength: this.costTypeNameMaxLength };
      this.hasError.emit(true)
      this.costType.isInEditState = true;
      return false;
    }

    this.name.errorCode = '';
    this.hasError.emit(false)
    this.costType.isInEditState = false;
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.name.hasValue || this.name.value.trim() == '') {
      this.name.errorCode = 'FieldDataError_FieldIsRequired';
      this.costType.isInEditState = true;
      return false;
    }

    if (this.name.dirty && this.name.value != undefined) {
      let trim = this.name.value.trim();
      if (this.name.value != trim)
        this.name.value = trim;

      // better to check min length on Blur rather than Key
      if (this.name.value.length < this.costTypeNameMinLength) {
        this.name.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.name.errorArgs = { minLength: this.costTypeNameMinLength };
        this.costType.isInEditState = true;
        return false;
      }

      if (this.name.value.length > this.costTypeNameMaxLength) {
        this.name.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.name.errorArgs = { maxLength: this.costTypeNameMaxLength };
        this.costType.isInEditState = true;
        return false;
      }

      if (this.name.dirty && this.name.value != undefined) {
        let idInUse = this.allCostTypes.any(i => i.id === this.costType.id);
        if (!idInUse) {
          let nameInUse = this.allCostTypes.any(p => p.name.toLowerCase() === this.name.value.toLowerCase() && !p.isDeleted);
          this.name.errorCode = nameInUse ? 'FieldDataError_CostTypeAlreadyExists' : '';
        }
        if (this.name.hasError) {
          this.costType.isInEditState = true;
          return false;
        }
      }

      const nameInUse = this.allCostTypes && this.allCostTypes.any(r => r.id !== this.costType.id && r.name.toLowerCase() === this.name.value.toLowerCase() && !r.isDeleted)
      if (nameInUse) {
        this.name.errorCode = nameInUse ? 'FieldDataError_CostTypeAlreadyExists' : '';
        this.name.errorArgs = { assetType: this.nomenclatureAssetTypeCostType }
      }
    }
    if (this.name.hasError) {
      this.costType.isInEditState = true;
      return false;
    } else {
      this.costType.isInEditState = false;
      return true;
    }
  }

  get nomenclatureAssetTypeCostType(): string {
    return 'CostCategory';
  }

  get isNewRow(): boolean {
    return this.costType.id == undefined || this.costType.id == null;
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


  @HostListener('document:keyup', ['$event.key'])
  onTabEsc(key: string) {
    switch (key) {
      case 'Escape':
        if (this.isNewRow) {
          if ((this.name.value == undefined && this.costTypeTemplate == undefined)
            || (this.name.value !== undefined && this.costTypeTemplate == undefined)
            || (this.name.value == undefined && this.costTypeTemplate !== undefined)
            || (this.name.hasError && this.costTypeTemplate !== undefined)
            || this.name.errorCode == 'FieldDataError_FieldIsRequired' || this.name.value.trim() == '') {
            this.onEscNewRow.emit(this.costType);
          }
          else if ((this.costTypeTemplate !== undefined && this.name.errorCode == 'FieldDataError_FieldIsRequired')) {
            return;
          }
          else if (this.name.value || this.name.value.trim() == '') {
            this.name.revertToOriginal();
          }
        }
    }
  }

  private showCostTypeCantChangeModal() {
    if (this.costTypeCantChangeModal) {
      const data = new BaseModalData();
      data.modalClass = "modal-lg";
      data.width = "560px";

      data.title = LocalizationManager.getElementText('CostTypeCantChangeWarning_Title');
      data.paragraphs = [
        LocalizationManager.getElementText('CostTypeCantChangeWarning_Paragraph')
      ];

      data.okText = LocalizationManager.getElementText('Generic_OK');

      this.costTypeCantChangeModal.init(data);
      this.costTypeCantChangeModal.show();
    }
  }
  
  private showCostCategoryCantChangeModal() {
    if (this.costCategoryCantChangeModal) {
      const data = new BaseModalData();
      data.modalClass = "modal-lg";
      data.width = "560px";

      data.title = LocalizationManager.getElementText('CostCategoryCantChangeWarning_Title');
      data.paragraphs = [
        LocalizationManager.getElementText('CostCategoryCantChangeWarning_Paragraph')
      ];

      data.okText = LocalizationManager.getElementText('Generic_OK');

      this.costCategoryCantChangeModal.init(data);
      this.costCategoryCantChangeModal.show();
    }
  }
}
