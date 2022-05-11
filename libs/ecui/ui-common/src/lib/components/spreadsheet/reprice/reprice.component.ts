import {
  AfterViewChecked,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  OnChanges,
  Output,
  ViewChild,
} from '@angular/core';
import { CostLibraryDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { DisplayCategory, FocusHelper } from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from 'libs/ecui/twineui/estimates/feature/src/lib/data/EstimateItem';
import { FieldInfoHeaderMode, FieldInfoSelectionMode } from '../../field-list/field-list.model';
import { TextInputLogic } from '../../textinput/logic/text-input-logic';
import { RepriceMode } from './helpers/reprice-mode';
import { RepriceDetails } from './helpers/RepriceEstimateItem';

@Component({
  selector: 'twineworkspace-reprice',
  templateUrl: './reprice.component.html',
  styleUrls: ['./reprice.component.scss'],
})
export class RepriceComponent implements OnInit, AfterViewChecked, OnChanges {
  @ViewChild('repriceContainer') repriceContainer: ElementRef;
  @Input() costLibraries: CostLibraryDto[] = [];
  @Output() close = new EventEmitter<{
    repriceDetails: RepriceDetails;
  }>();
  //@Input() estimateItems: EstimateItem[];
  selectedFields: String[];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  fieldNames: string[];
  selectAll: boolean;
  clearAll: boolean;
  costCenterId: string;
  searchTextLogic: TextInputLogic = new TextInputLogic();
  searchTextMinLength: number = 1;
  focusHelper: FocusHelper;
  itemRepriced: boolean;
  //repricedItemIds: string[] = [];
  //selectedItemIds: string[] = [];
  originalCLId: string = 'Original_CL_ID';
  originalCLName: string = 'Original Cost Library';
  libraryId: string = this.originalCLId;
  repriceMode: RepriceMode;
  get rightIcon() {
    return this.searchTextLogic.hasValue ? 'cancel' : '';
  }

  repriceItemDisplayCategories: DisplayCategory[];

  @Input('repriceItemDisplayCategories') set setReprice(repriceItemDisplayCategories: any) {
    if (repriceItemDisplayCategories) {
      this.repriceItemDisplayCategories = repriceItemDisplayCategories;
    }
  }

  @Input('selectedFields') set setSelectedFields(selectedFields: string[]) {
    if (selectedFields) {
      this.selectedFields = selectedFields;
      this.fieldNames = selectedFields;
    }
  }

  // this allows a modal adapter to load data rather than using @Input
  init(repriceMode: RepriceMode) {
    this.repriceMode = repriceMode;
  }

  ngOnChanges() {
    const OriginalCl = { id: this.originalCLId, name: this.originalCLName, isOnline: true };
    if (!this.costLibraries.firstOrDefault((x) => x.id === this.originalCLId)) {
      this.costLibraries.unshift(OriginalCl);
    }
  }

  constructor() {
    this.focusHelper = new FocusHelper();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnInit() {
    this.searchTextLogic.setInitialValue('');
    this.fieldNames = [];
  }

  onSelectAll() {
    this.selectAll = true;
    this.clearAll = false;
  }

  onClearAll() {
    this.selectAll = false;
    this.clearAll = true;
  }

  estimateCostLibraryChanged($event: string) {
    let selectedValues = $event.split('@');
    this.libraryId = selectedValues[0];
    this.costCenterId = selectedValues[1];
  }

  onApply() {
    ////Mode Switching
    // if (this.repriceMode === RepriceMode.RepiceEstimateItemsFromCLItems) {
    this.close.emit({
      repriceDetails: this.setToRepriceEstimateItemDetails(),
    });
    // } else if (this.repriceMode === RepriceMode.RepiceCLItemsFromEstimateItems) {
    //// TO DO
    // }
  }
  onClose() {
    // emiting without an object is how we indicate that the panel is being cancelled
    this.close.emit();
  }

  onSelectedFieldIds(fieldNames: string[]) {
    this.selectAll = false;
    this.clearAll = false;
    //TODO:
    this.fieldNames = fieldNames || [];
  }

  focusout() {
    const element = document.getElementById('estimateItemCostLibraries');
    if (element) element.click();
  }

  get displayCategories(): DisplayCategory[] {
    return this.repriceItemDisplayCategories ? this.repriceItemDisplayCategories : [];
  }

  clearAndFocus() {
    this.searchTextLogic.value = '';
    this.searchTextLogic.clearError();

    // Input has focus when clicking clear, so give time for focusout to finish
    //FocusHelper.timeoutFocus('searchTextInput', 250);
    this.focusHelper.requestFocusOnId('searchTextInput');
  }

  onSearchedCount(value: number) {
    // Set error if applicable
    this.searchTextLogic.errorCode = this.searchTextLogic.hasValue && value === 0 ? 'noMatchesFound' : '';
  }

  setToRepriceEstimateItemDetails(): RepriceDetails {
    let repriceEstimateItemsInputs = {} as RepriceDetails;
    repriceEstimateItemsInputs.fieldNames = this.fieldNames;
    repriceEstimateItemsInputs.costCenterId = this.costCenterId;
    repriceEstimateItemsInputs.libraryId = this.libraryId;
    repriceEstimateItemsInputs.originalCLId = this.originalCLId;
    repriceEstimateItemsInputs.toShowSnackBar = true;
    return repriceEstimateItemsInputs;
  }
}
