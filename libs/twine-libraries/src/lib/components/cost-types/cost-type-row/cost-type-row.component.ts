import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { DropdownItem } from '../../../common/BaseDropdown';
import { CostTypeDto } from '../../../../../../../apps/twineui/src/app/dto/costtype';
import { CostTypeVM as CostType } from '../../../../../../../apps/twineui/src/app/viewModel/costtype';
import { CosttypesFacade } from '@hcworkspace/twine-persist';
import { MoreKeys } from '../../../common/MoreMenuComponent';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { CostTypeTemplates, CostTypeTemplate } from "./cost-type-templates";
import { BsComboBoxComponent } from '../../../common/BsComboBoxComponent';
import { BsSimpleModalComponent } from '../../../common/modals/bs-simple-modal.component';
import { BaseModalData } from '../../../common/modals/bs-base-modal';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { EditingCostTypeRow } from './editing-cost-type-row';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { SnackbarEntryActionType } from '../../../common/snackbar/SnackbarEntry';
import { TranslocoService } from '@ngneat/transloco';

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

  @ViewChild('textCostCategory', { static: false })
  set setTextCostCategory(value: TextInputComponent) {
    if (this.costType) {
      this.costType.nameInput = value;
    }
  }

  moreMenuItems: DropdownItem[] = [];

  @Output() onNewRowDelete: EventEmitter<EditingCostTypeRow> = new EventEmitter();

  // ED: Added to fix prod compile error.
  @ViewChild('bsComboBoxCostType', { static: false }) comboBoxCostType: BsComboBoxComponent;
  @ViewChild('costTypeCantChangeModal', { static: false }) costTypeCantChangeModal: BsSimpleModalComponent;
  @ViewChild('costCategoryCantChangeModal', { static: false }) costCategoryCantChangeModal: BsSimpleModalComponent;

  costType: EditingCostTypeRow;
  allCostTypes: EditingCostTypeRow[];

  private unsubscribe = new Subject<void>();

  public costTypesTemplates: CostTypeTemplate[] = [];
  public costTypeNameMaxLength = CostTypeDto.constraints.name.maxLength;
  public costTypeNameMinLength = CostTypeDto.constraints.name.minLength;

  constructor(private costTypesFacade: CosttypesFacade, private costTypeService: CosttypeService, private readonly _snackbarService: SnackbarService, private translation: TranslocoService) {
  }

  ngOnInit() {
    this.costType.nameLogic.validateKey = () => this.validateNameKey();
    this.costType.nameLogic.validateBlur = () => this.validateNameBlur();

    this.costTypesFacade.updateError$.subscribe(error => {
      if (error != null && this.costType != null && error.costType != null && error.costType.id === this.costType.costType.id) {
        let statusCode: string;

        let e: string[] = error.error.split('-');

        if (e.length > 1) {
          statusCode = e[0];
        }
        else {
          statusCode = '';
        }

        if (statusCode === '424') {
          this.costType.costTypeTemplate = CostTypeTemplates.matchTemplate(error.costType);
          this.showCostTypeCantChangeModal();
        }

        this.costTypesFacade.clearCostTypeEditError();
      }
    });

    this.translation.langChanges$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
        this.loadCostTypeTemplates();
      });

    this.translation.events$.pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
        this.loadCostTypeTemplates();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();

    let moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);

    moreMenuItems = new DropdownItem(this.translation.translate('duplicate'));
    moreMenuItems.key = MoreKeys.Duplicate;
    this.moreMenuItems.push(moreMenuItems);
  }

  loadCostTypeTemplates() {
    let translocoCostType = {};
    let translocoCommon = 'costTypes.costTypeTemplate.';
    translocoCostType["labor"] = `${translocoCommon}labor`;
    translocoCostType["equipment"] = `${translocoCommon}equipment`;
    translocoCostType["material"] = `${translocoCommon}material`;
    translocoCostType["subcontractor"] = `${translocoCommon}subcontractor`;
    translocoCostType["other"] = `${translocoCommon}other`;

    let costTypeTemplates = [];

    for (let costTypeTemplate of CostTypeTemplates.getTemplates()) {
      costTypeTemplates.push({
        ...costTypeTemplate,
        name: this.translation.translate(translocoCostType[costTypeTemplate.name.toLowerCase()])
      });
    }

    this.costTypesTemplates = [...costTypeTemplates];
    // this.costTypeTemplateId = undefined;

    // setTimeout(() => {
    //   this.costTypeTemplateId = this.costType.costTypeTemplate.id;
    // }, 0)
  }

  saveOrUpdate() {
    if (this.costType.costTypeHasError)
      return;

    if (this.costType.isNewCostType) {
      if (!this.costType.isCreateSave) {
        this.costType.isCreateSave = true;
        this.costTypeService.getExisitingCostTypeData(this.costType.name).pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (data) {
            this.costType.costType.loadFromDto(data);
            this.costType.isCreateSave = false;
            this.costType.applyVMChanges(true);
            this.allCostTypes.findAndRemove(ct => ct.costType.id === data.id);
            this.costTypesFacade.restoreCostType(data.id);
            this.costType.pendingRestore = true;
          }
          else {
            const costTypeDto = this.costType.toCostTypeVM().toDto();
            CostTypeTemplates.copyTemplate(costTypeDto, this.costType.costTypeTemplate);

            this.costTypesFacade.createCostType(costTypeDto);
          }
        });
      }
    } else {
      if (this.costType.name !== this.costType.costType.name) {
        this.costTypeService.getExisitingCostTypeData(this.costType.name, this.costType.costType.id).pipe(takeUntil(this.unsubscribe)).subscribe(result => {
          if (result) {
            this.costTypesFacade.hardDeleteCostType(this.costType.costType.id);
            this.costTypesFacade.restoreCostType(result.id);
          } else {
            this.applyChanges();
          }
        }, error => {
          if (error) {
            this.costType.nameLogic.setInitialValue(this.costType.costType.name);
            this.showCostCategoryCantChangeModal();
            return;
          }
        });
      }
      else if (this.costType.costTypeTemplate !== this.costType.originalCostTypeTemplate) {
        this.applyChanges();
      }
    }
  }

  applyChanges() {
    const patch = new JsonPatch();
    const costTypeDto = this.costType.toCostTypeVM().toDto();

    if (this.costType.name !== this.costType.costType.name) {
      patch.replace('name', costTypeDto.name);
    }

    if (this.costType.costTypeTemplate !== this.costType.originalCostTypeTemplate) {
      let costTypeTemplate = {};
      CostTypeTemplates.copyTemplate(costTypeTemplate, this.costType.costTypeTemplate);

      patch.replace('iconName', costTypeDto.iconName)

      Object.keys(costTypeTemplate).forEach(key => {
        patch.replace(key, costTypeTemplate[key]);
      });
    }

    this.costTypesFacade.editCostType(costTypeDto, patch);
  }

  templateComboBoxChanged(key: string) {
    let costTypeTemplates = CostTypeTemplates.getTemplates();
    let selectedTemplate = costTypeTemplates.find(x => x.id === key);
    if (selectedTemplate) {
      this.costType.costTypeTemplate = selectedTemplate;
      this.saveOrUpdate();
    }
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];

    if (this.moreMenuItems != null && this.moreMenuItems.length > 0) {
      const canDelete = !(this.costType.costType.pendingDelete || this.costType.costType.pendingDuplicate);
      const canDuplicate = !(
        this.costType.costType.pendingDelete ||
        this.costType.costType.pendingDuplicate || this.costType.isNewCostType || this.costType.costTypeHasError
      );

      if (canDuplicate) {
        const duplicateEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Duplicate);
        available.push(duplicateEntry);
      }

      const newResults = this.allCostTypes.filter(x => !x.costType.isDeleted);
      if (newResults.length > 1) {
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
      this.costType.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.costType.nameLogic.errorArgs = { maxLength: this.costTypeNameMaxLength };
      return false;
    }

    this.costType.nameLogic.errorCode = '';
    return true;
  }

  validateNameBlur(): boolean {
    if (this.costType.nameLogic.value !== this.costType.name) {
      this.costType.nameLogic.setValueDirect(this.costType.name);
    }

    if (!this.costType.nameLogic.hasValue || this.costType.nameLogic.value.trim() == '') {
      this.costType.nameLogic.errorCode = 'fieldIsRequired';
      return false;
    }

    if (!this.costType.nameLogic.hasError && this.costType.nameLogic.dirty) {
      // better to check min length on Blur rather than Key
      if (this.costType.name.length < this.costTypeNameMinLength) {
        this.costType.nameLogic.errorCode = 'fieldMustBeMoreChars';
        this.costType.nameLogic.errorArgs = { minLength: this.costTypeNameMinLength };
        return false;
      }

      const nameInUse = this.allCostTypes && this.allCostTypes.any(r => !r.costType.isDeleted && r.costType.id !== this.costType.costType.id && r.costType.name.toLowerCase() === this.costType.name.toLowerCase())
      if (nameInUse) {
        this.costType.nameLogic.errorCode = nameInUse ? 'costTypeAlreadyExists' : '';
        this.costType.nameLogic.errorArgs = { assetType: 'CostCategory' }
      }
    }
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

  // @HostListener('document:keyup', ['$event.key'])
  // onTabEsc(key: string) {
  //   switch (key) {
  //     case 'Escape':
  //       if (this.costType.isNewCostType) {
  //         if ((this.costType.nameLogic.value == undefined && this.costTypeTemplate == undefined)
  //           || (this.costType.nameLogic.value !== undefined && this.costTypeTemplate == undefined)
  //           || (this.costType.nameLogic.value == undefined && this.costTypeTemplate !== undefined)
  //           || (this.costType.nameLogic.hasError && this.costTypeTemplate !== undefined)
  //           || this.costType.nameLogic.errorCode == 'fieldIsRequired' || this.costType.nameLogic.value.trim() == '') {
  //           this.onEscNewRow.emit(this.costType.costType);
  //         }
  //         else if ((this.costTypeTemplate !== undefined && this.costType.nameLogic.errorCode == 'fieldIsRequired')) {
  //           return;
  //         }
  //         else if (this.costType.nameLogic.hasValue || this.costType.name == '') {
  //           this.costType.nameLogic.revertToOriginal();
  //         }
  //       }
  //   }
  // }

  showCostTypeCantChangeModal() {
    if (this.costTypeCantChangeModal) {
      const data = new BaseModalData();
      data.modalClass = "modal-lg";
      data.width = "560px";

      data.title = this.translation.translate('costTypes.modalPopup.CostTypeCantChangeWarningTitle');
      data.paragraphs = [
        this.translation.translate('costTypes.modalPopup.CostTypeCantChangeWarningParagraph')
      ];

      data.okText = this.translation.translate('ok');

      this.costTypeCantChangeModal.init(data);
      this.costTypeCantChangeModal.show();
    }
  }

  showCostCategoryCantChangeModal() {
    if (this.costCategoryCantChangeModal) {
      const data = new BaseModalData();
      data.modalClass = "modal-lg";
      data.width = "560px";

      data.title = this.translation.translate('costTypes.modalPopup.CostCategoryCantChangeWarningTitle');
      data.paragraphs = [
        this.translation.translate('costTypes.modalPopup.CostCategoryCantChangeWarningParagraph')
      ];
      data.okText = this.translation.translate('ok');

      this.costCategoryCantChangeModal.init(data);
      this.costCategoryCantChangeModal.show();
    }
  }

  onMoreMenuItem(key: string) {
    if (key === MoreKeys.Delete) {
      if (this.costType.isNewCostType) {
        this.onNewRowDelete.emit(this.costType);
      } else {
        this.costType.pendingDelete = true;
        this.deleteCostType();
      }
    }

    if (key === MoreKeys.Duplicate) {
      this.duplicateCostType(this.costType.costType);
    }
  }

  deleteCostType() {
    this.costTypesFacade.deleteCostType(this.costType.costType.id);
  }

  duplicateCostType(costType: CostType) {
    // prevent duplicating while a duplicate already in progress
    if (costType.pendingDuplicate || costType.pendingDelete) {
      return;
    }
    let data = this.allCostTypes.any(i => i.costType.id === costType.id);
    if (data) {
      this.costTypesFacade.duplicateCostType(costType);
    }
  }

  get isDisabled(): boolean {
    if (this.costType.pendingDelete || (this._snackbarService.entry != undefined && this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo)) {
      return true;
    }

    if (this.costType.costTypeHasError) {
      return false;
    }

    if (this.costType.isNewCostType) {
      return this.costType.isCreateSave;
    }

    return this.allCostTypes.any(ct => ct.pendingRestore || (!ct.costType.isDeleted && ct.costType.id !== this.costType.costType.id && (ct.isNewCostType || ct.costTypeHasError || ct.pendingDelete)));
  }

  onCostTypeFocusOut() {
    if (!this.costType.costTypeTemplate) {
      this.comboBoxCostType.dropDownErrorCode = 'fieldIsRequired';
    }
  }

  costTypeRowFocusOut(event: FocusEvent) {
    let element = (event.relatedTarget as HTMLElement);

    if (!element || !this.costType.divCostTypeRow.contains(element) || element !== this.costType.nameInput.input.nativeElement && !document.getElementById('costtype-' + this.costType.costType.id).contains(element)) {
      this.costType.nameLogic.validateBlur();
      this.onCostTypeFocusOut();
    }
  }
}
