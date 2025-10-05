import { Component, EventEmitter, inject, Input, OnInit, Output, ViewChild, OnDestroy } from '@angular/core';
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
import { FieldPath, RepositoryByKey, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { BsComponentModalComponent, UserAppSettingManager, SnackbarService, SnackbarEntryMessageType, SnackbarEntryActionType } from '@hcworkspace/ecui/ui-common';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@jsverse/transloco';
import { Message } from 'ngx-multi-window';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { PassModel } from '@hcworkspace/ecui/shared/estimates/model';
import { MultiWindowManager } from '@hcworkspace/ecui/utils-common';
import { UserAppSettingsGraphicalTakeoff, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';

//Note: This component used as template child of existing annotation properties
@Component({
  selector: 'ecui-takeoff-calculator',
  templateUrl: './ecui-takeoff-calculator.component.html',
  styleUrls: ['./ecui-takeoff-calculator.component.scss'],
  standalone: false
})
export class EcuiTakeoffCalculatorComponent implements OnInit, OnDestroy {
  @ViewChild('estimateAddItemPopup') estimateAddItemPopup: BsComponentModalComponent;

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
  @Output() isInvalidLink = new EventEmitter<{ value: number, unit: string, annotationUnitTypeName: string }>();
  @Output() onSelectedAnnotationGroup = new EventEmitter<AnnotationGroup>();

  selectedEstimateItem: EstimateItemModel;

  private readonly unsubscribe$ = new Subject<void>();

  showInputConsoleMessages = true;

  disableItemPicker = false;

  showLinkedItemsButton = true;
  disableLinkedItemsButton = false;

  variableKey = 'variable';
  showAddItemScreen: boolean;
  addEstimateTakeoffItem: AddEstimateTakeoffItem;
  estimateItemAddInProgress = false;
  selectedAnnotationGroup: AnnotationGroup;
  keepAnnotationSelected: boolean;

  public autoLinkEnabled = false;
  public autoUpdateEnabled = false;
  public noItemSelectedMessage = '';
  public itemCalculatorLabel = '';
  public itemCalculatorPassPrefix = '';
  public addItemButtonLabel = '';
  public linkedItemsButtonLabel = '';
  public showingPassReview = false;

  private noAnnotationSelectedLabel: string;

  get itemCalculatorHeader(): string {
    if (this.showingPassReview) 
    {
      return this.itemCalculatorPassPrefix + ' - ' + this.itemCalculatorLabel;
    }

    return this.itemCalculatorLabel;
  }

  public passesByNumber: { [passNumberAsString: string]: PassModel };
  private translationLanguageChanged: TranslationLanguageChanged;

  @ViewChild('ecuiAnnotationPropertiesTakeoff') takeoffCalculator: TakeoffCalculatorComponent;
  showAnnotationDetails = false;

  private multiWindowsManager: MultiWindowManager = inject(MultiWindowManager);

  constructor(
    public stateService: StateService,
    private translocoService: TranslocoService,
    public takeoffCalculatorService: TakeoffCalculatorService,
    public userAppSettingManager: UserAppSettingManager,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private snackbarService: SnackbarService
  ) {
    this.userAppSettingManager.getSettings().pipe(take(1)).subscribe((userDataModelValue: UserDataModelValue) => {
      const appData = userDataModelValue?.graphicalTakeoff ?? {} as UserAppSettingsGraphicalTakeoff;
      this.autoLinkEnabled = appData?.autoLinkEnabled ?? false;
      this.autoUpdateEnabled = appData?.autoUpdateEnabled ?? false;
    });

    this.translationLanguageChanged = new TranslationLanguageChanged(translocoService, () => this.languageChanged());
    this.languageChanged();
  }

  setSelectedEstimateItem(estimateItem: EstimateItemModel) {
    this.selectedEstimateItem = estimateItem;
    this.passesByNumber = estimateItem ? estimateItem.passesByNumber : {};
  }

  ngOnInit() {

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

    this.multiWindowsManager.multiWindowMessage$.pipe(takeUntil(this.unsubscribe$)).subscribe((value: Message) => {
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
        if (change) this.processTakeoffCalculatorServiceChange(change.key, change.value);
      });
    }
  }

  languageChanged() {
    this.noItemSelectedMessage = this.translocoService.translate('canvasSidePanel.noItemSelectedMessage');
    this.itemCalculatorLabel = this.translocoService.translate('canvasSidePanel.itemCalculator');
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
    if (this.autoLinkEnabled != newValue) {
      this.autoLinkEnabled = newValue;
      this.userAppSettingManager.setSettingByKeys(this.autoLinkEnabled, FieldPath.nameof<UserDataModelValue>("graphicalTakeoff"),  FieldPath.nameof<UserAppSettingsGraphicalTakeoff>("autoLinkEnabled"));
    }
  }

  onAutoUpdateEnabledChanged(newValue: boolean) {
    if (this.autoUpdateEnabled != newValue) {
      this.autoUpdateEnabled = newValue;
      this.userAppSettingManager.setSettingByKeys(this.autoUpdateEnabled, FieldPath.nameof<UserDataModelValue>("graphicalTakeoff"),  FieldPath.nameof<UserAppSettingsGraphicalTakeoff>("autoUpdateEnabled"));
    }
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

  onMoveSelectionToNextPrevItem(event: {previous: boolean, moveToZero: boolean}) {
    this.takeoffCalculatorService.clear(TakeoffCalculatorMessageKey.MoveToNextItem);

    this.takeoffCalculatorService.store(TakeoffCalculatorMessageKey.MoveToNextItem, event);
  }

  onShowPassReview(pass: { passNumber: number; type: string }) {
    this.showingPassReview = pass != undefined;
  }

  public processTakeoffCalculatorServiceChange(key: string, value: any) {
    if (key === TakeoffCalculatorMessageKey.AnnotationsChanged) {
      if (value) {
        let changes: AnnotationsChange[];
        if (typeof value === 'string') 
          changes = JSON.parse(value) as AnnotationsChange[];
        else 
          changes = value;

        if (Array.isArray(changes)) {
          GraphicalTakeoffUtils.annotationsChanged(this.stateService, changes);
        }
      }
    } else if (key === TakeoffCalculatorMessageKey.PassesChanged) {
      if (value) {
        let changes: PassesChange;

        if (this.showInputConsoleMessages) 
          console.log('GTC Received passes A');

        if (typeof value === 'string') 
          changes = JSON.parse(value) as PassesChange;
        else 
          changes = value;

        if (
          this.selectedEstimateItem &&
          this.selectedEstimateItem.id === changes.estimateItemId &&
          changes.passesByNumber
        ) {
          if (this.showInputConsoleMessages)
            console.log('GTC Received passes B: ' + Object.keys(changes.passesByNumber).length);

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

  hideAddItemPopup(event: { takeoffItems?: AddEstimateTakeoffItem[], attributeWbsTypeIds?: string[] }, confirmClicked: boolean) {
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

  setInvalidLink(result: { value: number, unit: string, annotationUnitTypeName: string }) {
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
