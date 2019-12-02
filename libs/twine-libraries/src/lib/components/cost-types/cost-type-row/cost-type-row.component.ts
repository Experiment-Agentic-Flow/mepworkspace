import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnDestroy, HostListener } from '@angular/core';
import { TextInputLogic } from '../../../common/textinput/TextInputLogic';
import { DropdownItem } from '../../../common/BaseDropdown';
import { CostTypeDto } from '../../../../../../../apps/twineui/src/app/dto/costtype';
import { CostTypeVM as CostType } from '../../../../../../../apps/twineui/src/app/viewModel/costtype';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { LocalizationManager } from '../../../common/localization/LocalizationManager';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { CostTypeTemplates, CostTypeTemplate } from "./cost-type-templates";
import { ComboBoxComponent } from '../../../common/combobox/ComboBoxComponent';
import { Key } from "wijmo/wijmo"
import { BsComboBoxComponent } from '../../../common/BsComboBoxComponent';
import { BsSimpleModalComponent } from '../../../common/modals/bs-simple-modal.component';
import { BaseModalData } from '../../../common/modals/bs-base-modal';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { EditingCostTypeRow } from './editing-cost-type-row';

@Component({
  selector: 'hcworkspace-cost-type-row',
  templateUrl: './cost-type-row.component.html',
  styleUrls: ['./cost-type-row.component.scss']
})
export class CostTypeRowComponent implements OnInit, OnDestroy {
  @Input('costType') set setCostType(value: EditingCostTypeRow) {
    if (value) {
      this.costType = value;
    }
  }

  @Input('allCostTypes') set setAllCostTypes(value: EditingCostTypeRow[]) {
    if (value) {
      this.allCostTypes = value;
    }
  }
  @Input('divCostTypeRow') set setDivCostTypeRow(value: HTMLElement) {
    if (value) {
      this.costType.divCostTypeRow = value;
    }
  }

  @Output() onNewRow = new EventEmitter<string>();
  @Output() onUpdatedRow = new EventEmitter<CostType>();
  @Output() onEscNewRow = new EventEmitter<CostType>();
  @Output() onMoreMenu = new EventEmitter<string>();
  moreMenuItems: DropdownItem[] = [];
  @Input() isDisabled: boolean;
  @Output() hasError = new EventEmitter<Boolean>()

  @Output() onNewRowDelete: EventEmitter<EditingCostTypeRow> = new EventEmitter();

  // ED: Added to fix prod compile error.
  @ViewChild('comboBoxCostType', { static: false }) comboBoxCostType: ComboBoxComponent;
  @ViewChild('costTypeCantChangeModal', { static: true }) costTypeCantChangeModal: BsSimpleModalComponent;
  @ViewChild('costCategoryCantChangeModal', { static: true }) costCategoryCantChangeModal: BsSimpleModalComponent;
  @ViewChild('textName', { static: false })
  set setTextName(value: TextInputComponent) {
    if (this.costType) {
      this.costType.nameInput = value;
    }
  }

  costType: EditingCostTypeRow;
  allCostTypes: EditingCostTypeRow[];

  private unsubscribe = new Subject<void>();

  public costTypesTemplates: CostTypeTemplate[] = [];
  public costTypeTemplate: CostTypeTemplate;
  public costTypeNameMaxLength = CostTypeDto.constraints.name.maxLength;
  public costTypeNameMinLength = CostTypeDto.constraints.name.minLength;

  constructor(private costTypesFacade: CosttypesFacade, private costTypeService: CosttypeService) {
    this.costTypesTemplates = CostTypeTemplates.getTemplates();
  }

  ngOnInit() {
    this.costType.nameLogic.validateKey = () => this.validateNameKey();
    this.costType.nameLogic.validateBlur = () => this.validateNameBlur();

    this.costTypesFacade.updateError$.subscribe(error => {
      if (error != null && this.costType != null && error.costType != null && error.costType.id === this.costType.costType.id) {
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

    let moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    moreMenuItems = new DropdownItem(LocalizationManager.getElementText('Duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    this.moreMenuItems.push(moreMenuItems);
  }

  ngOnDestroy(): void {
    this.costTypesFacade.clearCostTypeEditError();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  ngOnChanges(): void {
    this.costTypeTemplate = this.costType.costTypeTemplate;
  }

  get toolTipCostTypeName() {
    return this.costType.nameLogic.hasValue ? this.costType.nameLogic.value : '';
  }

  applyNameChanges() {
    this.saveOrUpdate();
  }

  validateCostTypeCombo(bsComboBoxComponent: BsComboBoxComponent) {
    if (this.costType.nameLogic.hasError && bsComboBoxComponent && bsComboBoxComponent.selectedItem != undefined) {
      bsComboBoxComponent.isError = false;
      bsComboBoxComponent.focused = false;
    }

    if (bsComboBoxComponent && bsComboBoxComponent.selectedItem == undefined) {
      bsComboBoxComponent.isError = true;
      this.costType.costType.isInEditState = true;
      return false;
    }
    else {
      bsComboBoxComponent.isError = false;
      bsComboBoxComponent.focused = false;
    }
  }

  validateDataBlur(event, bsComboBoxComponent: BsComboBoxComponent) {
    if (!(this.costType.nameLogic.hasError && bsComboBoxComponent.hasError)) {
      bsComboBoxComponent.isError = false;
      bsComboBoxComponent.focused = false;
    }

    if (this.costType.nameLogic.hasError) {
      return;
    }

    this.validateCostTypeCombo(bsComboBoxComponent);

    if (this.costType.nameLogic.hasError && bsComboBoxComponent && bsComboBoxComponent.selectedItem != undefined) {
      bsComboBoxComponent.isError = false;
      bsComboBoxComponent.focused = false;
    }
  }

  validateChanges(): boolean {

    if (this.costType.nameLogic.hasError) {
      return false;
    }

    if (this.costType.nameLogic.value == undefined) {
      return false;
    }

    if (this.costTypeTemplate == undefined) {
      return false;
    }

    if (this.costType.nameText.length == 0)
      return false;

    return true;
  }

  saveOrUpdate() {
    if (this.costType.isNewCostType) {
      this.costTypeService.getExisitingCostTypeData(this.costType.nameText).pipe(takeUntil(this.unsubscribe)).subscribe(data => {
        if (data) {
          this.costType.costType.loadFromDto(data);
          this.costTypeTemplate = this.costType.costTypeTemplate;
          this.costTypesFacade.restoreCostType(data);
          this.costType.costType.isInEditState = false;
        }
      });

      if (!this.validateChanges()) {
        return;
      }

      const costTypeDto = this.costType.costType.toDto();
      costTypeDto.name = name;
      CostTypeTemplates.copyTemplate(costTypeDto, this.costTypeTemplate);

      this.costTypesFacade.createCostType(costTypeDto);

      this.costTypesFacade.getCreated$.subscribe(created => {
        if (created && this.costType.costType.id == null) {
          Object.assign(this.costType, created);
          this.onNewRow.emit(this.costType.costType.id);
        }
      });

    } else {
      if (!this.validateChanges()) {
        return;
      }
      this.costTypeService.getExisitingCostTypeData(this.costType.nameText, this.costType.costType.id).pipe(takeUntil(this.unsubscribe)).subscribe(result => {
        if (result) {
          this.costTypesFacade.restoreCostType(result);
          this.costTypesFacade.hardDeleteCostType(this.costType.costType.id);
          this.costTypesFacade.loadAllCostTypes();
          this.costType.costType.isInEditState = false;
        } else {
          const nameof = <T>(name: keyof T) => name;
          this.applyChanges(this.costType.nameLogic, nameof<CostTypeDto>('name'));
        }
      }, error => {
        if (error) {
          this.costType.nameLogic.setInitialValue(this.costType.nameText);
          this.showCostCategoryCantChangeModal();
          return;
        }
      });
    }
    //this.onUpdatedRow.emit(this.costtype)
  }

  applyChanges(textLogic: TextInputLogic, costFieldName: string) {
    if (this.costType.isNewCostType) {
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

    if (costField == trim && this.costTypeTemplate === this.costType.costTypeTemplate) {
      return;
    }

    // if the trim is diff from what the user entered, force the trim into the textInput
    if (trim != textLogic.value)
      textLogic.setValueDirect(trim);

    const patch = new JsonPatch();
    patch.replace(costFieldName, trim);

    const dropDownValues = {};
    CostTypeTemplates.copyTemplate(dropDownValues, this.costTypeTemplate);

    Object.keys(dropDownValues).forEach(key => {
      patch.replace(key, dropDownValues[key]);
    });

    CostTypeTemplates.copyTemplate(this.costType, this.costTypeTemplate);

    this.costTypesFacade.editCostType(this.costType.costType.toDto(), patch);
    this.onUpdatedRow.emit(this.costType.costType);
  }

  templateComboBoxChanged(key: string) {
    let selectedTemplate = this.costTypesTemplates.find(x => x.id === key);
    if (selectedTemplate) {
      this.costType.costTypeTemplate = selectedTemplate;
      if (!this.validateChanges()) {
        return;
      }
      this.saveOrUpdate();
    }
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];

    if (this.moreMenuItems != null && this.moreMenuItems.length > 0) {
      const canDelete = !(this.costType.costType.pendingDelete || this.costType.costType.pendingDuplicate);
      const canDuplicate = !(
        this.costType.costType.isInEditState ||
        this.costType.costType.pendingDelete ||
        this.costType.costType.pendingDuplicate
      );

      if (canDuplicate) {
        const duplicateEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Duplicate);
        available.push(duplicateEntry);
      }

      const newResults = this.allCostTypes.filter(x => x.costType.isDeleted === null || x.costType.isDeleted === undefined || x.costType.isDeleted === false);
      if (newResults.length > 1 || this.costType.costType.isInEditState) {
        if (canDelete) {
          const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
          available.push(deleteEntry);
        }
      }
    }

    return available;
  }

  validateNameKey(): boolean {
    if (this.costType.nameLogic.value.length > this.costTypeNameMaxLength) {
      this.costType.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
      this.costType.nameLogic.errorArgs = { maxLength: this.costTypeNameMaxLength };
      this.hasError.emit(true)
      this.costType.costType.isInEditState = true;
      return false;
    }

    this.costType.nameLogic.errorCode = '';
    this.hasError.emit(false)
    this.costType.costType.isInEditState = false;
    return true;
  }

  validateNameBlur(): boolean {
    if (!this.costType.nameLogic.hasValue || this.costType.nameLogic.value.trim() == '') {
      this.costType.nameLogic.errorCode = 'FieldDataError_FieldIsRequired';
      this.costType.costType.isInEditState = true;
      return false;
    }

    if (this.costType.nameLogic.dirty && this.costType.nameLogic.value != undefined) {

      // better to check min length on Blur rather than Key
      if (this.costType.nameText.length < this.costTypeNameMinLength) {
        this.costType.nameLogic.errorCode = 'FieldDataError_FieldMustBeMoreChars';
        this.costType.nameLogic.errorArgs = { minLength: this.costTypeNameMinLength };
        this.costType.costType.isInEditState = true;
        return false;
      }

      if (this.costType.nameText.length > this.costTypeNameMaxLength) {
        this.costType.nameLogic.errorCode = 'FieldDataError_FieldMustBeFewerChars';
        this.costType.nameLogic.errorArgs = { maxLength: this.costTypeNameMaxLength };
        this.costType.costType.isInEditState = true;
        return false;
      }

      if (this.costType.nameLogic.dirty && this.costType.nameLogic.value != undefined) {
        let idInUse = this.allCostTypes.any(i => i.costType.id === this.costType.costType.id);
        if (!idInUse) {
          let nameInUse = this.allCostTypes.any(p => p.costType.name.toLowerCase() === this.costType.nameText.toLowerCase() && !p.costType.isDeleted);
          this.costType.nameLogic.errorCode = nameInUse ? 'FieldDataError_CostTypeAlreadyExists' : '';
        }
        if (this.costType.nameLogic.hasError) {
          this.costType.costType.isInEditState = true;
          return false;
        }
      }

      const nameInUse = this.allCostTypes && this.allCostTypes.any(r => r.costType.id !== this.costType.costType.id && r.costType.name.toLowerCase() === this.costType.nameText.toLowerCase() && !r.costType.isDeleted)
      if (nameInUse) {
        this.costType.nameLogic.errorCode = nameInUse ? 'FieldDataError_CostTypeAlreadyExists' : '';
        this.costType.nameLogic.errorArgs = { assetType: this.nomenclatureAssetTypeCostType }
      }
    }
    if (this.costType.nameLogic.hasError) {
      this.costType.costType.isInEditState = true;
      return false;
    } else {
      this.costType.costType.isInEditState = false;
      return true;
    }
  }

  get nomenclatureAssetTypeCostType(): string {
    return 'CostCategory';
  }

  get getColor() {
    if (this.costType.isNewCostType) {
      return 'rgb(207, 225, 238)';
    } else {
      return '';
    }
  }

  get borderBottom() {
    if (this.costType.isNewCostType) {
      return 'none';
    } else {
      return null;
    }
  }

  @HostListener('document:keyup', ['$event.key'])
  onTabEsc(key: string) {
    switch (key) {
      case 'Escape':
        if (this.costType.isNewCostType) {
          if ((this.costType.nameLogic.value == undefined && this.costTypeTemplate == undefined)
            || (this.costType.nameLogic.value !== undefined && this.costTypeTemplate == undefined)
            || (this.costType.nameLogic.value == undefined && this.costTypeTemplate !== undefined)
            || (this.costType.nameLogic.hasError && this.costTypeTemplate !== undefined)
            || this.costType.nameLogic.errorCode == 'FieldDataError_FieldIsRequired' || this.costType.nameLogic.value.trim() == '') {
            this.onEscNewRow.emit(this.costType.costType);
          }
          else if ((this.costTypeTemplate !== undefined && this.costType.nameLogic.errorCode == 'FieldDataError_FieldIsRequired')) {
            return;
          }
          else if (this.costType.nameLogic.value || this.costType.nameText == '') {
            this.costType.nameLogic.revertToOriginal();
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

  onMoreMenuItem(key: string) {
    if (key === MoreKeys.Delete) {
      if (this.costType.isNewCostType) {
        this.onNewRowDelete.emit(this.costType);
      } else {
        if (
          this.allCostTypes.any(
            u => !u.costType.isDeleted && u.costType.id != this.costType.costType.id
          )) {
          if (this.costType.showCantDeleteModal) {
            this.costType.showCantDeleteModal();
          }
        } else {
          this.costType.pendingDelete = true;
          this.deleteCostType();
        }
      }
    }
  }

  deleteCostType() {
    this.costTypesFacade.deleteCostType(this.costType.costType.id);
  }
}
