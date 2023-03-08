import { Component, OnInit, ViewChild, Input, Output, EventEmitter, OnDestroy, ElementRef } from '@angular/core';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CosttypesFacade } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  TextInputComponent,
  DropdownItem,
  BsSimpleModalComponent,
  SnackbarService,
  BaseModalData,
  SnackbarEntryActionType,
  BsComboBoxComponent,
  MoreKeys,
  SnackbarEntryMessageType
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { EditingCostTypeRow } from '../../editing-cost-type-row';
import { CostTypeTemplate, CostTypeTemplates } from '../../cost-type-templates';

@Component({
  selector: 'twineworkspace-cost-type-row',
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

  @Output() duplicate = new EventEmitter<string>();

  @ViewChild('textCostCategory')
  set setTextCostCategory(value: TextInputComponent) {
    if (this.costType) {
      this.costType.nameInput = value;
    }
  }

  moreMenuItems: DropdownItem[] = [];

  @Output() newRowDelete: EventEmitter<EditingCostTypeRow> = new EventEmitter();
  @Output() hasError: EventEmitter<boolean> = new EventEmitter();

  // ED: Added to fix prod compile error.
  @ViewChild('bsComboBoxCostType') comboBoxCostType: BsComboBoxComponent;
  @ViewChild('costTypeCantChangeModal') costTypeCantChangeModal: BsSimpleModalComponent;
  @ViewChild('costCategoryCantChangeModal') costCategoryCantChangeModal: BsSimpleModalComponent;
  @ViewChild('wbsRowItem') costTypeRowItem: ElementRef;

  costType: EditingCostTypeRow;
  allCostTypes: EditingCostTypeRow[];

  private unsubscribe = new Subject<void>();

  public costTypesTemplates: CostTypeTemplate[] = [];
  public costTypeNameMaxLength = CostTypeDto.constraints.name.maxLength;
  public costTypeNameMinLength = CostTypeDto.constraints.name.minLength;

  constructor(
    private costTypesFacade: CosttypesFacade,
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService,
    private costTypeService: CosttypeService
  ) {}

  ngOnInit() {
    this.costType.nameLogic.validateKey = () => this.validateNameKey();
    this.costType.nameLogic.validateBlur = () => this.validateNameBlur();

    this.costTypesFacade.updateError$.subscribe(error => {
      if (
        error != undefined &&
        this.costType != undefined &&
        error.costType != undefined &&
        error.costType.id === this.costType.costType.id
      ) {
        let statusCode: string;

        const e: string[] = error.error.split('-');

        if (e.length > 1) {
          statusCode = e[0];
        } else {
          statusCode = '';
        }

        if (statusCode === '424') {
          this.costType.costTypeTemplate = CostTypeTemplates.matchTemplate(error.costType);
          this.showCostCategoryCantChangeModal();
        }

        this.costTypesFacade.clearCostTypeEditError();
      }
    });

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
      this.loadCostTypeTemplates();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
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
    const translocoCostType = {};
    const translocoCommon = 'costTypes.costCategoryTemplate.';
    translocoCostType['labor'] = `${translocoCommon}labor`;
    translocoCostType['equipment'] = `${translocoCommon}equipment`;
    translocoCostType['material'] = `${translocoCommon}material`;
    translocoCostType['subcontractor'] = `${translocoCommon}subcontractor`;
    translocoCostType['other'] = `${translocoCommon}other`;

    const costTypeTemplates = [];

    for (const costTypeTemplate of CostTypeTemplates.getTemplates()) {
      costTypeTemplates.push({
        ...costTypeTemplate,
        name: this.translation.translate(translocoCostType[FieldUtils.toLocaleLowerCase(costTypeTemplate.name)])
      });
    }

    this.costTypesTemplates = [...costTypeTemplates];
    // this.costTypeTemplateId = undefined;

    // setTimeout(() => {
    //   this.costTypeTemplateId = this.costType.costTypeTemplate.id;
    // }, 0)
  }

  saveOrUpdate() {
    if (! this.costType.name || this.costType.costTypeHasError)
      return;

    if (this.costType.isNewCostType) {
      if (!this.costType.isCreateSave) {
        this.costType.isCreateSave = true;
        this.costTypeService
          .getExisitingCostTypeData(this.costType.name)
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(data => {
            if (data) {
              this.costType.costType.loadFromDto(data);
              this.costType.isCreateSave = false;
              this.costType.applyVMChanges(true);
              this.allCostTypes.findAndRemove(ct => ct.costType.id === data.id);
              this.costTypesFacade.restoreCostType(data.id);
              this.costType.pendingRestore = true;
            } else {
              const costTypeDto = this.costType.toCostTypeVM().toDto();
              CostTypeTemplates.copyTemplate(costTypeDto, this.costType.costTypeTemplate);

              this.costTypesFacade.createCostType(costTypeDto);
            }
          },
          error => {
            if (error) {
              this.newRowDelete.emit(this.costType);
              this._snackbarService.show('cost-types', SnackbarEntryMessageType.Error, this.translation.translate('costTypes.validationError'), SnackbarEntryActionType.None);
              return;
            }
          }
        );
    
      }
    } else {
      if (this.costType.name !== this.costType.costType.name) {
        this.costTypeService
          .getExisitingCostTypeData(this.costType.name, this.costType.costType.id)
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(
            result => {
              if (result) {
                this.costType.isMoreClicked = false;
                this.deleteCostType();
                this.costTypesFacade.restoreCostType(result.id);
              } else {
                this.applyChanges();
              }
            },
            error => {
              if (error) {
                this.costType.nameLogic.setInitialValue(this.costType.costType.name);
                this.showCostTypeCantChangeModal();
                return;
              }
            }
          );
      } else if (this.costType.costTypeTemplate !== this.costType.originalCostTypeTemplate) {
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
      const costTypeTemplate = {};
      CostTypeTemplates.copyTemplate(costTypeTemplate, this.costType.costTypeTemplate);

      patch.replace('iconName', costTypeDto.iconName);

      Object.keys(costTypeTemplate).forEach(key => {
        patch.replace(key, costTypeTemplate[key]);
      });
    }

    this.costTypesFacade.editCostType(costTypeDto, patch);
  }

  templateComboBoxChanged(key: string) {
    const costTypeTemplates = CostTypeTemplates.getTemplates();
    const selectedTemplate = costTypeTemplates.find(x => x.id === key);
    if (selectedTemplate) {
      this.costType.costTypeTemplate = selectedTemplate;
      this.saveOrUpdate();
    }
  }

  get moreMenuItemsToDisplay(): DropdownItem[] {
    const available: DropdownItem[] = [];
    if (this.moreMenuItems != undefined && this.moreMenuItems.length > 0) {
      const canDuplicate = !(
        this.costType.pendingDelete ||
        this.costType.isNewCostType ||
        this.costType.costTypeHasError
      );
      if (canDuplicate) {
        const duplicateEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Duplicate);
        available.push(duplicateEntry);
      }
      const data = this.allCostTypes.filter(d => d.costType.isDeleted !== true);
      if (data.length > 1) {
        const deleteEntry = this.moreMenuItems.firstOrDefault(mmi => mmi.key === MoreKeys.Delete);
        available.push(deleteEntry);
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

    if (!this.costType.nameLogic.hasValue || this.costType.nameLogic.value.trim() === '') {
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

      const nameInUse =
        this.allCostTypes &&
        this.allCostTypes.any(
          r =>
            !r.costType.isDeleted &&
            r.costType.id !== this.costType.costType.id &&
            FieldUtils.toLocaleLowerCase(r.name) === FieldUtils.toLocaleLowerCase(this.costType.name)
        );
      if (nameInUse) {
        this.costType.nameLogic.errorCode = nameInUse ? 'costTypeAlreadyExists' : '';
        this.costType.nameLogic.errorArgs = { assetType: 'CostCategory' };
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

  showCostTypeCantChangeModal() {
    if (this.costTypeCantChangeModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('costTypes.modalPopup.CostTypeCantChangeWarningTitle');
      data.paragraphs = [this.translation.translate('costTypes.modalPopup.CostTypeCantChangeWarningParagraph')];

      data.okText = this.translation.translate('ok');

      this.costTypeCantChangeModal.init(data);
      this.costTypeCantChangeModal.show();
    }
  }

  showCostCategoryCantChangeModal() {
    if (this.costCategoryCantChangeModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('costTypes.modalPopup.CostCategoryCantChangeWarningTitle');
      data.paragraphs = [this.translation.translate('costTypes.modalPopup.CostCategoryCantChangeWarningParagraph')];
      data.okText = this.translation.translate('ok');

      this.costCategoryCantChangeModal.init(data);
      this.costCategoryCantChangeModal.show();
    }
  }

  onMoreMenuItem(key: string) {
    if (key === MoreKeys.Delete) {
      if (this.costType.isNewCostType) {
        this.newRowDelete.emit(this.costType);
      } else {
        this.costType.pendingDelete = true;
        this.costType.isMoreClicked = true;
        this.deleteCostType();
      }
      this.hasError.emit(false);
    }

    if (key === MoreKeys.Duplicate) {
      // Let parent do it
      this.duplicate.emit(this.costType.costType.id);
    }
  }

  deleteCostType() {
    this.costTypesFacade.deleteCostType(this.costType.costType.id);
  }

  get isDisabled(): boolean {
    if (
      this.costType.pendingDelete ||
      (this._snackbarService.entry !== undefined &&
        this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo)
    ) {
      return true;
    }

    if (this.costType.costTypeHasError) {
      return false;
    }

    if (this.costType.isNewCostType) {
      return this.costType.isCreateSave;
    }

    return this.allCostTypes.any(
      ct =>
        ct.pendingRestore ||
        (!ct.costType.isDeleted &&
          ct.costType.id !== this.costType.costType.id &&
          (ct.isNewCostType || ct.costTypeHasError || ct.pendingDelete))
    );
  }

  onCostTypeFocusOut() {
    if (!this.costType.costTypeTemplate) {
      this.comboBoxCostType.dropDownErrorCode = 'fieldIsRequired';
    }
    this.onFocusOut();
  }

  costTypeRowFocusOut(event: FocusEvent) {
    const element = event.relatedTarget as HTMLElement;

    if (
      !element ||
      !this.costType.divCostTypeRow.contains(element) ||
      (element !== this.costType.nameInput.input.nativeElement &&
        !document.getElementById('costtype-' + this.costType.costType.id)?.contains(element))
    ) {
      this.costType.nameLogic.validateBlur();
      this.onCostTypeFocusOut();
    }
  }

  onFocusOut() {
    const index = this.allCostTypes.findIndex(item => item === this.costType);
    const isSpaceNeeded = this.costType.costTypeHasError && !this.costType.pendingDelete && index === this.allCostTypes.length - 1 ? true : false;
    this.hasError.emit(isSpaceNeeded);
  }

  onFocus(event: TextInputComponent) {
    if (event.textInput.errorCode) {
      setTimeout(() => {
        if (this.costTypeRowItem) {
          const divWbsRow = this.costTypeRowItem.nativeElement as HTMLElement;
          if (divWbsRow && Object.keys(divWbsRow).length > 0) {
            divWbsRow.scrollIntoView();
          }
        }
      }, 0);
    }
  }
}
