import {
  AfterViewChecked,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  OnDestroy,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CostLibraryDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { DisplayCategory, FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { FieldInfoHeaderMode, FieldInfoSelectionMode } from '@hcworkspace/ecui/ui-common';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { RepriceMode } from './helpers/reprice-mode';
import { RepriceDetails } from './helpers/reprice-details';
import { TranslocoService } from '@jsverse/transloco';
import { ModalAdapterComponent } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-reprice',
  templateUrl: './reprice.component.html',
  styleUrls: ['./reprice.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RepriceComponent implements OnInit, AfterViewChecked, OnDestroy, ModalAdapterComponent {
  @ViewChild('repriceContainer') repriceContainer: ElementRef;
  @Output() close = new EventEmitter<{
    repriceDetails: RepriceDetails;
  }>();
  selectedFields: String[];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  fieldNames: string[];
  selectAll: boolean;
  clearAll: boolean;
  costCenterId: string;
  searchTextLogic: TextInputLogic = new TextInputLogic();
  searchTextMinLength = 1;
  focusHelper: FocusHelper;
  itemRepriced: boolean;
  //repricedItemIds: string[] = [];
  //selectedItemIds: string[] = [];
  originalCLId = 'Original_CL_ID';
  originalCLName = '(Original Cost Library)';
  libraryId: string = this.originalCLId;
  repriceMode: RepriceMode;
  costLibraries: CostLibraryDto[] = [];

  private translationLanguageChanged: TranslationLanguageChanged;

  get rightIcon() {
    return this.searchTextLogic.hasValue ? 'cancel' : '';
  }

  repriceItemDisplayCategories: DisplayCategory[];

  @Input('repriceItemDisplayCategories') set setReprice(repriceItemDisplayCategories: any) {
    if (repriceItemDisplayCategories) {
      this.repriceItemDisplayCategories = repriceItemDisplayCategories;
    }
  }

  // this allows a modal adapter to load data rather than using @Input
  init(data: { repriceMode: RepriceMode; costLibraries: CostLibraryDto[]; selectedFields: string[] }) {
    this.repriceMode = data.repriceMode;
    this.selectedFields = data.selectedFields;
    this.fieldNames = data.selectedFields;
    this.selectedFields = [...this.selectedFields];

    this.costLibraries = [...data.costLibraries];

    this.setOriginalCostLibraryName();
    const originalCl = { id: this.originalCLId, name: this.originalCLName, isOnline: true };
    if (!this.costLibraries.find((x) => x.id === this.originalCLId)) {
      this.costLibraries.unshift(originalCl);
    }
  }

  constructor(private translation: TranslocoService) {
    this.focusHelper = new FocusHelper();

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => {
      this.languageChanged();
    });
  }

  private setOriginalCostLibraryName() {
    this.originalCLName = this.translation.translate('repriceItems.originalCostlibrary');

    const entry = this.costLibraries.find((x) => x.id === this.originalCLId);
    if (entry) {
      entry.name = this.originalCLName;
    }
  }

  private languageChanged() {
    this.setOriginalCostLibraryName();
  }

  ngOnDestroy() {
    if (this.translationLanguageChanged) {
      this.translationLanguageChanged.destroy();
      this.translationLanguageChanged = undefined;
    }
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
    this.close.emit({
      repriceDetails: this.setToRepriceEstimateItemDetails(),
    });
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
    if (element) {
      element.click();
    }
  }

  get displayCategories(): DisplayCategory[] {
    return this.repriceItemDisplayCategories ? this.repriceItemDisplayCategories : [];
  }

  clearAndFocus() {
    this.searchTextLogic.value = '';
    this.searchTextLogic.clearError();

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
