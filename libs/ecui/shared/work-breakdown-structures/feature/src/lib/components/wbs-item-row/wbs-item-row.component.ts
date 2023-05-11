import { Component, OnInit, Input, ViewChild, ElementRef, OnDestroy, Output, EventEmitter, AfterViewChecked } from '@angular/core';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import {
  Wbs as WbsVM,
  WbsType as WbsTypeVM,
  EditingWbsRow,
  //WbsService,
  WbsItemsFacade,
  WbsTypeClients,
  WbsDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { AutoCompleteComponent, ChangeMethod,NameSearchProvider,SuggestionSelection,UnitSearchProvider } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import {
  SharedEstimateService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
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
import { ChangeType, FieldUtils, FocusHelper, TrackableChange, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { EstimateDataAccess } from '@hcworkspace/ecui/shared/estimates/feature';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsItem } from 'libs/ecui/shared/estimates/feature/src/lib/data/WbsItem';
import { EstimateChangeHelper } from 'libs/ecui/shared/estimates/feature/src/lib/components/estimate/helpers/EstimateChangeHelper';
import { KeyQuantityType } from "@hcworkspace/ecui/shared/keyquantitytypes/data-access";
import { WbsItemNotifier } from "../../containers/wbs/wbs.component";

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
  }

  // this is defined when this panel is opened from the estimate (e.g. est specific, or system-level Alternate)
  @Input() estimateDataAccess: EstimateDataAccess;
  
  private unsubscribe = new Subject<void>();
  deleteWbsId: string;
  keyQuantityTypes: KeyQuantityType[] = [];
  showUnit = false;
  showKeyQuantityType = false;

  // wbs type
  wbsRow: EditingWbsRow;
  @Input('wbs') set setWbs(value: EditingWbsRow) {
    if (value != undefined) {
      this.wbsRow = value;
      this.wbsRow.codeLogic.validateKey = () => this.validateCodeKey();
      this.wbsRow.nameLogic.validateKey = () => this.validateNameKey();
      this.wbsRow.codeLogic.validateBlur = () => this.validateCodeBlur();
      this.wbsRow.nameLogic.validateBlur = () => this.validateNameBlur();
      this.backgroundColor = this.getBackgroundColor(this.wbsRow.levelNumber);
    }
  }
  @Input() allWbses: EditingWbsRow[];
  @Input() parentWbses: EditingWbsRow[];

  @Input("showKeyQuantityType") set setShowKeyQuantityType(value: boolean) {
    this.showKeyQuantityType = value ?? false;
  } 

  @Input("showUnit") set setShowUnit(value: boolean) {
    this.showUnit = value ?? false;
  } 

  @Input("keyQuantityTypes") set setkeyQuantityTypes(value: KeyQuantityType[]) {
    this.keyQuantityTypes = value ?? [];
    this.keyQuantityTypeSearchProvider.setItems(this.keyQuantityTypes);
  }  

  @Input("units") set setUnits(value: {code: string, name: string}[]) {
    this.unitSearchProvider.setItems(value); 
  } 


  @Output() wbsDelete = new EventEmitter<{ showLoader: boolean }>();

  @ViewChild('textCode')
  set setTextCode(value: TextInputComponent) {
    if (this.wbsRow) {
      this.wbsRow.codeInput = value;
    }
  }
  @ViewChild('textName') textName;

  set setTextName(value: TextInputComponent) {
    if (this.wbsRow) {
      this.wbsRow.nameInput = value;
    }
  }
  @ViewChild('autoCompleteKeyQuantityType')
  set setAutoCompleteKeyQuantityType(value: AutoCompleteComponent) {
    if (this.wbsRow) {
      this.wbsRow.keyQuantityTypeAutoComplete = value;
    }
  }
  @ViewChild('autoCompleteUnit')  
  set setAutoCompleteUnit(value: AutoCompleteComponent) {
    if (this.wbsRow) {
      this.wbsRow.unitAutoComplete = value;
    }
  }  
  @ViewChild('wbsItemsDeleteConfirmModal') wbsItemsDeleteConfirmModal: BsConfirmModalComponent;
  @ViewChild('wbsItemsCantDeleteModal') wbsItemsCantDeleteModal: BsSimpleModalComponent;
  @ViewChild('wbsRowItem') wbsRowItem: ElementRef;
  @ViewChild('confirmModal') confirmModal: BsConfirmModalComponent;

  // wbs item object
  public wbsNameMaxLength = WbsDto.constraints.name.maxLength;
  public wbsNameMinLength = WbsDto.constraints.name.minLength;
  public wbsCodeMaxLength = WbsDto.constraints.code.maxLength;
  public wbsCodeMinLength = WbsDto.constraints.code.minLength;
  public unitSearchProvider = new UnitSearchProvider();
  public keyQuantityTypeSearchProvider = new NameSearchProvider<KeyQuantityType>();
  
  addWbsItemButtonLabel: string;
  moreMenuItems: DropdownItem[] = [];
  backgroundColor: string;
  wbsHierarchyNameFocusByClick = false;
  deleteLevels: EditingWbsRow[] = [];
  focusHelper: FocusHelper;
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    private wbsItemsFacade: WbsItemsFacade,
    //private wbsService: WbsService,
    private readonly _snackbarService: SnackbarService,
    //private costLibraryItemService: CostLibraryItemService,
    private costLibraryService: CostLibraryService,
    private translation: TranslocoService,
    //private unitRepository: UnitRepository,
    private changeHelper: EstimateChangeHelper,
    private wbsItemNotifier: WbsItemNotifier,
    private sharedEstimateService: SharedEstimateService,
    //private estimateService: EstimateService,
    //private estimateItemsService: EstimateItemService,
    //private estimateTotalsService: EstimateTotalsService
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
    
    this.focusHelper = new FocusHelper();
  }

  languageChanged() {
    this.loadMoreMenu();
    this.changeHelper.languageChanged();
    this.addWbsItemButtonLabel = this.translation.translate("wbs.addChildWbsItemButtonToolTip");
  }  

  static generateCodeElementId(wbsRow: EditingWbsRow) {
    return "wbs-code-" + wbsRow?.wbs?.id;
  }

  static generateNameElementId(wbsRow: EditingWbsRow) {
    return "wbs-name-" + wbsRow?.wbs?.id;
  }

  static generateUnitElementId(wbsRow: EditingWbsRow) {
    return "wbs-unit-" + wbsRow?.wbs?.id;
  }

  generateCodeElementId(wbsRow: EditingWbsRow) {
    return WbsItemRowComponent.generateCodeElementId(wbsRow);
  }

  generateNameElementId(wbsRow: EditingWbsRow) {
    return WbsItemRowComponent.generateNameElementId(wbsRow);
  }

  generateUnitElementId(wbsRow: EditingWbsRow) {
    return WbsItemRowComponent.generateUnitElementId(wbsRow);
  }

  get nameCssColClass(): string {
    if (this.showUnit && this.showKeyQuantityType)
      return "col-4";
      
    if (this.showUnit && ! this.showKeyQuantityType)
      return "col-6";
    
    if ( ! this.showUnit && this.showKeyQuantityType)
      return "col-5";
  
    return "col-7";
  }

  ngOnInit() {
    //this.unitRepository.getUnits().subscribe(units => this.unitSearchProvider.setItems(units) );

    //this.keyQuantityTypeSearchProvider.setItems([new KeyQuantityType("KQT test 1"), new KeyQuantityType("KQT test 2")]);
    //this.keyQuantityTypeSearchProvider.setItems(this.keyQuantityTypes);
    
    // NOTE: SetTimeout is not reliable for setting focus in Angular.  Use focusHelper and ngAfterViewChecked
    //setTimeout(() => {
        const element = this.wbsRow.codeInput?.input.nativeElement;
        if (element) {
          this.wbsRow.nameLogic.errorCode = '';
          this.focusHelper.requestFocusOnElement(element);
          //element.focus();
        }
    //}, 350);
    
    this.wbsItemsFacade.getCreated$.pipe(takeUntil(this.unsubscribe)).subscribe((createdRecord) => {
      if (createdRecord) {
        if (
          //createdRecord != undefined &&
          this.wbsRow != undefined &&
          this.wbsRow.wbs != undefined &&
          //this.wbsRow.wbs.id == undefined &&
          //this.wbsRow.code + this.wbsRow.name === createdRecord.code + createdRecord.name
          this.wbsRow.wbs.id === createdRecord.id
        ) {
          this.wbsRow.codeLogic.setInitialValue(createdRecord.code);
          this.wbsRow.nameLogic.setInitialValue(createdRecord.name);
          this.wbsRow.isNewWbsRow = false;
          this.wbsRow.isCreateSaving = false;
          EditingWbsRow.errorId = '';

          if (this.wbsRow.estimate)
            this.wbsItemWasAdded(this.wbsRow.estimate, this.wbsRow.wbs);

          this.showSnackbar(this.translation.translate('wbs.itemRowHeader.addSuccess'));
        }

        this.wbsItemsFacade.clearCreatedWbsItem();
      }
    });

    this.wbsItemsFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((updatedRecord) => {
      if (updatedRecord) {
        if (updatedRecord.id === this.wbsRow.wbs.id) {
          this.wbsRow.wbs.lastModified = updatedRecord.lastModified;
          this.wbsRow.wbs.lastModifiedBy = updatedRecord.lastModifiedBy;

          if (this.wbsRow.estimate)
              this.wbsItemWasUpdated(this.wbsRow.estimate, this.wbsRow.wbs);

          this.wbsItemsFacade.clearUpdatedWbsItem();
        }
      }
    });

    this.sharedEstimateService.sharedEstimate$.subscribe((estimate) => {
      if (estimate) {
        this.wbsRow.estimate = estimate;
      }
    });

    // this.sharedEstimateService.mepEstimate$.subscribe((mepEstimate) => {
    //   if (mepEstimate) {
    //     this.mepEstimate = mepEstimate;
    //   }
    // });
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

  focusName() {
    const id = this.generateNameElementId(this.wbsRow);
    this.focusHelper.requestFocusOnId(id);
  }

  loadMoreMenu() {
    this.moreMenuItems.clear();

    const moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreMenuItems.push(moreMenuItems);
  }

  moreClicked(key: string) {
    if (key ===  MoreKeys.Delete) {
      if (this.wbsRow.isNewWbsRow) {
        this.deleteWbs();
      } else {
        this.checkWbsItemIsInUse();
      }
    }
  }

  saveOrUpdate(wbs: EditingWbsRow) {
    if (!wbs.code && !wbs.name)
      return;

    if (wbs.isNewWbsRow && !wbs.wbsHasError) {
      wbs.isCreateSaving = true;
      this.wbsItemsFacade.createWbsItem(wbs.toWbsVM().toDto());
    } else {
      this.applyChanges(wbs);
    }
  }

  applyChanges(wbs: EditingWbsRow) {
    const patch = new JsonPatch();

    if (wbs.codeLogic.dirty && !wbs.codeLogic.hasError) {
      patch.replace('code', wbs.code);
    }

    if (wbs.nameLogic.dirty && !wbs.nameLogic.hasError) {
      patch.replace('name', wbs.name);
    }

    if (wbs.unitLogic.dirty) {
      patch.replace('unit', wbs.unit);
    }

    if (wbs.keyQuantityTypeLogic.dirty) {
      patch.replace('keyQuantityType', wbs.keyQuantityType);
    }

    if (patch.items.length > 0) {
      this.wbsItemsFacade.editWbsItem(wbs.toWbsVM().toDto(), patch);
    }
  }

  validateCodeKey(): boolean {
    this.wbsRow.dirty = true;
    this.wbsRow.codeLogic.errorCode = "";

    if (
      this.wbsRow.nameLogic.errorCode === "eitherWbsItemCodeOrItemNameIsRequried" ||
      this.wbsRow.nameLogic.errorCode === "wbsItemNameAlreadyExists"
    ) {
      this.wbsRow.nameLogic.errorCode = "";
    }

    if (this.wbsRow.codeLogic.value != null && this.wbsRow.codeLogic.value.length > this.wbsCodeMaxLength) {
      this.wbsRow.codeLogic.errorCode = "fieldMustBeFewerChars";
      this.wbsRow.codeLogic.errorArgs = { maxLength: this.wbsCodeMaxLength };
      this.setErrorId();
      return false;
    }

    this.setErrorId();
    return true;
  }

  validateNameKey(): boolean {
    this.wbsRow.dirty = true;
    this.wbsRow.nameLogic.errorCode = "";

    if (this.wbsRow.nameLogic.value != null && this.wbsRow.nameLogic.value.length > this.wbsNameMaxLength) {
      this.wbsRow.nameLogic.errorCode = "fieldMustBeFewerChars";
      this.wbsRow.nameLogic.errorArgs = { maxLength: this.wbsNameMaxLength };
      this.setErrorId();
      return false;
    }

    this.setErrorId();
    return true;
  }


  onUnitSelected(selected: SuggestionSelection) {
    const newValue = this.unitSearchProvider.getSelectedValue(selected);
    this.wbsRow.unitLogic.value = newValue;
    this.wbsRow.dirty = false;
    this.saveOrUpdate(this.wbsRow);
}

  onUnitEntered() {
    this.wbsRow.unitLogic.errorCode = "";
    if (this.wbsRow.unitLogic.hasValue) {
      const value = this.unitSearchProvider.getEnteredValue(this.wbsRow.unitLogic.value);
      if (!value) {
        this.wbsRow.unitLogic.errorCode = "noMatchesFound";
      }
    } else {
      if (this.wbsRow.wbs.unit)
        this.wbsRow.unitLogic.dirty = true;
    }

    if ( ! this.wbsRow.unitLogic.errorCode) {
      this.wbsRow.dirty = false;
      this.saveOrUpdate(this.wbsRow);
    }
  }

  onKeyQuantityTypeSelected(selected: SuggestionSelection) {
    const newValue = this.keyQuantityTypeSearchProvider.getSelectedValue(selected);
    this.wbsRow.keyQuantityTypeLogic.value = newValue;
    this.wbsRow.dirty = false;
    this.saveOrUpdate(this.wbsRow);
}

  onKeyQuantityTypeEntered() {
    this.wbsRow.keyQuantityTypeLogic.errorCode = "";

    if (this.wbsRow.keyQuantityTypeLogic.hasValue) {
      const value = this.keyQuantityTypeSearchProvider.getEnteredValue(this.wbsRow.keyQuantityTypeLogic.value);
      if (!value) {
        this.wbsRow.keyQuantityTypeLogic.errorCode = "noMatchesFound";
      }
    } else {
      if (this.wbsRow.wbs.keyQuantityType)
        this.wbsRow.keyQuantityTypeLogic.dirty = true;
    }

    if ( ! this.wbsRow.keyQuantityTypeLogic.errorCode) {
      this.wbsRow.dirty = false;
      this.saveOrUpdate(this.wbsRow);
    }
  }

  codeEditComplete(event: boolean): boolean {
    if ( ! event)
      return false;

    const valid = this.validateCodeBlur();
    if (valid) {
      this.wbsRow.dirty = false;
      this.saveOrUpdate(this.wbsRow);
    }
  }  

  validateCodeBlur(): boolean {
    if (this.wbsRow.codeLogic.value !== this.wbsRow.code) {
      this.wbsRow.codeLogic.setValueDirect(this.wbsRow.code);
    }

    if (this.hasDuplication()) {
      this.setErrorId();
      return false;
    }

    this.setErrorId();
    return true;
  }

  nameEditComplete(event: boolean): boolean {
    if ( ! event)
      return false;

    const valid = this.validateNameBlur();
    if (valid) {
      this.wbsRow.dirty = false;
      this.saveOrUpdate(this.wbsRow);
    }
  }  

  validateNameBlur(): boolean {
    if (this.wbsRow.nameLogic.value !== this.wbsRow.name) {
      this.wbsRow.nameLogic.setValueDirect(this.wbsRow.name);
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
    const siblingWbses: EditingWbsRow[] = this.getSiblingWbses();
    if (siblingWbses)
      return siblingWbses.filter((wbs) => wbs.wbs.id !== this.wbsRow.wbs.id).any((wbs) => this.checkDuplication(wbs));
    
    return false;
  }

  checkDuplication(wbs: EditingWbsRow): boolean {
    if (this.wbsRow.codeLogic.value === wbs.codeLogic.value) {
      if (this.wbsRow.codeLogic.value && this.wbsRow.codeLogic.value !== "") {
        this.wbsRow.codeLogic.errorCode = "wbsItemCodeAlreadyExists";
        return true;
      } else {
        if (this.wbsRow.nameLogic.value && this.wbsRow.nameLogic.value === wbs.nameLogic.value) {
          this.wbsRow.nameLogic.errorCode = "wbsItemNameAlreadyExists";
          return true;
        }
      }
    }

    return false;
  }

  getAddRowButtonTooltip(wbsRow: EditingWbsRow) {
    let parentLevelName = "";
    let childLevelName = "";
    if (wbsRow && wbsRow.levelNumber < this.wbsTypes.length) {
      parentLevelName = this.wbsTypes[wbsRow.levelNumber-1].name;
      childLevelName = this.wbsTypes[wbsRow.levelNumber].name;
    }

    return this.addWbsItemButtonLabel.replace("[[parentLevelName]]", parentLevelName).replace("[[childLevelName]]", childLevelName);
  }

  getBackgroundColor(levelNumber: number): string {
    switch (levelNumber) {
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
    if (this.wbsRow.isNewWbsRow || this.wbsRow.wbsHasError || this.isDisabled) 
      return;

    this.wbsRow.children.forEach((wbs) => {
      wbs.isExpanded = false;
    });

    const wbsTypeLevel = this.wbsTypes[this.wbsRow.levelNumber];
    const wbsVM = new WbsVM();
    wbsVM.id = FieldUtils.createGuidString();
    wbsVM.wbsType = wbsTypeLevel;
    wbsVM.parentWorkBreakDownId = this.wbsRow.wbs.id;
    wbsVM.parent = this.wbsRow.wbs;
    wbsVM.workBreakDownTypeId = wbsTypeLevel.id;

    const wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
    wbsRow.editingWbsRowParent = this.wbsRow;
    wbsRow.isRowSelected = true;
    wbsRow.isNewWbsRow = true;
    wbsRow.levelNumber = this.wbsRow.levelNumber + 1;
    this.wbsRow.children.push(wbsRow);
    this.allWbses.push(wbsRow);
    EditingWbsRow.errorId = 'new';

    if (!this.wbsRow.isExpanded) {
      this.wbsRow.isExpanded = true;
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

  getRowPadding(wbsRow: EditingWbsRow): number {
    const rowLevel = wbsRow ? wbsRow.levelNumber : 1;
    const indent = rowLevel + 1;  // why + 1 and not -1? The level number is one-based, would expect - 1
    return indent * 6;
  }

  wbsRowFocusOut(event: FocusEvent) {
    const relatedTarget = event.relatedTarget as HTMLElement;

    if (
      this.wbsRow.isRowSelected &&
      (relatedTarget == undefined ||
        this.wbsRow.codeInput == undefined ||
        this.wbsRow.nameInput == undefined ||
        (relatedTarget !== this.wbsRow.codeInput.input.nativeElement &&
          relatedTarget !== this.wbsRow.nameInput.input.nativeElement))
    ) {
      this.checkCodeAndDescriptionEmpty();

      const isCurrentRowElement: boolean =
        event.relatedTarget != undefined &&
        this.wbsRowItem &&
        this.wbsRowItem.nativeElement.contains(event.relatedTarget as HTMLElement);

      if (!this.wbsRow.wbsHasError) {
        if (!this.wbsRow.isNewWbsRow) {
          EditingWbsRow.errorId = EditingWbsRow.errorId === this.wbsRow.wbs.id ? '' : EditingWbsRow.errorId;
        }

        this.wbsRow.isRowSelected = isCurrentRowElement;

        if ((!this.wbsRow.isNewWbsRow || !this.wbsRow.isCreateSaving) && this.wbsRow.dirty) {
          if (this.wbsRow.isNewWbsRow) {
            this.wbsRow.lastFocusElement = event.relatedTarget as HTMLElement;
          }

          this.wbsRow.dirty = false;
          this.saveOrUpdate(this.wbsRow);
        }
      } else {
        EditingWbsRow.errorId = !this.wbsRow.isNewWbsRow ? this.wbsRow.wbs.id : 'new';
        event.stopPropagation();
        event.preventDefault();
      }
    }
  }

  checkCodeAndDescriptionEmpty() {
    if (!this.wbsRow.isNewWbsRow && !this.wbsRow.codeLogic.hasValue && !this.wbsRow.nameLogic.hasValue) {
      this.wbsRow.nameLogic.errorCode = 'eitherWbsItemCodeOrItemNameIsRequried';
    }
  }

  setErrorId() {
    if (!this.wbsRow.isNewWbsRow) {
      if (this.wbsRow.wbsHasError) {
        EditingWbsRow.errorId = this.wbsRow.wbs.id;
      } else {
        EditingWbsRow.errorId = EditingWbsRow.errorId === this.wbsRow.wbs.id ? '' : EditingWbsRow.errorId;
      }
    }
  }

  onExpandOrCollapseClick() {
    if (!this.isDisabled) {
      if (EditingWbsRow.errorId === '' || !this.childrenHasError(this.wbsRow)) {
        this.wbsRow.isExpanded = !this.wbsRow.isExpanded;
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
    if (!this.wbsRow.isNewWbsRow) {
      this.showSnackbar(this.translation.translate('wbs.itemsContainer.deleteSuccess'));
    }
  }

  deleteWbsFromCollection() {
    const wbses = this.getSiblingWbses();
    wbses.remove(this.wbsRow);
    this.allWbses.remove(this.wbsRow);

    setTimeout(() => {
      EditingWbsRow.errorId =
        EditingWbsRow.errorId === (!this.wbsRow.isNewWbsRow ? this.wbsRow.wbs.id : 'new') ? '' : EditingWbsRow.errorId;
    }, 0);
  }

  getSiblingWbses(): EditingWbsRow[] {
    if (this.wbsRow.editingWbsRowParent == undefined) {
      return this.parentWbses;
    } else {
      return this.wbsRow.editingWbsRowParent.children;
    }
  }

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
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

  get isCodeOrDescriptionHasError(): boolean {
    const errorRow = this.allWbses.firstOrDefault((row) => row.wbsHasError);
    if (errorRow) { 
      return true;
    }
  }

  get isDisabled(): boolean {
    return false;
    // if (this.wbsRow.wbsHasError) {
    //   return false;
    // }

    // if (this.wbsRow.isNewParentWbs) {
    //   return this.wbsRow.isCreateSave;
    // }

    // return EditingWbsRow.errorId !== '' && EditingWbsRow.errorId !== this.wbsRow.wbs.id;
  }

  isDisabledCodeName() : boolean {
   return this.wbsRow.isNewWbsRow ? this.wbsRow.isCreateSaving : false;
  }

  showWbsItemsDeleteConfirmModal() {
    if (this.wbsItemsDeleteConfirmModal) {
      const data = new ConfirmModalData();
      data.width = '500px';

      data.title = this.translation.translate('wbs.modalPopup.deleteConfirmationTitle');
      data.paragraphs = [this.translation.translate('wbs.modalPopup.deleteConfirmationDescription')];

      const keywordToType = this.translation.translate("libraries.systemLevelTables.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate("libraries.systemLevelTables.modalPopup.deleteText", { keywordToType: keywordToType });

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
    this.deleteLevels = [this.wbsRow];
    this.getLevelsForDeletion(this.wbsRow);

    if (this.wbsTypeClient === WbsTypeClients.system) {
      this.wbsDelete.emit({ showLoader: true });
      this.deleteWbsId = this.wbsRow.wbs?.id;

      this.costLibraryService.checkWbsIsInUse(this.deleteLevels.map((level) => level.wbs?.id)).subscribe(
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
          this.showSnackbar(this.translation.translate('somethingWentWrong'), SnackbarEntryMessageType.Error);
        }
      );
    } else  if (this.estimateDataAccess) {
      const estimate = this.estimateDataAccess.estimate;
      const wbsItem = this.wbsRow.wbs;
      const wbsType = wbsItem.wbsType;

      if (wbsType) {
        this.deleteWbsId = wbsItem.id;
        const wi = estimate.wbsItems.getById(wbsItem.id);
        const inUse = wi != undefined && estimate.estimateItems.any((ei) => ei.wbsItemsByCode[wi.wbsType.code] === wi);

        this.onPromptDelete(inUse);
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
          this.translation.translate('wbs.estimateWbs.deletePromptDescription', { name: this.wbsRow.wbs.name }),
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
    if (this.wbsRow.estimate) {
      this.wbsItemWasDeleted(this.wbsRow.estimate, this.deleteWbsId);
    }
    this.wbsServiceDelete();
  }

  confirmDeleteCancel() {
    // may be hide the modal?
  }

  wbsItemsDeleteConfirmCancel() {
    if (this.wbsRow.wbsHasError) {
      this.wbsRow.setFocusOnErrorElement();
    }
  }

  wbsItemsDeleteConfirmOk() {
    this.wbsServiceDelete();
    if (this.wbsRow.estimate) {
      this.wbsItemWasDeleted(this.wbsRow.estimate, this.deleteWbsId);
    }
  }

  wbsServiceDelete() {
    this.wbsItemsFacade.deleteWbsItem(this.wbsRow.wbs.id);
    this.wbsRow.wbs.lastModified = new Date();
    this.deleteWbsFromCollection();
  }

  wbsRowFocus(event: FocusEvent, focusNeeded: boolean = false) {
    if (!this.isDisabled) {
      this.wbsRow.isRowSelected = true;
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
      if (!this.wbsRow.isRowSelected) {
        this.wbsRow.isRowSelected = true;

        //setTimeout(() => {
          if (this.wbsRow.codeInput && this.wbsRow.codeInput.input) {
            const element = this.wbsRow.codeInput.input.nativeElement;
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
        if (childLevel.wbsHasError || this.childrenHasError(childLevel)) {
          return true;
        }
      }
    }

    return false;
  }

  wbsCantDeleteConfirmOk() {
    if (this.wbsRow.wbsHasError) {
      this.wbsRow.setFocusOnErrorElement();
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

  getAllChildren(wbsItem: WbsItem, allChildren: WbsItem[]) {
    const children = wbsItem.getChildItems();

    children.forEach(wi => allChildren.push(wi));
    children.forEach(wi => this.getAllChildren(wi, allChildren));
  }

  wbsItemWasDeleted(estimate: Estimate, wbsItemId: string) {
    let wbsItemToDelete = estimate ? estimate.wbsItems.getById(wbsItemId) : undefined;
    if (wbsItemToDelete) {
      const allChildren: WbsItem[] = [];
      let lowestLevelWbsItems: WbsItem[] = [];

      if (wbsItemToDelete.isLowestLevel) {
          lowestLevelWbsItems.push(wbsItemToDelete);
      } else {
          this.getAllChildren(wbsItemToDelete, allChildren);
          lowestLevelWbsItems = allChildren.filter(wi => wi.isLowestLevel && !wi.isUnassignedWbsItem);
      }

      if (this.estimateDataAccess)
          this.estimateDataAccess.batchUpdateBegin();
    
      try {
        if (this.estimateDataAccess) {
            estimate.estimateItems.forEach((ei) => {
                lowestLevelWbsItems.forEach(wbsItem => {
                    if (ei.wbsItemsByCode[wbsItem.wbsType.code] === wbsItem) {
                        let trackableChangeUpdate = ei.assignWbsItemByWbsTypeCode(wbsItem.wbsType.code, undefined);
                        trackableChangeUpdate.changeMethod = ChangeMethod.ReferencedItemDeleted;
                        this.estimateDataAccess.updateItem(ei.typeId, ei, trackableChangeUpdate.baseChangeFieldName, trackableChangeUpdate, ChangeMethod.ReferencedItemDeleted);
                        this.trackableChangeHappened(trackableChangeUpdate);
                    }
                });
            });
          }
      } catch {
        this.showSnackbar(this.translation.translate("wbs.itemRowHeader.wbsItemDeleteEstimateItemUpdateFailed"), SnackbarEntryMessageType.Error);
      } finally {

          if (this.estimateDataAccess)
            this.estimateDataAccess.batchUpdateEnd();

          allChildren.forEach(wi => {
            estimate.wbsItems.removeById(wi.id);
            wi.wbsType.wbsItems.removeById(wi.id);
          });

          estimate.wbsItems.removeById(wbsItemToDelete.id);
          wbsItemToDelete.wbsType.wbsItems.removeById(wbsItemToDelete.id);
          this.notifyWbsItemEntityChanged(wbsItemToDelete.wbsType.id, wbsItemToDelete.id, ChangeType.Delete);
      }
    }
  }

  wbsItemWasUpdated(estimate: Estimate, wbsItemChanged: {id: string; code: string; name: string; parentWbsItemId: string; wbsType: {id: string}}) {
      const wbsItem = estimate ? estimate.wbsItems.getById(wbsItemChanged?.id) : undefined;
      if (wbsItem) {
        const oldCode = wbsItem.code;
        const oldName = wbsItem.name;

        // these are the only fields the user can edit 
        const codeChanged = wbsItem.code !== wbsItemChanged.code;
        const nameChanged = wbsItem.name !== wbsItemChanged.name;
        wbsItem.code = wbsItemChanged.code;
        wbsItem.name = wbsItemChanged.name;

        if (codeChanged)
          this.notifyWbsItemEntityChanged(wbsItemChanged.wbsType.id, wbsItemChanged.id, ChangeType.Update, WbsItem.nameof("code"), oldCode, wbsItem.code);
        if (nameChanged)
          this.notifyWbsItemEntityChanged(wbsItemChanged.wbsType.id, wbsItemChanged.id, ChangeType.Update, WbsItem.nameof("name"), oldName, wbsItem.name);
      }
  }

  wbsItemWasAdded(estimate: Estimate, wbsItemAdded: {id: string; code: string; name: string; parentWbsItemId: string; wbsType: {id: string}}) {
    if (estimate && wbsItemAdded && (wbsItemAdded.code || wbsItemAdded.name)) {
        const wbsType = estimate.wbsTypes.getById(wbsItemAdded.wbsType.id);
        const wbsItemParent = estimate.wbsItems.getById(wbsItemAdded.parentWbsItemId);
        const wbsItem = new WbsItem(estimate, wbsItemAdded.id, wbsItemAdded.code, wbsItemAdded.name, wbsType, wbsItemAdded.parentWbsItemId);
        wbsItem.parentWbsItem = wbsItemParent;
        estimate.wbsItems.add(wbsItem);

        this.notifyWbsItemEntityChanged(wbsItemAdded.wbsType.id, wbsItemAdded.id, ChangeType.Add);
    }
  }

  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      const cm = this.changeHelper.toChangeModel(localStorage.getItem('userId'), localStorage.getItem('userName'), change);
      this.changeHelper.receiveChange(cm);
    }
  }
  
  public notifyWbsItemEntityChanged(wbsTypeId: string, wbsItemId: string, changeType: ChangeType, fieldName?: string, oldValue?: any, newValue?: any) {
      if (this.wbsItemNotifier) {
          this.wbsItemNotifier.itemsUpdated.emit({wbsTypeId: wbsTypeId, wbsItemId: wbsItemId, changeType: changeType, fieldName: fieldName, oldValue: oldValue, newValue: newValue});
      }
  }  
}
