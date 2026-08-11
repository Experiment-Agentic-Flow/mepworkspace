import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  ViewChild,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import {
  AddEstimateItemFromTakeoffCalculator,
  AnnotationsChange,
  GraphicalTakeoffUtils,
  PassesChange,
  TakeoffCalculatorComponent,
  TakeoffCalculatorMessageKey,
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import {
  BsComponentModalComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
} from '@hcworkspace/ecui/ui-common';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { PassModel } from '@hcworkspace/ecui/shared/estimates/model';
import { MultiWindowManager, MultiWindowMessage } from '@hcworkspace/ecui/utils-common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { BrowserSingleSelectData } from '@hcworkspace/ecui/shared/cost-library/data-access';

//Note: This component used as template child of existing annotation properties
@Component({
  selector: 'ecui-takeoff-calculator',
  templateUrl: './ecui-takeoff-calculator.component.html',
  styleUrls: ['./ecui-takeoff-calculator.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EcuiTakeoffCalculatorComponent implements OnInit, OnDestroy {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  protected readonly featureTakeoffCalculatorRefactoring = this.featureFlagsApi.getFlagStatus(
    'Twine_TakeoffCalculatorRefactoring'
  );
  @ViewChild('estimateAddItemPopup') estimateAddItemPopup: BsComponentModalComponent;
  @Input() autoLinkEnabled = false;
  @Input() autoUpdateEnabled = false;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showPointText = false;
  @Input() isIsometric = false;
  @Input() showAddersElevation = false;
  @Input('selectedEstimateItem')
  set set_selectedEstimateItem(value: EstimateItemModel) {
    this.setSelectedEstimateItem(value);
  }
  @Input() unitByCodeRepository: RepositoryByKey<UnitWithCode>;
  @Output() isInvalidLink = new EventEmitter<{ value: number; unit: string; annotationUnitTypeName: string }>();
  @Output() onSelectedAnnotationGroup = new EventEmitter<AnnotationGroup>();
  @Output() autoLinkEnabledChanged = new EventEmitter<boolean>();
  @Output() autoUpdateEnabledChanged = new EventEmitter<boolean>();

  selectedEstimateItem: EstimateItemModel;
  estimateId = '';
  private readonly unsubscribe$ = new Subject<void>();

  showInputConsoleMessages = false;

  disableItemPicker = false;

  showLinkedItemsButton = true;
  disableLinkedItemsButton = false;

  variableKey = 'variable';
  showAddItemScreen: boolean;
  addEstimateTakeoffItem: AddEstimateTakeoffItem;
  estimateItemAddInProgress = false;
  selectedAnnotationGroup: AnnotationGroup;
  keepAnnotationSelected: boolean;

  public noItemSelectedMessage = '';
  public itemCalculatorPassPrefix = '';
  public addItemButtonLabel = '';
  public linkedItemsButtonLabel = '';
  public showingPassReview = false;

  private noAnnotationSelectedLabel: string;

  public passesByNumber: { [passNumberAsString: string]: PassModel };
  private translationLanguageChanged: TranslationLanguageChanged;

  @ViewChild('ecuiAnnotationPropertiesTakeoff') takeoffCalculator: TakeoffCalculatorComponent;
  showAnnotationDetails = false;

  private readonly multiWindowsManager: MultiWindowManager = inject(MultiWindowManager);

  protected browserSingleSelectData = new BrowserSingleSelectData();

  constructor(
    public stateService: StateService,
    private translocoService: TranslocoService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private snackbarService: SnackbarService
  ) {
    this.browserSingleSelectData.noCostLibrarySelect = false;
    this.translationLanguageChanged = new TranslationLanguageChanged(translocoService, () => this.languageChanged());
    this.languageChanged();
  }

  setSelectedEstimateItem(estimateItem: EstimateItemModel) {
    this.selectedEstimateItem = estimateItem;
    this.passesByNumber = estimateItem ? estimateItem.passesByNumber : {};
  }

  ngOnInit() {
    this.stateService.selectedEstimate$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimate) => {
      this.estimateId = estimate?.id ?? '';
    });

    this.stateService.selectedAnnotationGroup$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroup) => {
      //selected annotation is cleared(undefined) on updating annotation during linking process. Do not update the undefined annotation details
      if (!this.keepAnnotationSelected) {
        this.selectedAnnotationGroup = annotationGroup;
        this.showAnnotationDetails = !!annotationGroup;
        this.onSelectedAnnotationGroup.emit(this.selectedAnnotationGroup);
      }
      if (
        (this.estimateItemAddInProgress || this.keepAnnotationSelected) &&
        this.selectedAnnotationGroup &&
        !annotationGroup
      ) {
        this.selectAnnotationAndValue();
      }
    });

    this.multiWindowsManager.multiWindowMessage$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value: MultiWindowMessage) => {
        if (value.event === 'selectedItem') {
          this.keepAnnotationSelected = false;
        } else if (value.event === 'estimateItemAddedSuccessfully') {
          if (this.estimateItemAddInProgress && this.selectedAnnotationGroup) {
            this.keepAnnotationSelected = true;
            this.selectAnnotationAndValue();
          }
          this.estimateItemAddInProgress = false;
        } else if (value.event === 'showLinkedItemsMessage') {
          this.snackbarService.show(
            'ecui-takeoff-calculator',
            SnackbarEntryMessageType.Warning,
            this.translocoService.translate('canvasSidePanel.' + value.data.messageKey),
            SnackbarEntryActionType.None
          );
        }
      });

    if (this.takeoffCalculatorService) {
      this.takeoffCalculatorService.changes$.subscribe((change) => {
        if (change) {
          this.processTakeoffCalculatorServiceChange(change.key, change.value);
        }
      });
    }
  }

  languageChanged() {
    this.noItemSelectedMessage = this.translocoService.translate('canvasSidePanel.noItemSelectedMessage');
    this.itemCalculatorPassPrefix = this.translocoService.translate('passes.passReviewPrefix');
    this.addItemButtonLabel = this.translocoService.translate('canvasSidePanel.addItemButton');
    this.linkedItemsButtonLabel = this.translocoService.translate('canvasSidePanel.linkedItemsButton');

    // Set up warning messages for the linked items functionality
    this.noAnnotationSelectedLabel = this.translocoService.translate('canvasSidePanel.noAnnotationSelected');
  }

  ngOnDestroy(): void {
    this.translationLanguageChanged.destroy();
    this.unsubscribe$.next();
  }

  onAutoLinkEnabledChanged(newValue: boolean) {
    this.autoLinkEnabledChanged.emit(newValue);
  }

  onAutoUpdateEnabledChanged(newValue: boolean) {
    this.autoUpdateEnabledChanged.emit(newValue);
  }

  onAddToQuantity(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.Add);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.Add, results);
  }

  onSubtractFromQuantity(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.Subtract);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.Subtract, results);
  }

  onReplacePass(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.ReplacePass);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.ReplacePass, results);
  }

  onRemovePass(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.RemovePass);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.RemovePass, results);
  }

  onUpdateQuantity(results: TakeoffCalculatorResult) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.Update);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.Update, results);
  }

  onMoveSelectionToNextPrevItem(event: { previous: boolean; moveToZero: boolean }) {
    // Remove this console.log when MEPTW-5879 no longer has issues from the 2D Takeoff Calculator
    console.log(
      "2DTO calculator onMoveSelectionToNextPrevItem invoked with 'previous' set to " +
        event.previous +
        ' at time ' +
        new Date().toISOString()
    );
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.MoveToNextItem);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.MoveToNextItem, event);
  }

  onShowPassReview(pass: { passNumber: number; type: string } | undefined) {
    this.showingPassReview = pass != undefined;
  }

  public processTakeoffCalculatorServiceChange(key: string, value: any) {
    if (key === TakeoffCalculatorMessageKey.AnnotationsChanged) {
      if (value) {
        let changes: AnnotationsChange[];
        if (typeof value === 'string') {
          changes = JSON.parse(value) as AnnotationsChange[];
        } else {
          changes = value;
        }

        if (Array.isArray(changes)) {
          GraphicalTakeoffUtils.annotationsChanged(this.stateService, changes);
        }
      }
    } else if (key === TakeoffCalculatorMessageKey.PassesChanged) {
      if (value) {
        let changes: PassesChange;

        if (this.showInputConsoleMessages) {
          console.log('GTC Received passes A');
        }

        if (typeof value === 'string') {
          changes = JSON.parse(value) as PassesChange;
        } else {
          changes = value;
        }

        if (
          this.selectedEstimateItem &&
          this.selectedEstimateItem.id === changes.estimateItemId &&
          changes.passesByNumber
        ) {
          if (this.showInputConsoleMessages) {
            console.log('GTC Received passes B: ' + Object.keys(changes.passesByNumber).length);
          }

          this.passesByNumber = changes.passesByNumber;
        }
      }
    }
  }

  showAddItemPopup() {
    if (this.estimateAddItemPopup) {
      this.showAddItemScreen = true;
      this.estimateAddItemPopup.show();
    }
  }

  hideAddItemPopup(
    event: { takeoffItems?: AddEstimateTakeoffItem[]; attributeWbsTypeIds?: string[] },
    confirmClicked: boolean
  ) {
    if (this.estimateAddItemPopup) {
      // Hide it first or it'll cover busy spinner
      this.estimateAddItemPopup.hide();
    }

    if (confirmClicked && event?.takeoffItems?.length) {
      const addEstimateTakeoffItems = event.takeoffItems;
      const added = new AddEstimateItemFromTakeoffCalculator(
        addEstimateTakeoffItems[0].costLibraryId,
        addEstimateTakeoffItems[0].id,
        addEstimateTakeoffItems[0].costCenterId
      );

      this.multiWindowsManager.sendMessageToParent('AddNewEstimateItem', added);
    }
  }

  setInvalidLink(result: { value: number; unit: string; annotationUnitTypeName: string }) {
    this.isInvalidLink.emit(result);
  }

  selectAnnotationAndValue() {
    this.graphicalTakeoffApi.selectAnnotationsByGroupIds([this.selectedAnnotationGroup.id], true);
    if (this.takeoffCalculator) {
      let linkedVariable = this.takeoffCalculator.variablesList.find(
        (v) => v.id === this.takeoffCalculator.linkedVariable?.id
      );
      if (linkedVariable?.linked) {
        linkedVariable?.textInputLogic.setValueDirect(this.takeoffCalculator.linkedVariableAnnotationValue);
      }
    }
  }

  onSelectAnnotationGroup(event: string) {
    const annotationGroupId = event;
    this.graphicalTakeoffApi.selectAnnotationsByGroupIds([annotationGroupId], true);
  }

  showLinkedItems() {
    if (this.selectedAnnotationGroup) {
      this.multiWindowsManager.sendMessageToParent('showLinkedItems', {
        annotationId: this.selectedAnnotationGroup.id,
      });
    } else {
      // Show the warning when no annotation is selected
      this.snackbarService.show(
        'ecui-takeoff-calculator',
        SnackbarEntryMessageType.Warning,
        this.noAnnotationSelectedLabel,
        SnackbarEntryActionType.None
      );
    }
  }
}
