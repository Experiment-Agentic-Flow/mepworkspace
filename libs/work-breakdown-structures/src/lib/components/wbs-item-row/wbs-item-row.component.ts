import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { WbsDto, WbsTypeClients, EstimateService, EstimateItemService, MEPEstimateDto } from '@hcworkspace/twine-persist';
import { Wbs as WbsVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbs';
import { JsonPatch } from '@hcworkspace/twine-persist';
import { WbsItemsFacade, WbsService, CostLibraryItemService } from '@hcworkspace/twine-persist';
import { Key } from '@grapecity/wijmo';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import {
  TextInputComponent,
  BsConfirmModalComponent,
  DropdownItem,
  SnackbarService,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  MoreKeys,
  ConfirmModalData,
  BaseModalData
} from '@hcworkspace/twine-libraries';
import { BsSimpleModalComponent } from '@hcworkspace/twine-libraries';
import { EditingWbsRow } from '../../models/wbs-model';
import { SharedEstimateService } from 'libs/twine-estimate/src/lib/services/shared-estimate.service';
import { EstimateItem } from 'libs/twine-estimate/src/lib/components/estimate/spreadsheet/data/EstimateItem';
import { FieldPath } from 'libs/twine-estimate/src/lib/components/estimate/spreadsheet/field/FieldPath';
import { EstimateDataAccess } from 'libs/twine-estimate/src/lib/components/estimate/spreadsheet/services/EstimateDataAccess';
import { Estimate } from 'libs/twine-estimate/src/lib/components/estimate/spreadsheet/data/Estimate';

@Component({
  selector: 'wbs-item-row',
  templateUrl: './wbs-item-row.component.html',
  styleUrls: ['./wbs-item-row.component.scss']
})
export class WbsItemRowComponent implements OnInit, OnDestroy {
  @Input() wbsHierarchies: any;
  @Input() wbsTypeClient: number;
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
    }
  }
  @Input() allWbses: EditingWbsRow[];
  @Input() parentWbses: EditingWbsRow[];
  @Input() showSettingsPanel: boolean = false;

  @ViewChild('textCode', { static: false })
  set setTextCode(value: TextInputComponent) {
    if (this.wbs) {
      this.wbs.codeInput = value;
    }
  }
  @ViewChild('textDescription', { static: false })
  set setTextDescription(value: TextInputComponent) {
    if (this.wbs) {
      this.wbs.nameInput = value;
    }
  }
  @ViewChild('wbsItemsDeleteConfirmModal', { static: false }) wbsItemsDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('wbsItemsCantDeleteModal', { static: false }) wbsItemsCantDeleteModal: BsSimpleModalComponent;
  @ViewChild('wbsRowItem', { static: false }) wbsRowItem: ElementRef;
  @ViewChild('confirmModal', { static: false }) confirmModal: BsConfirmModalComponent;

  // wbs item object
  public units: MockUnits[] = [];
  public wbsDescriptionMaxLength = WbsDto.constraints.name.maxLength;
  public wbsDescriptionMinLength = WbsDto.constraints.name.minLength;
  public wbsCodeMaxLength = WbsDto.constraints.code.maxLength;
  public wbsCodeMinLength = WbsDto.constraints.code.minLength;

  moreMenuItems: DropdownItem[] = [];
  backgroundColor: string;
  wbsRowPageX: number;
  wbsRowPageY: number;
  wbsHierarchyNameFocusByClick: boolean = false;

  constructor(
    private wbsItemsFacade: WbsItemsFacade,
    private wbsService: WbsService,
    private readonly _snackbarService: SnackbarService,
    private costLibraryItemService: CostLibraryItemService,
    private translation: TranslocoService,
    private sharedEstimateService: SharedEstimateService,
    private estimateService: EstimateService,
    private estimateItemsService: EstimateItemService
  ) {
    // Mock units data
    let sampleUnits = new MockUnits();
    sampleUnits.id = 1;
    sampleUnits.name = 'Unit 1';
    this.units.push(sampleUnits);
    sampleUnits = new MockUnits();
    sampleUnits.id = 2;
    sampleUnits.name = 'Unit 2';
    this.units.push(sampleUnits);
  }

  ngOnInit() {
    this.wbsItemsFacade.getCreated$.pipe(takeUntil(this.unsubscribe)).subscribe(createdRecord => {
      if (
        createdRecord != null &&
        this.wbs != null &&
        (this.wbs.wbs != null && this.wbs.wbs.id == null) &&
        this.wbs.code + this.wbs.name === createdRecord.code + createdRecord.name
      ) {
        this.wbs.wbs.id = createdRecord.id.toString();
        this.wbs.codeLogic.setInitialValue(createdRecord.code);
        this.wbs.nameLogic.setInitialValue(createdRecord.name);
        this.wbs.isCreateSave = false;
        EditingWbsRow.errorId = '';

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

    this.wbsItemsFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(updatedRecord => {
      if (updatedRecord && updatedRecord.id === this.wbs.wbs.id) {
        this.wbs.wbs.lastModified = updatedRecord.lastModified;
        this.wbs.wbs.lastModifiedBy = updatedRecord.lastModifiedBy;
        this.wbsItemsFacade.clearUpdatedWbsItem();
      }
    });

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });

    this.sharedEstimateService.sharedEstimate$.subscribe(estimate => {
      if (estimate) {
        this.wbs.estimate = estimate;
      }
    });

    this.sharedEstimateService.mepEstimate$.subscribe(mepEstimate => {
      if (mepEstimate) {
        this.mepEstimate = mepEstimate;
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.wbsItemsFacade.clearCreatedWbsItem();
    this.wbsItemsFacade.clearUpdatedWbsItem();
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();

    var moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  moreClicked(key: string) {
    if (key == 'delete') {
      if (this.wbs.isNewParentWbs) {
        this.deleteWbs();
      } else {
        this.checkWbsItemIsInUse();
      }
    }
  }

  SaveOrUpdate(wbs: EditingWbsRow) {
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
    let siblingWbses: EditingWbsRow[] = this.getSiblingWbses;
    return siblingWbses.filter(wbs => wbs.wbs.id !== this.wbs.wbs.id).any(wbs => this.checkDuplication(wbs));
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

    this.wbs.children.forEach(wbs => {
      wbs.isExpanded = false;
    });

    let hierarchy = this.wbsHierarchies[this.wbs.levelNo];
    let wbsVM = new WbsVM();
    wbsVM.wbsType = hierarchy;
    wbsVM.parentWorkBreakDownId = this.wbs.wbs.id;
    wbsVM.parent = this.wbs.wbs;
    wbsVM.workBreakDownTypeId = hierarchy.id;

    let wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
    wbsRow.editingWbsRowParent = this.wbs;
    wbsRow.isRowSelected = true;
    wbsRow.levelNo = this.wbs.levelNo + 1;
    this.wbs.children.push(wbsRow);
    this.allWbses.push(wbsRow);
    EditingWbsRow.errorId = 'new';

    if (!this.wbs.isExpanded) {
      this.wbs.isExpanded = true;
    }

    setTimeout(() => {
      if (wbsRow.codeInput && wbsRow.codeInput.input) {
        let element = wbsRow.codeInput.input.nativeElement;

        if (element) {
          element.focus();
        }
      }
    }, 0);
  }

  onTabAddChildLevel(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.addChildLevels();
    }
  }

  getPaddingBasedOnLevels(levelNo: number): number {
    let indexLevelNo = levelNo + 1;
    return indexLevelNo * 6;
  }

  rowFocusOut(event: FocusEvent) {
    let relatedTarget = event.relatedTarget as HTMLElement;

    if (
      this.wbs.isRowSelected &&
      (relatedTarget == null ||
        this.wbs.codeInput == null ||
        this.wbs.nameInput == null ||
        (relatedTarget !== this.wbs.codeInput.input.nativeElement &&
          relatedTarget !== this.wbs.nameInput.input.nativeElement))
    ) {
      this.checkCodeAndDescriptionEmpty();

      let isCurrentRowElement: boolean =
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
          this.SaveOrUpdate(this.wbs);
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
        if (this.wbs.isExpanded) {
          setTimeout(() => {
            if (this.wbsRowItem) {
              let divWbsRow = this.wbsRowItem.nativeElement as HTMLElement;
              if (divWbsRow) {
                divWbsRow.scrollIntoView();
              }
            }
          }, 0);
        }
      }
    }
  }

  onKeyupExpandOrCollapse(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.onExpandOrCollapseClick();
    }
  }

  deleteLevels: EditingWbsRow[] = [];

  //Deleting Wbs item
  deleteWbs() {
    this.deleteWbsFromCollection();
    if (!this.wbs.isNewParentWbs) {
      this.showSnackbar(this.translation.translate('wbs.itemsContainer.deleteSuccess'), SnackbarEntryActionType.None);
    }
  }

  deleteWbsFromCollection() {
    let wbses = this.getSiblingWbses;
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

  // Also used as snackbar id
  static readonly constRouter = 'WBS Items';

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
      for (let childLevel of level.children) {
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
        value: data.confirmText.toLowerCase()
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
      this.costLibraryItemService.checkWbsIsInUse(this.deleteLevels.map(level => level.wbs.id)).subscribe(
        result => {
          if (result) {
            this.showWbsItemsCantDeleteModal();
          } else {
            this.showWbsItemsDeleteConfirmModal();
          }
        },
        error => {
          this.showSnackbar(
            this.translation.translate('somethingWentWrong'),
            SnackbarEntryActionType.None,
            SnackbarEntryMessageType.Error
          );
        }
      );
    }

    if (this.wbsTypeClient === WbsTypeClients.estimate) {
      const wbsItem = this.wbs.wbs;
      const wbsType = wbsItem.wbsType;

      if (this.wbs.estimate && wbsType) {
        const wbsCode = wbsType.code;
        this.deleteWbsId = wbsItem.id;
        let numberOfItems = 0;
        this.wbs.estimate.estimateItems.forEach(ei => {
          const inUse = Object.keys(ei.workBreakDownIds).includes(wbsCode);
          if (inUse) {
            numberOfItems++;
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
    const data = new ConfirmModalData();
    data.width = '460px';
    data.title = this.translation.translate('wbs.estimateWbs.deletePromptTitle');

    if (inUse) {
      data.paragraphs = [this.translation.translate('wbs.estimateWbs.deleteAndUpdateConfirmationDescription')];
    } else {
      data.paragraphs = [
        this.translation.translate('wbs.estimateWbs.deletePromptDescription', { name: this.wbs.wbs.name })
      ];
    }
    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('ok');
    data.confirmText = '';

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  confirmDeleteOk() {
    if (this.wbsTypeClient === WbsTypeClients.estimate) {
      const estimateDataAccess: EstimateDataAccess = new EstimateDataAccess(
        this.estimateService,
        this.estimateItemsService,
        this.mepEstimate,
        this.wbs.estimate
      );
      this.wbsItemWasDeleted(this.wbs.estimate, this.deleteWbsId, estimateDataAccess);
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
    this.wbsService.delete(this.wbs.wbs.id).subscribe(
      result => {
        this.deleteWbs();
      },
      error => {
        this.showSnackbar(
          this.translation.translate('somethingWentWrong'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error
        );
      }
    );
  }

  wbsItemRowFocus(event: FocusEvent, focusNeeded: boolean = false) {
    if (!this.isDisabled) {
      this.wbs.isRowSelected = true;

      if (!this.wbs.wbsHasError) {
        if (this.wbsRowPageX && this.wbsRowPageY && focusNeeded) {
          setTimeout(() => {
            let element = document.elementFromPoint(this.wbsRowPageX, this.wbsRowPageY) as HTMLElement;

            if (element) {
              element.click();
              element.focus();
            }

            this.wbsRowPageX = undefined;
            this.wbsRowPageY = undefined;
          }, 0);
        }
      } else {
        if ((event.currentTarget as HTMLElement).tabIndex == -1) {
          this.wbs.setFocusOnErrorElement();
        }
      }
    } else {
      let wbs = this.allWbses.find(wbs => wbs.wbsHasError);

      if (wbs) {
        wbs.setFocusOnErrorElement();
      }
    }
  }

  onWbsRowMouseDown(event: MouseEvent) {
    this.wbsRowPageX = event.pageX;
    this.wbsRowPageY = event.pageY;
  }

  wbsHierarchyNameClick(event) {
    this.wbsHierarchyNameFocusByClick = true;
  }

  wbsHierarchyNameFocus(event: FocusEvent) {
    if (!this.isDisabled) {
      if (!this.wbs.isRowSelected) {
        this.wbs.isRowSelected = true;

        setTimeout(() => {
          if (this.wbs.codeInput && this.wbs.codeInput.input) {
            let element = this.wbs.codeInput.input.nativeElement;
            if (element) {
              element.focus();
            }
          }
        }, 0);
      } else {
        let wbs = this.allWbses.find(wbs => wbs.wbsHasError);

        if (wbs) {
          wbs.setFocusOnErrorElement();
        }
      }

      this.wbsHierarchyNameFocusByClick = false;
    }
  }

  onKeyPressWbsRowControl(event: KeyboardEvent) {
    if (event.keyCode === Key.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  childrenHasError(level: EditingWbsRow): boolean {
    if (level.children != null && level.children.length > 0) {
      for (let childLevel of level.children) {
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

  wbsItemWasDeleted(estimate: Estimate, wbsItemId: string, estimateDataAccess: EstimateDataAccess) {
    const wbsItem = estimate.wbsItems.getById(wbsItemId);
    if (wbsItem) {
      estimate.estimateItems.forEach(ei => {
        if (ei.wbsItemsByCode[wbsItem.wbsType.code] === wbsItem) {
          ei.removeWbsItemByCode(wbsItem);
          const fieldName = FieldPath.makeObjectPath(EstimateItem.nameof('wbsItemsByCode'), wbsItem.wbsType.code);
          estimateDataAccess.updateItem(ei.typeId, ei, fieldName, {}, 'delete');
        }
      });
    }
  }
}

export class MockUnits {
  id: number;
  name: string;
}
