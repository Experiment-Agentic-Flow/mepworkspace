import { Component, OnInit, Input, ViewChild, ElementRef, OnDestroy, Output, EventEmitter, AfterViewChecked } from '@angular/core';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import {
  Wbs as WbsVM,
  WbsType as WbsTypeVM,
  EditingWbsRow,
  WbsService,
  WbsItemsFacade,
  WbsTypeClients,
  WbsDto,
} from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { CostLibraryItemService, CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
// import { EstimateDataAccess } from 'libs/twineui/estimates/feature/src/lib/components/estimate/spreadsheet/services/EstimateDataAccess';
// import { EstimateDataAccess } from '@hcworkspace/ecui/estimates/feature';
//TODO: import should be start with '@hcworkspace/ecui/'
// import { MEPEstimateDto } from 'libs/twineui/estimates/data-access/src/lib/models/dto/estimate';
// import { SharedEstimateService } from 'libs/twineui/estimates/data-access/src/lib/services/shared-estimate.service';
// import { EstimateService } from 'libs/twineui/estimates/data-access/src/lib/services/estimate.service';
// import { EstimateItem } from '@hcworkspace/ecui/estimates/feature';
// import { Estimate } from '@hcworkspace/ecui/estimates/feature';
// import { EstimateItemService } from 'libs/twineui/estimates/data-access/src/lib/services/estimate-items.service';
// import { TextInputComponent } from 'libs/ui-common/src/lib/components/textinput/TextInputComponent';
// import {
//   BsConfirmModalComponent,
//   ConfirmModalData
// } from 'libs/ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
// import { BsSimpleModalComponent } from 'libs/ui-common/src/lib/components/modals/bs-simple-modal.component/bs-simple-modal.component';
// import { DropdownItem } from 'libs/ui-common/src/lib/components/bs-dropdown/BaseDropdown/BaseDropdown';
// import { SnackbarService } from 'libs/ui-common/src/lib/components/snackbar/SnackbarService';
// import {
//   SnackbarEntryActionType,
//   SnackbarEntryMessageType
// } from 'libs/ui-common/src/lib/components/snackbar/SnackbarEntry';
// import { BaseModalData } from 'libs/ui-common/src/lib/components/modals/bs-base-modal';
// import { MoreKeys } from 'libs/ui-common/src/lib/components/more-menu/MoreMenuComponent';
// import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod } from '@hcworkspace/ecui/ui-common';
import { EstimateTotalsService } from '@hcworkspace/ecui/estimates/data-access';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import {
  EstimateItemService,
  EstimateService,
  MEPEstimateDto,
  SharedEstimateService,
} from '@hcworkspace/ecui/estimates/data-access';
import {
  BaseModalData,
  BsConfirmModalComponent,
  BsSimpleModalComponent,
  ConfirmModalData,
  DropdownItem,
  MoreKeys,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TextInputComponent,
} from '@hcworkspace/ecui/ui-common';
import { FieldPath, FocusHelper, TrackableChange, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { EstimateDataAccess } from 'libs/ecui/twineui/estimates/feature/src/lib/services/EstimateDataAccess';
import { Estimate } from 'libs/ecui/twineui/estimates/feature/src/lib/data/Estimate';
import { WbsItem as EstimateWbsItem } from 'libs/ecui/twineui/estimates/feature/src/lib/data/WbsItem';
import { EstimateChangeHelper } from 'libs/ecui/twineui/estimates/feature/src/lib/components/estimate/helpers/EstimateChangeHelper';

@Component({
  // tslint:disable-next-line: component-selector
  selector: "wbs-item-row",
  templateUrl: './wbs-item-row.component.html',
  styleUrls: ['./wbs-item-row.component.scss'],
})
export class WbsItemRowComponent implements OnInit, OnDestroy, AfterViewChecked {
  // Also used as snackbar id
  static readonly constRouter = 'WBS Items';

  wbsTypeClient: number;
  @Input() wbsTypes: WbsTypeVM[];
  @Input("wbsTypeClient") set setWbsTypeClient(value: number) {
      this.wbsTypeClient = value;
      this.createEstimateDataAccess();
  }

  private unsubscribe = new Subject<void>();
  deleteWbsId: string;
  mepEstimate: MEPEstimateDto;

  // wbs type
  wbs: EditingWbsRow;
  @Input('wbs') set setWbs(value: EditingWbsRow) {
    if (value != null) {
      this.wbs = value;
      this.wbs.codeLogic.validateKey = () => this.validateCodeKey();
      this.wbs.nameLogic.validateKey = () => this.validateNameKey();
      this.wbs.codeLogic.validateBlur = () => this.validateCodeBlur();
      this.wbs.nameLogic.validateBlur = () => this.validateNameBlur();
      this.backgroundColor = this.getBackgroundColor(this.wbs.levelNo);

      this.createEstimateDataAccess();
    }
  }
  @Input() allWbses: EditingWbsRow[];
  @Input() parentWbses: EditingWbsRow[];
  @Output() wbsDelete = new EventEmitter<{ showLoader: boolean }>();

  @ViewChild('textCode')
  set setTextCode(value: TextInputComponent) {
    if (this.wbs) {
      this.wbs.codeInput = value;
    }
  }
  @ViewChild('textDescription')
  set setTextDescription(value: TextInputComponent) {
    if (this.wbs) {
      this.wbs.nameInput = value;
    }
  }
  @ViewChild('wbsItemsDeleteConfirmModal') wbsItemsDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('wbsItemsCantDeleteModal') wbsItemsCantDeleteModal: BsSimpleModalComponent;
  @ViewChild('wbsRowItem') wbsRowItem: ElementRef;
  @ViewChild('confirmModal') confirmModal: BsConfirmModalComponent;

  // wbs item object
  public wbsDescriptionMaxLength = WbsDto.constraints.name.maxLength;
  public wbsDescriptionMinLength = WbsDto.constraints.name.minLength;
  public wbsCodeMaxLength = WbsDto.constraints.code.maxLength;
  public wbsCodeMinLength = WbsDto.constraints.code.minLength;

  moreMenuItems: DropdownItem[] = [];
  backgroundColor: string;
  // wbsRowPageX: number;
  // wbsRowPageY: number;
  wbsHierarchyNameFocusByClick = false;
  deleteLevels: EditingWbsRow[] = [];
  estimateDataAccess: EstimateDataAccess;
  focusHelper: FocusHelper;
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    private wbsItemsFacade: WbsItemsFacade,
    private wbsService: WbsService,
    private readonly _snackbarService: SnackbarService,
    //private costLibraryItemService: CostLibraryItemService,
    private costLibraryService: CostLibraryService,
    private translation: TranslocoService,
    private changeHelper: EstimateChangeHelper,
    private sharedEstimateService: SharedEstimateService,
    private estimateService: EstimateService,
    private estimateItemsService: EstimateItemService,
    private estimateTotalsService: EstimateTotalsService
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
    
    this.focusHelper = new FocusHelper();
  }

  languageChanged() {
    this.loadMoreMenu();
    this.changeHelper.languageChanged();
  }  

  createEstimateDataAccess() {
    if (this.wbs && this.wbsTypeClient === WbsTypeClients.estimate) {
      this.estimateDataAccess = new EstimateDataAccess(
        this.estimateService,
        this.estimateItemsService,
        this.mepEstimate,
        this.wbs.estimate,
        this.estimateTotalsService
      );
    }
  }


  ngOnInit() {
    // NOTE: SetTimeout is not reliable for setting focus in Angular.  Use focusHelper and ngAfterViewChecked
    //setTimeout(() => {
        const element = this.wbs.codeInput?.input.nativeElement;
        if (element) {
          this.wbs.nameLogic.errorCode = '';
          this.focusHelper.requestFocusOnElement(element);
          //element.focus();
        }
    //}, 350);
    
    this.wbsItemsFacade.getCreated$.pipe(takeUntil(this.unsubscribe)).subscribe((createdRecord) => {
      if (
        createdRecord != null &&
        this.wbs != null &&
        this.wbs.wbs != null &&
        this.wbs.wbs.id == null &&
        this.wbs.code + this.wbs.name === createdRecord.code + createdRecord.name
      ) {
        this.wbs.wbs.id = createdRecord.id.toString();
        this.wbs.codeLogic.setInitialValue(createdRecord.code);
        this.wbs.nameLogic.setInitialValue(createdRecord.name);
        this.wbs.isCreateSave = false;
        EditingWbsRow.errorId = '';
        if (this.wbs.estimate && this.estimateDataAccess)
          this.wbsItemWasAdded(this.wbs.estimate, this.wbs.wbs, this.estimateDataAccess);

        setTimeout(() => {
          if (this.wbs.lastFocusElement && this.wbsRowItem.nativeElement.contains(this.wbs.lastFocusElement)) {
            this.wbs.lastFocusElement.focus();
          }
        }, 0);

        this.showSnackbar(
          this.translation.translate('wbs.itemRowHeader.addSuccess'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Success
        );
      }

      this.wbsItemsFacade.clearCreatedWbsItem();
    });

    this.wbsItemsFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((updatedRecord) => {
      if (updatedRecord && updatedRecord.id === this.wbs.wbs.id) {
        this.wbs.wbs.lastModified = updatedRecord.lastModified;
        this.wbs.wbs.lastModifiedBy = updatedRecord.lastModifiedBy;

        if (this.wbs.estimate && this.estimateDataAccess)
          this.wbsItemWasUpdated(this.wbs.estimate, this.wbs.wbs, this.estimateDataAccess);

        this.wbsItemsFacade.clearUpdatedWbsItem();
      }
    });

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });

    this.sharedEstimateService.sharedEstimate$.subscribe((estimate) => {
      if (estimate) {
        this.wbs.estimate = estimate;
      }
    });

    this.sharedEstimateService.mepEstimate$.subscribe((mepEstimate) => {
      if (mepEstimate) {
        this.mepEstimate = mepEstimate;
      }
    });
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.wbsItemsFacade.clearCreatedWbsItem();
    this.wbsItemsFacade.clearUpdatedWbsItem();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();

    const moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  moreClicked(key: string) {
    if (key === 'delete') {
      if (this.wbs.isNewParentWbs) {
        this.deleteWbs();
      } else {
        this.checkWbsItemIsInUse();
      }
    }
  }

  saveOrUpdate(wbs: EditingWbsRow) {
    if (wbs.isNewParentWbs) {
      wbs.isCreateSave = true;
      this.wbsItemsFacade.createWbsItem(wbs.toWbsVM().toDto());
    } else {
      this.applyChanges(wbs);
    }
  }

  applyChanges(wbs: EditingWbsRow) {
    const patch = new JsonPatch();

    if (wbs.codeLogic.dirty) {
      patch.replace('code', wbs.code);
    }

    if (wbs.nameLogic.dirty) {
      patch.replace('name', wbs.name);
    }

    if (patch.items.length > 0) {
      this.wbsItemsFacade.editWbsItem(wbs.toWbsVM().toDto(), patch);
    }
  }

  validateCodeKey(): boolean {
    this.wbs.dirty = true;
    this.wbs.codeLogic.errorCode = '';

    if (
      this.wbs.nameLogic.errorCode === 'eitherWbsItemCodeOrItemDescriptionIsRequried' ||
      this.wbs.nameLogic.errorCode === 'wbsItemDescriptionAlreadyExists'
    ) {
      this.wbs.nameLogic.errorCode = '';
    }

    if (this.wbs.codeLogic.value != null && this.wbs.codeLogic.value.length > this.wbsCodeMaxLength) {
      this.wbs.codeLogic.errorCode = 'fieldMustBeFewerChars';
      this.wbs.codeLogic.errorArgs = { maxLength: this.wbsCodeMaxLength };
      this.setErrorId();
      return false;
    }

    this.setErrorId();
    return true;
  }

  validateNameKey(): boolean {
    this.wbs.dirty = true;
    this.wbs.nameLogic.errorCode = '';

    if (this.wbs.nameLogic.value != null && this.wbs.nameLogic.value.length > this.wbsDescriptionMaxLength) {
      this.wbs.nameLogic.errorCode = 'fieldMustBeFewerChars';
      this.wbs.nameLogic.errorArgs = { maxLength: this.wbsDescriptionMaxLength };
      this.setErrorId();
      return false;
    }

    this.setErrorId();
    return true;
  }

  validateCodeBlur(): boolean {
    if (this.wbs.codeLogic.value !== this.wbs.code) {
      this.wbs.codeLogic.setValueDirect(this.wbs.code);
    }

    if (this.hasDuplication()) {
      this.setErrorId();
      return false;
    }

    this.setErrorId();
    return true;
  }

  validateNameBlur(): boolean {
    if (this.wbs.nameLogic.value !== this.wbs.name) {
      this.wbs.nameLogic.setValueDirect(this.wbs.name);
    }

    // if (this.wbs.nameLogic.hasValue && this.wbs.nameLogic.value.length < this.wbsDescriptionMinLength) {
    //   this.wbs.nameLogic.errorCode = 'fieldMustBeMoreChars';
    //   this.wbs.nameLogic.errorArgs = { minLength: this.wbsDescriptionMinLength };
    //   this.setErrorId();
    //   return false;
    // }

    if (this.hasDuplication()) {
      this.setErrorId();
      return false;
    }

    this.setErrorId();
    return true;
  }

  hasDuplication(): boolean {
    const siblingWbses: EditingWbsRow[] = this.getSiblingWbses;
    return siblingWbses.filter((wbs) => wbs.wbs.id !== this.wbs.wbs.id).any((wbs) => this.checkDuplication(wbs));
  }

  checkDuplication(wbs: EditingWbsRow): boolean {
    if (this.wbs.codeLogic.value === wbs.codeLogic.value) {
      if (this.wbs.codeLogic.value && this.wbs.codeLogic.value !== '') {
        this.wbs.codeLogic.errorCode = 'wbsItemCodeAlreadyExists';
        return true;
      } else {
        if (this.wbs.nameLogic.value === wbs.nameLogic.value) {
          this.wbs.nameLogic.errorCode = 'wbsItemDescriptionAlreadyExists';
          return true;
        }
      }
    }

    return false;
  }

  getBackgroundColor(levelNo: number): string {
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

  addChildLevels() {
    if (this.wbs.isNewParentWbs || this.wbs.wbsHasError || this.isDisabled) return;

    this.wbs.children.forEach((wbs) => {
      wbs.isExpanded = false;
    });

    const wbsTypeLevel = this.wbsTypes[this.wbs.levelNo];
    const wbsVM = new WbsVM();
    wbsVM.wbsType = wbsTypeLevel;
    wbsVM.parentWorkBreakDownId = this.wbs.wbs.id;
    wbsVM.parent = this.wbs.wbs;
    wbsVM.workBreakDownTypeId = wbsTypeLevel.id;

    const wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
    wbsRow.editingWbsRowParent = this.wbs;
    wbsRow.isRowSelected = true;
    wbsRow.levelNo = this.wbs.levelNo + 1;
    this.wbs.children.push(wbsRow);
    this.allWbses.push(wbsRow);
    EditingWbsRow.errorId = 'new';

    if (!this.wbs.isExpanded) {
      this.wbs.isExpanded = true;
    }


    //setTimeout(() => {
      if (wbsRow.codeInput && wbsRow.codeInput.input) {
        const element = wbsRow.codeInput.input.nativeElement;
        this.focusHelper.requestFocusOnElement(element);

        //if (element) {
        //  element.focus();
        //}
      }
    //}, 0);
  }

  onTabAddChildLevel(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.addChildLevels();
    }
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    const indexLevelNo = levelNo + 1;
    return indexLevelNo * 6;
  }

  rowFocusOut(event: FocusEvent) {
    const relatedTarget = event.relatedTarget as HTMLElement;

    if (
      this.wbs.isRowSelected &&
      (relatedTarget == null ||
        this.wbs.codeInput == null ||
        this.wbs.nameInput == null ||
        (relatedTarget !== this.wbs.codeInput.input.nativeElement &&
          relatedTarget !== this.wbs.nameInput.input.nativeElement))
    ) {
      this.checkCodeAndDescriptionEmpty();

      const isCurrentRowElement: boolean =
        event.relatedTarget != null &&
        this.wbsRowItem &&
        this.wbsRowItem.nativeElement.contains(event.relatedTarget as HTMLElement);

      if (!this.wbs.wbsHasError) {
        if (!this.wbs.isNewParentWbs) {
          EditingWbsRow.errorId = EditingWbsRow.errorId === this.wbs.wbs.id ? '' : EditingWbsRow.errorId;
        }

        this.wbs.isRowSelected = isCurrentRowElement;

        if ((!this.wbs.isNewParentWbs || !this.wbs.isCreateSave) && this.wbs.dirty) {
          if (this.wbs.isNewParentWbs) {
            this.wbs.lastFocusElement = event.relatedTarget as HTMLElement;
          }

          this.wbs.dirty = false;
          this.saveOrUpdate(this.wbs);
        }
      } else {
        EditingWbsRow.errorId = !this.wbs.isNewParentWbs ? this.wbs.wbs.id : 'new';
        event.stopPropagation();
        event.preventDefault();
      }
    }
  }

  checkCodeAndDescriptionEmpty() {
    if (!this.wbs.codeLogic.hasValue && !this.wbs.nameLogic.hasValue) {
      this.wbs.nameLogic.errorCode = 'eitherWbsItemCodeOrItemDescriptionIsRequried';
    }
  }

  setErrorId() {
    if (!this.wbs.isNewParentWbs) {
      if (this.wbs.wbsHasError) {
        EditingWbsRow.errorId = this.wbs.wbs.id;
      } else {
        EditingWbsRow.errorId = EditingWbsRow.errorId === this.wbs.wbs.id ? '' : EditingWbsRow.errorId;
      }
    }
  }

  onExpandOrCollapseClick() {
    if (!this.isDisabled) {
      if (EditingWbsRow.errorId === '' || !this.childrenHasError(this.wbs)) {
        this.wbs.isExpanded = !this.wbs.isExpanded;
        // if (this.wbs.isExpanded) {
        //   setTimeout(() => {
        //     if (this.wbsRowItem) {
        //       const divWbsRow = this.wbsRowItem.nativeElement as HTMLElement;
        //       if (divWbsRow) {
        //         divWbsRow.scrollIntoView();
        //       }
        //     }
        //   }, 0);
        // }
      }
    }
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.onExpandOrCollapseClick();
    }
  }

  //Deleting Wbs item
  deleteWbs() {
    this.deleteWbsFromCollection();
    if (!this.wbs.isNewParentWbs) {
      this.showSnackbar(this.translation.translate('wbs.itemsContainer.deleteSuccess'), SnackbarEntryActionType.None);
    }
  }

  deleteWbsFromCollection() {
    const wbses = this.getSiblingWbses;
    wbses.remove(this.wbs);
    this.allWbses.remove(this.wbs);

    setTimeout(() => {
      EditingWbsRow.errorId =
        EditingWbsRow.errorId === (!this.wbs.isNewParentWbs ? this.wbs.wbs.id : 'new') ? '' : EditingWbsRow.errorId;
    }, 0);
  }

  get getSiblingWbses(): EditingWbsRow[] {
    if (this.wbs.editingWbsRowParent == null) {
      return this.parentWbses;
    } else {
      return this.wbs.editingWbsRowParent.children;
    }
  }

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    actionType: SnackbarEntryActionType,
    messageType = SnackbarEntryMessageType.Success
  ) {
    this._snackbarService.show(WbsItemRowComponent.constRouter, messageType, messageId, actionType);
  }

  getLevelsForDeletion(level: EditingWbsRow) {
    if (level.children != null && level.children.length > 0) {
      this.deleteLevels = [...level.children, ...this.deleteLevels];
      for (const childLevel of level.children) {
        this.getLevelsForDeletion(childLevel);
      }
    }
  }

  get isDisabled(): boolean {
    if (this.wbs.wbsHasError) {
      return false;
    }

    if (this.wbs.isNewParentWbs) {
      return this.wbs.isCreateSave;
    }

    return EditingWbsRow.errorId !== '' && EditingWbsRow.errorId !== this.wbs.wbs.id;
  }

  showWbsItemsDeleteConfirmModal() {
    if (this.wbsItemsDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('wbs.modalPopup.deleteConfirmationTitle');
      data.paragraphs = [this.translation.translate('wbs.modalPopup.deleteConfirmationDescription')];

      data.confirmText = this.translation.translate('delete');
      data.inputLabel = this.translation.translate('libraries.systemLevelTables.modalPopup.deleteText', {
        value: data.confirmText.toLowerCase(),
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');

      data.validatorBlur = (logic): boolean => {
        logic.value = logic.value.trim();
        return true;
      };

      this.wbsItemsDeleteConfirmModal.init(data);
      this.wbsItemsDeleteConfirmModal.show();
    }
  }

  private showWbsItemsCantDeleteModal() {
    if (this.wbsItemsCantDeleteModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('wbs.modalPopup.cantDeleteTitle');
      data.paragraphs = [this.translation.translate('wbs.modalPopup.cantDeleteDescription')];

      data.okText = this.translation.translate('ok');

      this.wbsItemsCantDeleteModal.init(data);
      this.wbsItemsCantDeleteModal.show();
    }
  }

  checkWbsItemIsInUse() {
    this.deleteLevels = [this.wbs];
    this.getLevelsForDeletion(this.wbs);

    if (this.wbsTypeClient === WbsTypeClients.system) {
      this.wbsDelete.emit({ showLoader: true });
      this.costLibraryService.checkWbsIsInUse(this.deleteLevels.map((level) => level.wbs.id)).subscribe(
        (result) => {
          this.wbsDelete.emit({ showLoader: false });
          if (result) {
            this.showWbsItemsCantDeleteModal();
          } else {
            this.showWbsItemsDeleteConfirmModal();
          }
        },
        () => {
          this.wbsDelete.emit({ showLoader: false });
          this.showSnackbar(
            this.translation.translate('somethingWentWrong'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error
          );
        }
      );
    }

    //wbs with WbsTypeClients.system, as well as WbsTypeClients.estimate, are linked to estimate items, so commenting this 'if' out
    // if (this.wbsTypeClient === WbsTypeClients.estimate) {
    {
      const wbsItem = this.wbs.wbs;
      const wbsType = wbsItem.wbsType;

      if (this.wbs.estimate && wbsType) {
        this.deleteWbsId = wbsItem.id;
        const wi = this.wbs.estimate.wbsItems.getById(wbsItem.id);
        let numberOfItems = 0;
        this.wbs.estimate.estimateItems.forEach((ei) => {
          if (wi) {
            if (ei.wbsItemsByCode[wi.wbsType.code] === wi) {
              numberOfItems++;
            }
          }
        });
        // In use
        if (numberOfItems > 0) {
          this.onPromptDelete(true);
        } else {
          this.onPromptDelete(false);
        }
      }
    }
  }

  onPromptDelete(inUse: boolean) {
    if (this.wbsTypeClient === WbsTypeClients.estimate) {
      const data = new ConfirmModalData();
      data.width = '460px';
      data.title = this.translation.translate('wbs.estimateWbs.deletePromptTitle');

      if (inUse) {
        data.paragraphs = [this.translation.translate('wbs.estimateWbs.deleteAndUpdateConfirmationDescription')];
      } else {
        data.paragraphs = [
          this.translation.translate('wbs.estimateWbs.deletePromptDescription', { name: this.wbs.wbs.name }),
        ];
      }
      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');
      data.confirmText = '';

      this.confirmModal.init(data);
      this.confirmModal.show();
    }
  }

  confirmDeleteOk() {
    if (this.wbs.estimate && this.estimateDataAccess) {
      this.wbsItemWasDeleted(this.wbs.estimate, this.deleteWbsId, this.estimateDataAccess);
    }
    this.wbsServiceDelete();
  }

  confirmDeleteCancel() {
    // may be hide the modal?
  }

  wbsItemsDeleteConfirmCancel() {
    if (this.wbs.wbsHasError) {
      this.wbs.setFocusOnErrorElement();
    }
  }

  wbsItemsDeleteConfirmOk() {
    this.wbsServiceDelete();
  }

  wbsServiceDelete() {
    this.wbsItemsFacade.deleteWbsItem(this.wbs.wbs.id);
    this.wbs.wbs.lastModified = new Date();
    this.deleteWbsFromCollection();
  }

  wbsItemRowFocus(event: FocusEvent, focusNeeded: boolean = false) {
    if (!this.isDisabled) {
      this.wbs.isRowSelected = true;
    }
      // if (!this.wbs.wbsHasError) {
      //   if (this.wbsRowPageX && this.wbsRowPageY && focusNeeded) {
      //     setTimeout(() => {
      //       const element = document.elementFromPoint(this.wbsRowPageX, this.wbsRowPageY) as HTMLElement;
      //       this.focusHelper.requestFocusOnElement(element);

      //       if (element) {
      //         element.click();
      //         element.focus();
      //       }

      //       this.wbsRowPageX = undefined;
      //       this.wbsRowPageY = undefined;
      //     }, 0);
      //   }
      // } else {
      //   if ((event.currentTarget as HTMLElement).tabIndex === -1) {
      //     this.wbs.setFocusOnErrorElement();
      //   }
      // }
      // } else {
      // const wbs = this.allWbses.find((wbs) => wbs.wbsHasError);

      // if (wbs) {
      //   wbs.setFocusOnErrorElement();
      // }
      // }
  }

  // onWbsRowMouseDown(event: MouseEvent) {
  //   this.wbsRowPageX = event.pageX;
  //   this.wbsRowPageY = event.pageY;
  // }

  wbsHierarchyNameClick(event) {
    this.wbsHierarchyNameFocusByClick = true;
  }

  wbsHierarchyNameFocus(event: FocusEvent) {
    if (!this.isDisabled) {
      if (!this.wbs.isRowSelected) {
        this.wbs.isRowSelected = true;

        //setTimeout(() => {
          if (this.wbs.codeInput && this.wbs.codeInput.input) {
            const element = this.wbs.codeInput.input.nativeElement;
            this.focusHelper.requestFocusOnElement(element);
            // if (element) {
            //   element.focus();
            // }
          }
        //}, 0);
      } else {
        const wbs = this.allWbses.find((wbs) => wbs.wbsHasError);

        if (wbs) {
          wbs.setFocusOnErrorElement();
        }
      }

      this.wbsHierarchyNameFocusByClick = false;
    }
  }

  onKeyPressWbsRowControl(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  childrenHasError(level: EditingWbsRow): boolean {
    if (level.children != null && level.children.length > 0) {
      for (const childLevel of level.children) {
        if (childLevel.isNewParentWbs || childLevel.wbsHasError || this.childrenHasError(childLevel)) {
          return true;
        }
      }
    }

    return false;
  }

  wbsCantDeleteConfirmOk() {
    if (this.wbs.wbsHasError) {
      this.wbs.setFocusOnErrorElement();
    }
  }

  onFocus(event: TextInputComponent) {
    // if (event.textInput.errorCode) {
    //   setTimeout(() => {
    //     if (this.wbsRowItem) {
    //       const divWbsRow = this.wbsRowItem.nativeElement as HTMLElement;
    //       if (divWbsRow && Object.keys(divWbsRow).length > 0) {
    //         divWbsRow.scrollIntoView();
    //       }
    //     }
    //   }, 0);
    // }
  }

  wbsItemWasDeleted(estimate: Estimate, wbsItemId: string, estimateDataAccess: EstimateDataAccess) {
    let wbsItem = estimate.wbsItems.getById(wbsItemId);
    if (wbsItem) {
      let wbsItemId = wbsItem.id;
      estimateDataAccess.batchUpdateBegin();
      try {
        estimate.estimateItems.forEach((ei) => {
          if (ei.wbsItemsByCode[wbsItem.wbsType.code] === wbsItem) {
            if (wbsItem.wbsType && wbsItem.wbsType.wbsHierarchy && wbsItem.wbsType.wbsHierarchy.wbsTypes) {
                let wbsTypeBottom = wbsItem.wbsType.wbsHierarchy.wbsTypes.last();
                let wbsItemBottom = ei.wbsItemsByCode[wbsTypeBottom.code];
                if (wbsItemBottom)
                    wbsItem = wbsItemBottom;
            }

            let trackableChangeUpdate = ei.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, undefined);
            trackableChangeUpdate.changeMethod = ChangeMethod.ReferencedItemDeleted;
            estimateDataAccess.updateItem(ei.typeId, ei, trackableChangeUpdate.baseChangeFieldName, trackableChangeUpdate, ChangeMethod.ReferencedItemDeleted);
            this.trackableChangeHappened(trackableChangeUpdate);
          }
        });
      } catch {
        this.showSnackbar(
          this.translation.translate("wbs.itemRowHeader.wbsItemDeleteEstimateItemUpdateFailed"),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      } finally {
          estimateDataAccess.batchUpdateEnd();
          estimate.wbsItems.removeById(wbsItemId);
          this.wbsItemRemoveChildren(estimate, wbsItemId) ;
      }
    }
  }

  wbsItemRemoveChildren(estimate: Estimate, wbsItemId: string) {
    //let wbsItem = estimate.wbsItems.getById(wbsItemId);
    let allWbsItems = estimate.wbsItems.getAll();
    let removedItems = [];
    allWbsItems.forEach(wi => {
      if (wi.parentWbsItemId == wbsItemId) {
          removedItems.push(wi)
          estimate.wbsItems.removeById(wi.id);
      }
    });

    removedItems.forEach(wi => { 
        this.wbsItemRemoveChildren(estimate, wi.id);
    });
  }

  wbsItemWasUpdated(estimate: Estimate, wbsItemChanged: WbsVM, estimateDataAccess: EstimateDataAccess) {
      if (estimate) {
        const wbsItem = estimate.wbsItems.getById(wbsItemChanged.id);
        if (wbsItem) {
          // these are the only fields the user can edit 
          wbsItem.code = wbsItemChanged.code;
          wbsItem.name = wbsItemChanged.name;
        }
      }
  }

  wbsItemWasAdded(estimate: Estimate, wbsItemAdded: WbsVM, estimateDataAccess: EstimateDataAccess) {
    if (estimate) {
        const wbsType = estimate.wbsTypes.getById(wbsItemAdded.wbsType.id);
        const wbsItemParent = estimate.wbsItems.getById(wbsItemAdded.parentWorkBreakDownId) as EstimateWbsItem;
        const wbsItem = new EstimateWbsItem(estimate, wbsItemAdded.id, wbsItemAdded.name, wbsType, wbsItemAdded.parentWorkBreakDownId);
        wbsItem.parentWbsItem = wbsItemParent;
        wbsItem.code = wbsItemAdded.code;
        estimate.wbsItems.add(wbsItem);
    }
  }

  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      const cm = this.changeHelper.toChangeModel(localStorage.getItem('userId'), localStorage.getItem('userName'), change);
      this.changeHelper.receiveChange(cm);
    }
  }  
}
